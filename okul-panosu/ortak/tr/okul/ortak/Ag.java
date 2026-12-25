package tr.okul.ortak;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/** Apps Script web uygulamasıyla konuşur. */
public final class Ag {
    private static final Pattern ADRES = Pattern.compile("https://script\\.google\\.com/macros/(?:a/[\\w.-]+/)?s/[A-Za-z0-9_-]{20,}/exec");

    private Ag() {}

    /** Yapıştırılan yazının içindeki geçerli adresi bulur; yoksa boş döner. */
    public static String adres(String yazi) {
        Matcher m = ADRES.matcher(yazi == null ? "" : yazi);
        return m.find() ? m.group() : "";
    }

    /** govde boşsa GET, doluysa POST. Erişim sorununda SecurityException, ağ sorununda IOException atar. */
    public static String iste(String adres, byte[] govde) throws IOException {
        String u = adres;
        for (int i = 0; i < 6; i++) {
            if (!u.startsWith("https://")) throw new IOException("adres");
            HttpURLConnection c = (HttpURLConnection) new URL(u).openConnection();
            try {
                c.setInstanceFollowRedirects(false);
                c.setConnectTimeout(15000);
                c.setReadTimeout(60000);
                c.setUseCaches(false);
                if (govde != null) {
                    c.setDoOutput(true);
                    c.setRequestMethod("POST");
                    c.setRequestProperty("Content-Type", "text/plain;charset=utf-8");
                    c.setFixedLengthStreamingMode(govde.length);
                    c.getOutputStream().write(govde);
                }
                int kod = c.getResponseCode();
                if (kod == 301 || kod == 302 || kod == 303 || kod == 307) {
                    String yeni = c.getHeaderField("Location");
                    if (yeni == null) throw new IOException("yönlendirme");
                    u = new URL(new URL(u), yeni).toString();
                    govde = null; // Google yanıtı ikinci adresten GET ile verir
                    continue;
                }
                String tur = c.getContentType();
                if (kod == 401 || kod == 403 || kod == 404 || (kod == 200 && (tur == null || !tur.contains("json")))) throw new SecurityException();
                if (kod != 200) throw new IOException("HTTP " + kod);
                InputStream g = c.getInputStream();
                ByteArrayOutputStream b = new ByteArrayOutputStream();
                byte[] t = new byte[16384];
                int n;
                while ((n = g.read(t)) > 0) {
                    b.write(t, 0, n);
                    if (b.size() > 20000000) throw new IOException("çok büyük");
                }
                return b.toString("UTF-8");
            } finally {
                c.disconnect();
            }
        }
        throw new IOException("yönlendirme");
    }
}
