package tr.okul.pano;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowManager;
import android.text.InputType;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.EditText;
import android.widget.LinearLayout;
import java.io.File;
import java.io.FileOutputStream;
import java.net.URLEncoder;
import java.util.HashSet;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONObject;
import tr.okul.ortak.Ag;
import tr.okul.ortak.Guncelle;

/** Panoyu tam ekran gösterir; bilgileri 5 dakikada bir okuyup son hâlini cihazda saklar. */
public class MainActivity extends Activity {
    private static final long ARALIK = 5 * 60 * 1000L;
    private WebView web;
    private SharedPreferences kayit;
    private final Handler ana = new Handler(Looper.getMainLooper());
    private volatile String durum = "";
    private volatile boolean calisiyor;
    private volatile int yeniSurum;
    private volatile String guncelleme = "";

    private final Runnable yenile = new Runnable() {
        @Override public void run() {
            indir();
            ana.postDelayed(this, ARALIK);
        }
    };

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        kayit = getSharedPreferences("pano", MODE_PRIVATE);
        web = new WebView(this);
        web.setBackgroundColor(0xFF0B4A4F);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setUseWideViewPort(true);
        web.getSettings().setTextZoom(100);
        web.getSettings().setAllowFileAccess(true);
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setWebViewClient(new WebViewClient() {
            // Pano dışında bir sayfa asla açılmaz.
            @SuppressWarnings("deprecation")
            @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return true; }
        });
        web.addJavascriptInterface(new Kopru(), "Pano");
        // Uzun basınca yazı seçilmesin.
        web.setOnLongClickListener(new View.OnLongClickListener() {
            @Override public boolean onLongClick(View v) { return true; }
        });
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override protected void onResume() {
        super.onResume();
        web.onResume();
        ana.removeCallbacks(yenile);
        ana.post(yenile);
    }

    @Override protected void onPause() {
        ana.removeCallbacks(yenile);
        ana.removeCallbacks(uzunBasma);
        web.onPause();
        super.onPause();
    }

    @Override protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    @Override public void onWindowFocusChanged(boolean odak) {
        super.onWindowFocusChanged(odak);
        if (odak) getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
            | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
            | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
    }

    private float basX, basY;
    private final Runnable uzunBasma = new Runnable() {
        @Override public void run() { ayar(); }
    };

    /** Kumandası olmayan dokunmatik cihazda ekrana 2 saniye basmak da aynı pencereyi açar. */
    @Override public boolean dispatchTouchEvent(MotionEvent e) {
        int a = e.getActionMasked();
        if (a == MotionEvent.ACTION_DOWN) {
            basX = e.getX();
            basY = e.getY();
            ana.postDelayed(uzunBasma, 2000);
        } else if (a != MotionEvent.ACTION_MOVE || Math.hypot(e.getX() - basX, e.getY() - basY) > 40 * getResources().getDisplayMetrics().density) {
            ana.removeCallbacks(uzunBasma);
        }
        return super.dispatchTouchEvent(e);
    }

    /** Kumandanın Tamam ya da Menü tuşu bağlantı penceresini açar. */
    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        int k = e.getKeyCode();
        if (k == KeyEvent.KEYCODE_MENU || k == KeyEvent.KEYCODE_DPAD_CENTER || k == KeyEvent.KEYCODE_ENTER) {
            if (e.getAction() == KeyEvent.ACTION_UP) ayar();
            return true;
        }
        return super.dispatchKeyEvent(e);
    }

    private String tablo() { return kayit.getString("tablo", getString(R.string.tablo)); }

    private String sifre() { return kayit.getString("sifre", ""); }

    /** Şifre kayıtlıysa ayarlar ancak o şifreyle açılır. */
    private void ayar() {
        if (sifre().isEmpty()) { menu(); return; }
        final EditText kutu = sifreKutusu();
        new AlertDialog.Builder(this).setTitle("Pano şifresi").setView(kutu)
            .setPositiveButton("Aç", new DialogInterface.OnClickListener() {
                @Override public void onClick(DialogInterface d, int w) {
                    if (kutu.getText().toString().trim().equals(sifre())) menu();
                    else new AlertDialog.Builder(MainActivity.this).setMessage("Şifre yanlış.").setPositiveButton("Tamam", null).show();
                }
            }).setNegativeButton("Vazgeç", null).show();
    }

    private boolean guncellemeVar() { return yeniSurum > Guncelle.surum(this); }

    /** Yeni sürüm varsa önce onu önerir, yoksa doğrudan ayarları açar. */
    private void menu() {
        if (!guncellemeVar()) { baglanti(); return; }
        new AlertDialog.Builder(this).setTitle("Yeni sürüm hazır").setMessage("Şu anki sürüm: " + Guncelle.surum(this) + "\nYeni sürüm: " + yeniSurum)
            .setPositiveButton("Güncelle", new DialogInterface.OnClickListener() {
                @Override public void onClick(DialogInterface d, int w) { guncelle(); }
            }).setNeutralButton("Ayarlar", new DialogInterface.OnClickListener() {
                @Override public void onClick(DialogInterface d, int w) { baglanti(); }
            }).setNegativeButton("Vazgeç", null).show();
    }

    private void guncelle() {
        try {
            Guncelle.baslat(this, Ag.adres(tablo()) + "?apk=pano&sifre=" + URLEncoder.encode(sifre(), "UTF-8"), new Guncelle.Bildir() {
                @Override public void yaz(String m) {
                    guncelleme = m;
                    haber();
                    ana.postDelayed(new Runnable() { @Override public void run() { guncelleme = ""; haber(); } }, 60000);
                }
            });
        } catch (java.io.UnsupportedEncodingException e) { throw new RuntimeException(e); }
    }

    private EditText sifreKutusu() {
        EditText k = new EditText(this);
        k.setSingleLine(true);
        k.setHint("Şifre");
        k.setInputType(InputType.TYPE_CLASS_TEXT | InputType.TYPE_TEXT_VARIATION_PASSWORD);
        return k;
    }

    private void baglanti() {
        final EditText kutu = new EditText(this);
        final EditText kutu2 = sifreKutusu();
        kutu2.setText(sifre());
        LinearLayout duzen = new LinearLayout(this);
        duzen.setOrientation(LinearLayout.VERTICAL);
        duzen.addView(kutu);
        duzen.addView(kutu2);
        kutu.setSingleLine(true);
        kutu.setHint("https://script.google.com/macros/s/.../exec");
        kutu.setText(tablo());
        new AlertDialog.Builder(this).setTitle("Pano bağlantısı ve şifresi").setView(duzen)
            .setPositiveButton("Kaydet", new DialogInterface.OnClickListener() {
                @Override public void onClick(DialogInterface d, int w) {
                    String s = kutu.getText().toString().trim();
                    String p = kutu2.getText().toString().trim();
                    if (!s.equals(tablo())) kayit.edit().remove("veri").apply();
                    kayit.edit().putString("tablo", s).putString("sifre", p).apply();
                    durum = "";
                    web.reload();
                    indir();
                }
            }).setNegativeButton("Vazgeç", null).show();
    }

    private void indir() {
        final String adres = Ag.adres(tablo());
        if (tablo().isEmpty() || calisiyor) return;
        if (adres.isEmpty()) { durum = "Pano bağlantısı hatalı. Tamam'a ya da ekrana uzun basıp düzeltin."; haber(); return; }
        final String kaynak = tablo();
        final String parola = sifre();
        calisiyor = true;
        new Thread(new Runnable() {
            @Override public void run() {
                try {
                    String u = adres + "?sifre=" + URLEncoder.encode(parola, "UTF-8");
                    JSONObject o = new JSONObject(Ag.iste(u, null));
                    if (o.has("hata")) {
                        durum = "Pano şifresi yanlış. Tamam'a ya da ekrana uzun basıp düzeltin.";
                        return;
                    }
                    if (!kaynak.equals(tablo())) return;
                    kayit.edit().putString("veri", o.toString()).apply();
                    JSONObject surum = o.optJSONObject("surum");
                    yeniSurum = surum == null ? 0 : surum.optInt("pano");
                    durum = "";
                    haber();
                    fotolar(o.optJSONArray("Fotoğraflar"), u);
                } catch (SecurityException e) {
                    durum = "Bilgiler okunamadı. Apps Script dağıtımında erişimi \"Herkes\" yapın.";
                } catch (Exception e) {
                    durum = "İnternete ulaşılamıyor. Son alınan bilgiler gösteriliyor.";
                } finally {
                    calisiyor = false;
                    haber();
                }
            }
        }).start();
    }

    private File klasor() {
        File k = new File(getFilesDir(), "foto");
        k.mkdirs();
        return k;
    }

    /** Listedeki fotoğrafları cihaza indirir, listeden çıkanları siler. */
    private void fotolar(JSONArray liste, String u) throws Exception {
        Set<String> gerekli = new HashSet<String>();
        for (int i = 1; liste != null && i < liste.length(); i++) {
            Matcher m = Pattern.compile("drive\\.google\\.com/file/d/([\\w-]{15,})").matcher(liste.getJSONArray(i).optString(0));
            if (m.find()) gerekli.add(m.group(1));
        }
        File[] eski = klasor().listFiles();
        if (eski != null) for (File f : eski) if (!gerekli.contains(f.getName())) f.delete();
        for (String id : gerekli) {
            File f = new File(klasor(), id);
            if (f.exists()) continue;
            String veri = new JSONObject(Ag.iste(u + "&foto=" + id, null)).optString("veri");
            if (veri.isEmpty()) continue;
            File gecici = new File(klasor(), id + ".tmp");
            FileOutputStream c = new FileOutputStream(gecici);
            try { c.write(Base64.decode(veri, Base64.DEFAULT)); } finally { c.close(); }
            gecici.renameTo(f);
        }
    }

    private void haber() {
        ana.post(new Runnable() {
            @Override public void run() {
                if (!isDestroyed()) web.evaluateJavascript("window.panoVeri&&panoVeri()", null);
            }
        });
    }

    private class Kopru {
        @JavascriptInterface public String veri() { return kayit.getString("veri", ""); }
        @JavascriptInterface public String foto(String id) {
            if (!id.matches("[\\w-]+")) return "";
            File f = new File(klasor(), id);
            return f.exists() ? "file://" + f.getAbsolutePath() : "";
        }
        @JavascriptInterface public String durum() {
            if (!guncelleme.isEmpty()) return guncelleme;
            if (!durum.isEmpty()) return durum;
            return guncellemeVar() ? "Yeni sürüm hazır. Güncellemek için Tamam'a ya da ekrana uzun basın." : "";
        }
    }
}
