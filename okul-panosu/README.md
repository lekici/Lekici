# Okul Panosu

İki Android uygulaması:

- **Okul Panosu** (`okul-panosu.apk`): televizyonda açık durur. Saat, zile kalan süre, nöbetçiler, doğum günleri, duyurular, fotoğraflar kayan sayfalar hâlinde.
- **Pano Düzenle** (`pano-duzenle.apk`): öğretmenler telefondan şifreyle panoyu düzenler. Sayfa sırası, süresi ve ekran saatleri **Akış** bölümündedir.

Bilgiler okulun Google E-Tablosu'nda durur; iki uygulama ona `tablo-kodu.gs` üzerinden, şifreyle ulaşır.

## Kurulum
1. Boş bir Google E-Tablo açın. Kimseyle paylaşmanız gerekmez.
2. **Uzantılar > Apps Script**'e `tablo-kodu.gs` içeriğini yapıştırın, `SIFRE` satırını doldurun, kaydedin.
3. **Dağıt > Yeni dağıtım > Web uygulaması**: *Yürüten: Ben*, *Erişimi olanlar: Herkes*. `/exec` ile biten adresi alın.
4. APK'ları kurun, adresi ve şifreyi girin (panoda kumandanın **Tamam** tuşuyla ya da ekrana 2 saniye basarak).

## Güncelleme
1. İki `AndroidManifest.xml` içinde `versionCode` ve `versionName` değerini bir artırın, aynı imza dosyasıyla derleyin.
2. APK'ları `okul-panosu-N.apk` ve `pano-duzenle-N.apk` adıyla (N = `versionCode`) Drive'daki **Okul Panosu Güncelleme** klasörüne koyun.
3. Uygulamalar yeni sürümü bulur; kurulum cihazda onaylanır.

`./derle.sh` iki APK'yı `build/` içine üretir; `ADRES=... ./derle.sh` adresi içlerine gömer.
Adres, şifre ve imza dosyası bu depoya konmamalıdır; depo herkese açıktır.
