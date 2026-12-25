package uz.phoneservis.chat;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.NotificationManager;
import android.app.admin.DevicePolicyManager;
import android.content.ActivityNotFoundException;
import android.content.ComponentName;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.biometric.BiometricManager;
import androidx.biometric.BiometricPrompt;
import androidx.core.app.NotificationCompat;
import androidx.core.content.ContextCompat;
import androidx.lifecycle.Lifecycle;
import androidx.webkit.WebViewAssetLoader;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;

public class MainActivity extends AppCompatActivity {
    private static final String HOST = "appassets.androidplatform.net";
    private static final int BIO = BiometricManager.Authenticators.BIOMETRIC_WEAK;

    private WebView web;
    private ValueCallback<Uri[]> fileCallback;
    private PermissionRequest mediaRequest;
    private ActivityResultLauncher<Intent> filePicker;
    private ActivityResultLauncher<String[]> mediaPermission;
    private ActivityResultLauncher<String> notePermission;
    private boolean scanning;

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        LinkService.channels(this);

        filePicker = registerForActivityResult(new ActivityResultContracts.StartActivityForResult(), result -> {
            if (fileCallback == null) return;
            fileCallback.onReceiveValue(pickedFiles(result.getResultCode(), result.getData()));
            fileCallback = null;
        });
        mediaPermission = registerForActivityResult(new ActivityResultContracts.RequestMultiplePermissions(), r -> answerMedia());
        notePermission = registerForActivityResult(new ActivityResultContracts.RequestPermission(), ok -> { });

        web = new WebView(this);
        setContentView(web);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(false);
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setTextZoom(100);

        WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/", new WebViewAssetLoader.AssetsPathHandler(this))
                .build();
        web.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                return loader.shouldInterceptRequest(request.getUrl());
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                return !HOST.equals(request.getUrl().getHost());
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(PermissionRequest request) {
                runOnUiThread(() -> askMedia(request));
            }

            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                try {
                    filePicker.launch(chooser(params));
                    return true;
                } catch (ActivityNotFoundException e) {
                    fileCallback = null;
                    return false;
                }
            }
        });
        web.addJavascriptInterface(new Bridge(), "Droid");
        web.loadUrl("https://" + HOST + "/index.html");

        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                web.evaluateJavascript("window.onBack ? window.onBack() : false", handled -> {
                    if (!"true".equals(handled)) moveTaskToBack(true);
                });
            }
        });

        ContextCompat.startForegroundService(this, new Intent(this, LinkService.class));
        if (Build.VERSION.SDK_INT >= 33 && !granted(Manifest.permission.POST_NOTIFICATIONS)) {
            notePermission.launch(Manifest.permission.POST_NOTIFICATIONS);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        getSystemService(NotificationManager.class).cancel(2);
    }

    @Override
    protected void onDestroy() {
        stopService(new Intent(this, LinkService.class));
        if (web != null) web.destroy();
        super.onDestroy();
    }

    private boolean granted(String permission) {
        return ContextCompat.checkSelfPermission(this, permission) == PackageManager.PERMISSION_GRANTED;
    }

    /* ---------- fayl tanlash ---------- */
    private static Intent chooser(WebChromeClient.FileChooserParams params) {
        List<String> types = new ArrayList<>();
        for (String type : params.getAcceptTypes()) {
            if (type != null && type.contains("/")) types.add(type);
        }
        Intent intent = new Intent(Intent.ACTION_GET_CONTENT)
                .addCategory(Intent.CATEGORY_OPENABLE)
                .setType(types.size() == 1 ? types.get(0) : "*/*");
        if (types.size() > 1) intent.putExtra(Intent.EXTRA_MIME_TYPES, types.toArray(new String[0]));
        intent.putExtra(Intent.EXTRA_ALLOW_MULTIPLE,
                params.getMode() == WebChromeClient.FileChooserParams.MODE_OPEN_MULTIPLE);
        return intent;
    }

    private static Uri[] pickedFiles(int code, Intent data) {
        if (code != RESULT_OK || data == null) return null;
        if (data.getClipData() != null) {
            Uri[] all = new Uri[data.getClipData().getItemCount()];
            for (int i = 0; i < all.length; i++) all[i] = data.getClipData().getItemAt(i).getUri();
            return all;
        }
        return data.getData() == null ? null : new Uri[]{data.getData()};
    }

    /* ---------- mikrofon va kamera: faqat ovoz yozish yoki qo'ng'iroq paytida so'raladi ---------- */
    private static String permissionFor(String resource) {
        if (PermissionRequest.RESOURCE_AUDIO_CAPTURE.equals(resource)) return Manifest.permission.RECORD_AUDIO;
        if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(resource)) return Manifest.permission.CAMERA;
        return null;
    }

    private void askMedia(PermissionRequest request) {
        if (!HOST.equals(request.getOrigin().getHost())) {
            request.deny();
            return;
        }
        if (mediaRequest != null) mediaRequest.deny();
        mediaRequest = request;
        List<String> need = new ArrayList<>();
        for (String resource : request.getResources()) {
            String permission = permissionFor(resource);
            if (permission != null && !granted(permission)) need.add(permission);
        }
        if (need.isEmpty()) answerMedia();
        else mediaPermission.launch(need.toArray(new String[0]));
    }

    private void answerMedia() {
        PermissionRequest request = mediaRequest;
        mediaRequest = null;
        if (request == null) return;
        for (String resource : request.getResources()) {
            String permission = permissionFor(resource);
            if (permission == null || !granted(permission)) {
                request.deny();
                return;
            }
        }
        request.grant(request.getResources());
    }

    /* ---------- yuz yoki barmoq izi ---------- */
    private void scan() {
        if (scanning || !getLifecycle().getCurrentState().isAtLeast(Lifecycle.State.STARTED)) return;
        scanning = true;
        BiometricPrompt prompt = new BiometricPrompt(this, ContextCompat.getMainExecutor(this),
                new BiometricPrompt.AuthenticationCallback() {
                    @Override
                    public void onAuthenticationSucceeded(@NonNull BiometricPrompt.AuthenticationResult result) {
                        finish(true);
                    }

                    @Override
                    public void onAuthenticationError(int code, @NonNull CharSequence message) {
                        finish(false);
                    }

                    private void finish(boolean ok) {
                        scanning = false;
                        web.evaluateJavascript("window.onBio && window.onBio(" + ok + ")", null);
                    }
                });
        prompt.authenticate(new BiometricPrompt.PromptInfo.Builder()
                .setTitle("Phone Servis")
                .setSubtitle("Yuz yoki barmoq izi bilan oching")
                .setNegativeButtonText("Kodni kiritish")
                .setAllowedAuthenticators(BIO)
                .setConfirmationRequired(false)
                .build());
    }

    /** Ilova sahifasi uchun ko'prik. Tashqi sahifalar bu oynada ochilmaydi. */
    private class Bridge {
        private OutputStream out;
        private Uri target;
        private File file;

        @JavascriptInterface
        public void notify(String title, String text) {
            if (Build.VERSION.SDK_INT >= 33 && !granted(Manifest.permission.POST_NOTIFICATIONS)) return;
            getSystemService(NotificationManager.class).notify(2,
                    new NotificationCompat.Builder(MainActivity.this, LinkService.MESSAGES)
                            .setSmallIcon(R.drawable.ic_msg)
                            .setContentTitle(title)
                            .setContentText(text)
                            .setContentIntent(LinkService.open(MainActivity.this))
                            .setAutoCancel(true)
                            .setPriority(NotificationCompat.PRIORITY_HIGH)
                            .build());
        }

        @JavascriptInterface
        public boolean bioAvailable() {
            return BiometricManager.from(MainActivity.this).canAuthenticate(BIO) == BiometricManager.BIOMETRIC_SUCCESS;
        }

        @JavascriptInterface
        public void bioAuth() {
            runOnUiThread(MainActivity.this::scan);
        }

        private ComponentName guard() {
            return new ComponentName(MainActivity.this, GuardReceiver.class);
        }

        @JavascriptInterface
        public boolean isProtected() {
            return getSystemService(DevicePolicyManager.class).isAdminActive(guard());
        }

        @JavascriptInterface
        public void protect(boolean on) {
            runOnUiThread(() -> {
                if (!on) {
                    getSystemService(DevicePolicyManager.class).removeActiveAdmin(guard());
                    return;
                }
                startActivity(new Intent(DevicePolicyManager.ACTION_ADD_DEVICE_ADMIN)
                        .putExtra(DevicePolicyManager.EXTRA_DEVICE_ADMIN, guard())
                        .putExtra(DevicePolicyManager.EXTRA_ADD_EXPLANATION, getString(R.string.guard_info)));
            });
        }

        @JavascriptInterface
        public void openUrl(String url) {
            if (url == null || !url.startsWith("https://") && !url.startsWith("http://")) return;
            runOnUiThread(() -> {
                try {
                    startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
                } catch (ActivityNotFoundException ignored) {
                    // brauzer o'rnatilmagan
                }
            });
        }

        @JavascriptInterface
        public void callMode(boolean on, boolean speaker) {
            AudioManager audio = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
            audio.setMode(on ? AudioManager.MODE_IN_COMMUNICATION : AudioManager.MODE_NORMAL);
            audio.setSpeakerphoneOn(on && speaker);
        }

        /* Faylni "Yuklab olinganlar" papkasiga bo'laklab yozish */
        @JavascriptInterface
        public boolean saveBegin(String name, String mime) {
            String safe = name.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", "_");
            try {
                close();
                if (Build.VERSION.SDK_INT >= 29) {
                    ContentValues values = new ContentValues();
                    values.put(MediaStore.Downloads.DISPLAY_NAME, safe);
                    values.put(MediaStore.Downloads.MIME_TYPE, mime);
                    values.put(MediaStore.Downloads.IS_PENDING, 1);
                    target = getContentResolver().insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, values);
                    if (target == null) return false;
                    out = getContentResolver().openOutputStream(target);
                } else {
                    file = new File(getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS), safe);
                    out = new FileOutputStream(file);
                }
                return out != null;
            } catch (IOException | RuntimeException e) {
                return false;
            }
        }

        @JavascriptInterface
        public void saveChunk(String data) {
            if (out == null) return;
            try {
                out.write(Base64.decode(data, Base64.DEFAULT));
            } catch (IOException e) {
                close();
                if (target != null) getContentResolver().delete(target, null, null);
                target = null;
            }
        }

        @JavascriptInterface
        public boolean saveEnd() {
            if (out == null) return false;
            close();
            if (target != null) {
                ContentValues values = new ContentValues();
                values.put(MediaStore.Downloads.IS_PENDING, 0);
                getContentResolver().update(target, values, null, null);
                target = null;
            }
            return true;
        }

        private void close() {
            try {
                if (out != null) out.close();
            } catch (IOException ignored) {
                // oqim allaqachon yopilgan
            }
            out = null;
        }
    }
}
