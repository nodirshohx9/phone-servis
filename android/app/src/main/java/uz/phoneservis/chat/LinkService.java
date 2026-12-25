package uz.phoneservis.chat;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.pm.ServiceInfo;
import android.os.Build;
import android.os.IBinder;

import androidx.core.app.NotificationCompat;

/** Ilova orqa fonda turganda ham xabar kelishi uchun ulanishni ochiq bildirishnoma bilan ushlab turadi. */
public class LinkService extends Service {
    static final String LINK = "ulanish";
    static final String MESSAGES = "xabarlar";

    static void channels(Context context) {
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        manager.createNotificationChannel(
                new NotificationChannel(LINK, "Ulanish holati", NotificationManager.IMPORTANCE_LOW));
        manager.createNotificationChannel(
                new NotificationChannel(MESSAGES, "Xabarlar va qo'ng'iroqlar", NotificationManager.IMPORTANCE_HIGH));
    }

    static PendingIntent open(Context context) {
        Intent intent = new Intent(context, MainActivity.class).setFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP);
        return PendingIntent.getActivity(context, 0, intent, PendingIntent.FLAG_IMMUTABLE);
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {
        channels(this);
        Notification note = new NotificationCompat.Builder(this, LINK)
                .setSmallIcon(R.drawable.ic_msg)
                .setContentTitle("Phone Servis")
                .setContentText("Yangi xabarlarni qabul qilishga tayyor")
                .setContentIntent(open(this))
                .setOngoing(true)
                .build();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
            startForeground(1, note, ServiceInfo.FOREGROUND_SERVICE_TYPE_REMOTE_MESSAGING);
        } else {
            startForeground(1, note);
        }
        return START_NOT_STICKY;
    }

    @Override
    public void onTaskRemoved(Intent rootIntent) {
        stopSelf();
    }

    @Override
    public IBinder onBind(Intent intent) {
        return null;
    }
}
