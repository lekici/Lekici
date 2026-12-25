package tr.okul.ortak;

import android.app.Activity;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.content.pm.PackageInfo;
import android.content.pm.PackageInstaller;
import android.util.Base64;
import java.io.File;
import java.io.FileOutputStream;
import java.io.OutputStream;
import org.json.JSONObject;

/** Yeni APK'yı indirir, denetler ve Android'in kurulum onayını açar. */
public final class Guncelle {
    public interface Bildir { void yaz(String mesaj); }

    private static boolean calisiyor;

    private Guncelle() {}

    public static int surum(Context c) {
        try {
            return c.getPackageManager().getPackageInfo(c.getPackageName(), 0).versionCode;
        } catch (Exception e) {
            return Integer.MAX_VALUE;
        }
    }

    /** Ana iş parçacığından çağrılır; bildirimler de orada gelir. */
    public static void baslat(final Activity a, final String adres, final Bildir bildir) {
        if (calisiyor) return;
        calisiyor = true;
        bildir.yaz("Güncelleme indiriliyor…");
        new Thread(new Runnable() {
            @Override public void run() {
                String hata = null;
                try {
                    String veri = new JSONObject(Ag.iste(adres, null)).optString("veri");
                    if (veri.isEmpty()) hata = "Güncelleme dosyası bulunamadı.";
                    else hata = kur(a, Base64.decode(veri, Base64.DEFAULT), bildir);
                } catch (Exception e) {
                    hata = "Güncelleme indirilemedi. İnterneti kontrol edip yeniden deneyin.";
                }
                calisiyor = false;
                if (hata != null) soyle(a, bildir, hata);
            }
        }).start();
    }

    private static void soyle(Activity a, final Bildir b, final String s) {
        a.runOnUiThread(new Runnable() { @Override public void run() { b.yaz(s); } });
    }

    private static String kur(final Activity a, byte[] apk, final Bildir bildir) throws Exception {
        File f = new File(a.getCacheDir(), "yeni.apk");
        FileOutputStream c = new FileOutputStream(f);
        try { c.write(apk); } finally { c.close(); }
        PackageInfo p = a.getPackageManager().getPackageArchiveInfo(f.getAbsolutePath(), 0);
        f.delete();
        if (p == null || !a.getPackageName().equals(p.packageName)) return "Güncelleme dosyası bu uygulamaya ait değil ya da bozuk.";
        if (p.versionCode <= surum(a)) return "Uygulama zaten güncel.";

        final Context u = a.getApplicationContext();
        PackageInstaller k = u.getPackageManager().getPackageInstaller();
        for (PackageInstaller.SessionInfo eski : k.getMySessions()) k.abandonSession(eski.getSessionId());
        PackageInstaller.SessionParams sp = new PackageInstaller.SessionParams(PackageInstaller.SessionParams.MODE_FULL_INSTALL);
        sp.setAppPackageName(u.getPackageName());
        final int no = k.createSession(sp);
        final String eylem = u.getPackageName() + ".KURULUM." + no;
        PackageInstaller.Session s = k.openSession(no);
        try {
            OutputStream o = s.openWrite("apk", 0, apk.length);
            try { o.write(apk); s.fsync(o); } finally { o.close(); }
            u.registerReceiver(new BroadcastReceiver() {
                @Override public void onReceive(Context x, Intent i) {
                    int d = i.getIntExtra(PackageInstaller.EXTRA_STATUS, PackageInstaller.STATUS_FAILURE);
                    if (d == PackageInstaller.STATUS_PENDING_USER_ACTION) {
                        Intent onay = i.getParcelableExtra(Intent.EXTRA_INTENT);
                        try {
                            a.startActivity(onay);
                            bildir.yaz("Açılan pencerede güncellemeyi onaylayın.");
                        } catch (Exception e) {
                            bildir.yaz("Bu cihaz kurulum penceresini açamadı. APK'yı elle kurun.");
                        }
                        return;
                    }
                    u.unregisterReceiver(this);
                    if (d == PackageInstaller.STATUS_SUCCESS) bildir.yaz("Güncellendi.");
                    else if (d == PackageInstaller.STATUS_FAILURE_ABORTED) bildir.yaz("Güncelleme onaylanmadı.");
                    else if (d == PackageInstaller.STATUS_FAILURE_CONFLICT) bildir.yaz("Güncellemenin imzası uyuşmuyor.");
                    else bildir.yaz("Güncelleme kurulamadı.");
                }
            }, new IntentFilter(eylem));
            s.commit(PendingIntent.getBroadcast(u, no, new Intent(eylem).setPackage(u.getPackageName()),
                PendingIntent.FLAG_UPDATE_CURRENT).getIntentSender());
        } finally {
            s.close();
        }
        return null;
    }
}
