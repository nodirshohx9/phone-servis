package uz.phoneservis.chat;

import android.Manifest;
import android.annotation.SuppressLint;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ActivityNotFoundException;
import android.content.BroadcastReceiver;
import android.content.ContentValues;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageInstaller;
import android.content.pm.PackageManager;
import android.media.AudioManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Environment;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.WindowManager;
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

import org.json.JSONException;
import org.json.JSONObject;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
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
    private volatile boolean updating;
    private BroadcastReceiver installResult;
    private BroadcastReceiver screenOff;
    private int nextNote = 100;
    private final List<Integer> notes = new ArrayList<>();

    @SuppressLint({"SetJavaScriptEnabled", "AddJavascriptInterface"})
    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        // Oxirgi ilovalar ro'yxatida va skrinshotda yozishma ko'rinmaydi
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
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

        listenInstall();
        watchScreenOff();
        ContextCompat.startForegroundService(this, new Intent(this, LinkService.class));
        if (Build.VERSION.SDK_INT >= 33 && !granted(Manifest.permission.POST_NOTIFICATIONS)) {
            notePermission.launch(Manifest.permission.POST_NOTIFICATIONS);
        }
    }

    @Override
    protected void onPause() {
        super.onPause();
        if (web != null && !isChangingConfigurations()) {
            web.evaluateJavascript("window.onLeave && window.onLeave()", null);
        }
    }

    @Override
    protected void onResume() {
        super.onResume();
        NotificationManager manager = getSystemService(NotificationManager.class);
        manager.cancel(2);
        for (int id : notes) manager.cancel(id);
        notes.clear();
        if (web != null) web.evaluateJavascript("window.onReturn && window.onReturn()", null);
    }

    @Override
    protected void onDestroy() {
        stopService(new Intent(this, LinkService.class));
        unregisterReceiver(installResult);
        if (screenOff != null) unregisterReceiver(screenOff);
        if (web != null) web.destroy();
        super.onDestroy();
    }

    /* Yon tugma ekranni o'chirsa ilova yopiladi va oxirgi ilovalar qatoridan chiqadi. */
    private void watchScreenOff() {
        screenOff = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent intent) {
                if (!Intent.ACTION_SCREEN_OFF.equals(intent.getAction()) || isFinishing()) return;
                AudioManager audio = (AudioManager) getSystemService(Context.AUDIO_SERVICE);
                if (audio != null && audio.getMode() == AudioManager.MODE_IN_COMMUNICATION) return;
                if (web != null) web.evaluateJavascript("window.onLeave && window.onLeave()", null);
                stopService(new Intent(MainActivity.this, LinkService.class));
                finishAndRemoveTask();
            }
        };
        ContextCompat.registerReceiver(this, screenOff, new IntentFilter(Intent.ACTION_SCREEN_OFF),
                ContextCompat.RECEIVER_NOT_EXPORTED);
    }

    private boolean granted(String permission) {
        return ContextCompat.checkSelfPermission(this, permission) == PackageManager.PERMISSION_GRANTED;
    }

    /* ---------- yangilanish ----------
       Fayl faqat shu manzildan olinadi. Imzosi boshqa bo'lgan faylni Android o'rnatmaydi. */
    private static final String RELEASES = "https://github.com/nodirshohx9/phone-servis/releases";
    private static final String INSTALLED = "uz.phoneservis.chat.INSTALL_RESULT";

    private void tellUpdate(String state, int percent) {
        runOnUiThread(() -> {
            if (!isDestroyed()) {
                web.evaluateJavascript("window.onUpdate && window.onUpdate('" + state + "'," + percent + ")", null);
            }
        });
    }

    private void listenInstall() {
        installResult = new BroadcastReceiver() {
            @Override
            public void onReceive(Context context, Intent result) {
                int status = result.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
                if (status == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                    Intent confirm = result.getParcelableExtra(Intent.EXTRA_INTENT);
                    try {
                        if (confirm != null) startActivity(confirm);
                    } catch (ActivityNotFoundException e) {
                        tellUpdate("error", 0);
                    }
                } else if (status == PackageInstaller.STATUS_FAILURE_ABORTED) {
                    tellUpdate("cancel", 0);
                } else if (status != PackageInstaller.STATUS_SUCCESS) {
                    tellUpdate("error", 0);
                }
            }
        };
        ContextCompat.registerReceiver(this, installResult, new IntentFilter(INSTALLED),
                ContextCompat.RECEIVER_NOT_EXPORTED);
    }

    private static HttpURLConnection open(String url) throws IOException {
        HttpURLConnection link = (HttpURLConnection) new URL(url).openConnection();
        link.setConnectTimeout(20000);
        link.setReadTimeout(30000);
        link.setUseCaches(false);
        if (link.getResponseCode() != 200) {
            link.disconnect();
            throw new IOException("HTTP " + link.getResponseCode());
        }
        return link;
    }

    private static String latestVersion() throws IOException, JSONException {
        HttpURLConnection link = open(RELEASES + "/latest/download/version.json");
        try (InputStream in = link.getInputStream()) {
            byte[] text = new byte[2048];
            int size = 0;
            for (int n; size < text.length && (n = in.read(text, size, text.length - size)) > 0; ) size += n;
            String version = new JSONObject(new String(text, 0, size, StandardCharsets.UTF_8)).getString("version");
            if (!version.matches("\\d{1,5}\\.\\d{1,5}\\.\\d{1,5}")) throw new IOException("Versiya noto'g'ri");
            return version;
        } finally {
            link.disconnect();
        }
    }

    private static boolean newer(String next, String now) {
        String[] a = next.split("\\.");
        String[] b = now.split("\\.");
        for (int i = 0; i < 3; i++) {
            int x = Integer.parseInt(a[i]);
            int y = i < b.length ? Integer.parseInt(b[i]) : 0;
            if (x != y) return x > y;
        }
        return false;
    }

    private void downloadUpdate() {
        PackageInstaller installer = getPackageManager().getPackageInstaller();
        int id = -1;
        HttpURLConnection link = null;
        try {
            String version = latestVersion();
            if (!newer(version, getPackageManager().getPackageInfo(getPackageName(), 0).versionName)) {
                tellUpdate("latest", 0);
                return;
            }
            link = open(RELEASES + "/download/v" + version + "/PhoneServis.apk");
            long total = link.getContentLengthLong();

            PackageInstaller.SessionParams params =
                    new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
            params.setAppPackageName(getPackageName());
            if (Build.VERSION.SDK_INT >= 31) {
                params.setRequireUserAction(PackageInstaller.SessionParams.USER_ACTION_NOT_REQUIRED);
            }
            id = installer.createSession(params);
            try (PackageInstaller.Session session = installer.openSession(id)) {
                long done = 0;
                try (InputStream in = link.getInputStream(); OutputStream apk = session.openWrite("base.apk", 0, total)) {
                    byte[] part = new byte[65536];
                    int shown = -1;
                    for (int n; (n = in.read(part)) > 0; ) {
                        apk.write(part, 0, n);
                        done += n;
                        int percent = total > 0 ? (int) (done * 100 / total) : 0;
                        if (percent != shown) {
                            shown = percent;
                            tellUpdate("load", percent);
                        }
                    }
                    session.fsync(apk);
                }
                if (total > 0 && done != total) throw new IOException("Fayl to'liq yuklanmadi");
                tellUpdate("install", 0);
                int flags = PendingIntent.FLAG_UPDATE_CURRENT
                        | (Build.VERSION.SDK_INT >= 31 ? PendingIntent.FLAG_MUTABLE : 0);
                session.commit(PendingIntent.getBroadcast(this, id,
                        new Intent(INSTALLED).setPackage(getPackageName()), flags).getIntentSender());
            }
        } catch (IOException | JSONException | PackageManager.NameNotFoundException | RuntimeException e) {
            if (id != -1) {
                try {
                    installer.abandonSession(id);
                } catch (RuntimeException ignored) {
                    // seans allaqachon yopilgan
                }
            }
            tellUpdate("error", 0);
        } finally {
            if (link != null) link.disconnect();
            updating = false;
        }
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
            int id = nextNote++;
            if (nextNote > 999) nextNote = 100;
            notes.add(id);
            getSystemService(NotificationManager.class).notify(id,
                    new NotificationCompat.Builder(MainActivity.this, LinkService.MESSAGES)
                            .setSmallIcon(R.drawable.ic_msg)
                            .setContentTitle(title)
                            .setContentText(text)
                            .setContentIntent(LinkService.open(MainActivity.this))
                            .setAutoCancel(true)
                            .setOnlyAlertOnce(false)
                            .setGroup("nosozlik-" + id)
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

        @JavascriptInterface
        public void update() {
            if (updating) {
                tellUpdate("busy", 0);
                return;
            }
            updating = true;
            new Thread(MainActivity.this::downloadUpdate, "yangilanish").start();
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
