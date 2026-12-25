package uz.phoneservis.chat;

import android.app.KeyguardManager;
import android.app.admin.DeviceAdminReceiver;
import android.content.Context;
import android.content.Intent;

/**
 * Ilovani ruxsatsiz o'chirishdan himoya. Android o'chirish oynasiga ilovaning o'z kodini
 * qo'yishga ruxsat bermaydi, shuning uchun himoya yechilayotganda telefon qulflanadi va
 * davom etish uchun telefon egasining kodi yoki yuzi kerak bo'ladi.
 */
public class GuardReceiver extends DeviceAdminReceiver {
    @Override
    public CharSequence onDisableRequested(Context context, Intent intent) {
        KeyguardManager keyguard = context.getSystemService(KeyguardManager.class);
        if (keyguard != null && keyguard.isDeviceSecure()) {
            getManager(context).lockNow();
        }
        return "Himoya yechilsa, Phone Servis ilovasini o'chirish mumkin bo'ladi. Davom etasizmi?";
    }
}
