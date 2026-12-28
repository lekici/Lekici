package tr.okul.duzenle;

import android.app.Activity;
import android.content.Intent;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.net.URLEncoder;
import org.json.JSONObject;
import tr.okul.ortak.Ag;
import tr.okul.ortak.Guncelle;

/** Öğretmenlerin panoyu şifreyle düzenlediği telefon uygulaması. */
public class MainActivity extends Activity {
    private WebView web;
    private SharedPreferences kayit;
    private ValueCallback<Uri[]> secim;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().setStatusBarColor(0xFF0B4A4F);
        kayit = getSharedPreferences("duzenle", MODE_PRIVATE);
        web = new WebView(this);
        web.getSettings().setJavaScriptEnabled(true);
        web.setWebViewClient(new WebViewClient() {
            @SuppressWarnings("deprecation")
            @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return true; }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> c, FileChooserParams p) {
                if (secim != null) secim.onReceiveValue(null);
                secim = c;
                try {
                    startActivityForResult(new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType("image/*")
                        .putExtra(Intent.EXTRA_ALLOW_MULTIPLE, p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE), 1);
                } catch (Exception e) {
                    secim = null;
                    return false;
                }
                return true;
            }
        });
        web.addJavascriptInterface(new Kopru(), "Duzen");
        setContentView(web);
        web.loadUrl("file:///android_asset/index.html");
    }

    @Override protected void onActivityResult(int istek, int sonuc, Intent veri) {
        if (istek == 1 && secim != null) {
            Uri[] u = null;
            if (sonuc == RESULT_OK && veri != null) {
                if (veri.getClipData() != null) {
                    u = new Uri[veri.getClipData().getItemCount()];
                    for (int i = 0; i < u.length; i++) u[i] = veri.getClipData().getItemAt(i).getUri();
                } else if (veri.getData() != null) u = new Uri[]{veri.getData()};
            }
            secim.onReceiveValue(u);
            secim = null;
        }
    }

    @Override public void onBackPressed() {
        web.evaluateJavascript("!!(window.geri&&geri())", new ValueCallback<String>() {
            @Override public void onReceiveValue(String s) { if (!"true".equals(s)) finish(); }
        });
    }

    @Override protected void onDestroy() {
        web.destroy();
        super.onDestroy();
    }

    private class Kopru {
        @JavascriptInterface public String adres() { return kayit.getString("adres", Ag.adres(getString(R.string.tablo))); }
        @JavascriptInterface public String sifre() { return kayit.getString("sifre", ""); }
        /** Adres geçersizse kaydetmez, false döner. */
        @JavascriptInterface public boolean adresYaz(String s) {
            String a = Ag.adres(s);
            if (a.isEmpty()) return false;
            kayit.edit().putString("adres", a).apply();
            return true;
        }
        @JavascriptInterface public void sifreYaz(String s) { kayit.edit().putString("sifre", s).apply(); }
        @JavascriptInterface public int surum() { return Guncelle.surum(MainActivity.this); }
        @JavascriptInterface public void guncelle(final String sifre) {
            runOnUiThread(new Runnable() {
                @Override public void run() {
                    try {
                        Guncelle.baslat(MainActivity.this, adres() + "?apk=duzenle&sifre=" + URLEncoder.encode(sifre, "UTF-8"), new Guncelle.Bildir() {
                            @Override public void yaz(String m) {
                                if (!isDestroyed()) web.evaluateJavascript("guncelMesaj(" + JSONObject.quote(m) + ")", null);
                            }
                        });
                    } catch (java.io.UnsupportedEncodingException e) { throw new RuntimeException(e); }
                }
            });
        }
        @JavascriptInterface public void gonder(final int no, final String govde) {
            final String a = adres();
            new Thread(new Runnable() {
                @Override public void run() {
                    String y;
                    try {
                        y = Ag.iste(a, govde.getBytes("UTF-8"));
                    } catch (SecurityException e) {
                        y = "{\"hata\":\"erisim\"}";
                    } catch (Exception e) {
                        y = "{\"hata\":\"ag\"}";
                    }
                    final String js = "yanit(" + no + "," + JSONObject.quote(y).replace("\u2028", "\\u2028").replace("\u2029", "\\u2029") + ")";
                    runOnUiThread(new Runnable() {
                        @Override public void run() { if (!isDestroyed()) web.evaluateJavascript(js, null); }
                    });
                }
            }).start();
        }
    }
}
