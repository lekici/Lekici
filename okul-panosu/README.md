# Okul Panosu

Okuldaki Android televizyon için dijital pano: saat, zile kalan süre, nöbetçi öğretmenler, duyurular ve fotoğraflar.

- `assets/`: pano ekranı. Tarayıcıda `index.html` açılarak denenebilir.
- `src/`: Android uygulaması. Google E-Tablo'yu 5 dakikada bir okur, son bilgileri cihazda saklar.
- `okul-panosu-tablosu.xlsx`: öğretmenlerin dolduracağı tablonun şablonu.
- `derle.sh`: APK'yı `build/` içine üretir.

## Kurulum
1. Şablonu Google Drive'a yükleyip E-Tablolar ile açın, **Dosya > Google E-Tablolar olarak kaydet** deyin.
2. **Paylaş** bölümünden öğretmenleri *Düzenleyen* yapın, genel erişimi *Bağlantıya sahip olan herkes: Görüntüleyen* yapın.
3. APK'yı USB bellekle televizyona kurun.
4. Kumandada **Tamam** tuşuna basıp tablonun bağlantısını girin.

Tablo bağlantısı ve imza dosyası bu depoya konmamalıdır; depo herkese açıktır.
