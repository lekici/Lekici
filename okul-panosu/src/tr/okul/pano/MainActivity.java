package tr.okul.pano;

import android.app.Activity;
import android.app.AlertDialog;
import android.content.DialogInterface;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.KeyEvent;
import android.view.View;
import android.view.WindowManager;
import android.text.InputType;
import android.webkit.JavascriptInterface;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.EditText;
import android.widget.LinearLayout;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.net.URLEncoder;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.json.JSONObject;

/** Panoyu tam ekran gösterir; E-Tablo'yu 5 dakikada bir okuyup son hâlini cihazda saklar. */
public class MainActivity extends Activity {
    private static final String[] SEKMELER = {"Ayarlar", "Zil", "Nöbet", "Duyurular", "Fotoğraflar"};
    private static final long ARALIK = 5 * 60 * 1000L;
    private WebView web;
    private SharedPreferences kayit;
    private final Handler ana = new Handler(Looper.getMainLooper());
    private volatile String durum = "";
    private volatile boolean calisiyor;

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
        web.setVerticalScrollBarEnabled(false);
        web.setHorizontalScrollBarEnabled(false);
        web.setWebViewClient(new WebViewClient() {
            // Pano dışında bir sayfa asla açılmaz.
            @SuppressWarnings("deprecation")
            @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return true; }
        });
        web.addJavascriptInterface(new Kopru(), "Pano");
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
        if (sifre().isEmpty()) { baglanti(); return; }
        final EditText kutu = sifreKutusu();
        new AlertDialog.Builder(this).setTitle("Pano şifresi").setView(kutu)
            .setPositiveButton("Aç", new DialogInterface.OnClickListener() {
                @Override public void onClick(DialogInterface d, int w) {
                    if (kutu.getText().toString().trim().equals(sifre())) baglanti();
                    else new AlertDialog.Builder(MainActivity.this).setMessage("Şifre yanlış.").setPositiveButton("Tamam", null).show();
                }
            }).setNegativeButton("Vazgeç", null).show();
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
        final String adres = tablo();
        if (adres.isEmpty() || calisiyor) return;
        final boolean sifreli = adres.matches("https://script\\.google\\.com/macros/s/[A-Za-z0-9_-]+/exec");
        final String parola = sifre();
        Matcher m = Pattern.compile("(?:/d/|/s/|^)([A-Za-z0-9_-]{30,})").matcher(adres);
        if (!m.find()) { durum = "Pano bağlantısı hatalı. Kumandada Tamam'a basıp düzeltin."; haber(); return; }
        final String kimlik = m.group(1);
        calisiyor = true;
        new Thread(new Runnable() {
            @Override public void run() {
                try {
                    JSONObject o = new JSONObject();
                    if (sifreli) {
                        o = new JSONObject(oku(adres + "?sifre=" + URLEncoder.encode(parola, "UTF-8"), "json"));
                        if (o.has("hata")) {
                            durum = "Pano şifresi yanlış. Kumandada Tamam'a basıp düzeltin.";
                            return;
                        }
                    } else for (String s : SEKMELER) o.put(s, oku("https://docs.google.com/spreadsheets/d/" + kimlik
                        + "/gviz/tq?tqx=out:csv&headers=1&sheet=" + URLEncoder.encode(s, "UTF-8"), "csv"));
                    if (adres.equals(tablo())) kayit.edit().putString("veri", o.toString()).apply();
                    durum = "";
                } catch (SecurityException e) {
                    durum = sifreli ? "Tablo okunamadı. Apps Script dağıtımında erişimi \"Herkes\" yapın."
                        : "E-Tablo okunamadı. Paylaşımı \"Bağlantıya sahip olan herkes: Görüntüleyen\" yapın.";
                } catch (Exception e) {
                    durum = "İnternete ulaşılamıyor. Son alınan bilgiler gösteriliyor.";
                } finally {
                    calisiyor = false;
                    haber();
                }
            }
        }).start();
    }

    private static String oku(String u, String beklenen) throws Exception {
        HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
        try {
            c.setConnectTimeout(15000);
            c.setReadTimeout(20000);
            c.setUseCaches(false);
            int kod = c.getResponseCode();
            String tur = c.getContentType();
            if (kod == 401 || kod == 403 || kod == 404 || (kod == 200 && (tur == null || !tur.contains(beklenen)))) throw new SecurityException();
            if (kod != 200) throw new java.io.IOException("HTTP " + kod);
            InputStream g = c.getInputStream();
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            byte[] t = new byte[8192];
            int n;
            while ((n = g.read(t)) > 0) {
                b.write(t, 0, n);
                if (b.size() > 2000000) throw new java.io.IOException("çok büyük");
            }
            return b.toString("UTF-8");
        } finally {
            c.disconnect();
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
        @JavascriptInterface public String durum() { return durum; }
    }
}
