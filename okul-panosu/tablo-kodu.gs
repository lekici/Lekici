// En az 8 karakterlik bir şifre yazın. Banka ya da e-posta şifrenizi kullanmayın.
var SIFRE = "";

var KLASOR = "Okul Panosu Fotoğrafları";
var GUNCELLEME = "Okul Panosu Güncelleme"; // yeni APK'lar bu Drive klasörüne konur
var APK = { pano: "okul-panosu", duzenle: "pano-duzenle" };
var SEKMELER = {
  "Duyurular": ["Duyuru", "İlk gün", "Son gün", "Başlama saati", "Bitiş saati"],
  "Nöbet": ["Gün", "Nöbet yeri", "Öğretmen"],
  "Fotoğraflar": ["Bağlantı", "Açıklama", "İlk gün", "Son gün", "Başlama saati", "Bitiş saati"],
  "Doğum günleri": ["Ad", "Sınıf", "Tarih"],
  "Zil": ["Ad", "Başlangıç", "Bitiş"],
  "Akış": ["Sayfa", "Göster", "Süre", "Ne zaman"],
  "Ayarlar": ["Ayar", "Değer"]
};
var ILK_ZIL = [["Hazırlık", "09:00", "09:10"], ["1. ders", "09:10", "09:50"], ["2. ders", "10:05", "10:45"],
  ["3. ders", "11:05", "11:45"], ["4. ders", "12:00", "12:40"], ["5. ders", "13:10", "13:50"], ["6. ders", "14:05", "14:45"]];

// Televizyon buradan okur.
function doGet(e) {
  var p = (e && e.parameter) || {};
  if (!sifreDogru(p.sifre)) return yanit({ hata: "sifre" });
  if (p.foto) {
    var dosya = panoFotosu(String(p.foto));
    return yanit(dosya ? { veri: Utilities.base64Encode(dosya.getBlob().getBytes()) } : { hata: "yok" });
  }
  if (p.apk) {
    var a = enYeni(String(p.apk));
    return yanit(a ? { veri: Utilities.base64Encode(a.dosya.getBlob().getBytes()) } : { hata: "yok" });
  }
  return yanit(hepsi());
}

// Düzenleme uygulaması buraya yazar.
function doPost(e) {
  var i;
  try { i = JSON.parse(e.postData.contents); } catch (x) { return yanit({ hata: "istek" }); }
  if (!i || !sifreDogru(i.sifre)) return yanit({ hata: "sifre" });
  var kilit = LockService.getScriptLock();
  if (!kilit.tryLock(20000)) return yanit({ hata: "mesgul" });
  try {
    var hata = uygula(i);
    SpreadsheetApp.flush();
    return yanit(hata ? { hata: hata } : hepsi());
  } finally {
    kilit.releaseLock();
  }
}

function uygula(i) {
  if (i.islem === "oku") return "";
  if (i.islem === "akis") return akisYaz(i);
  if (!SEKMELER.hasOwnProperty(i.sekme)) return "istek";
  var s = sayfa(i.sekme), n = SEKMELER[i.sekme].length, foto = i.sekme === "Fotoğraflar";
  if (i.islem === "topluEkle") {
    if (i.sekme !== "Doğum günleri" || !Array.isArray(i.yeniler) || i.yeniler.length > 2000) return "istek";
    if (i.yerine && s.getLastRow() > 1) s.getRange(2, 1, s.getLastRow() - 1, n).clearContent();
    var var_ = {};
    s.getDataRange().getDisplayValues().forEach(function (r) { var_[satir(r, n).join("\u0001")] = true; });
    var liste = i.yeniler.map(function (r) { return satir(r, n); }).filter(function (r) {
      var a = r.join("\u0001");
      if (!r[0] || var_[a]) return false; // aynı kayıt ikinci kez eklenmez
      return (var_[a] = true);
    });
    if (liste.length) yaz(s, s.getLastRow() + 1, liste);
    return "";
  }
  if (i.islem === "ekle") {
    var yeni = satir(i.yeni, n);
    if (foto) {
      if (typeof i.veri !== "string" || !i.veri || i.veri.length > 8000000) return "istek";
      var blob = Utilities.newBlob(Utilities.base64Decode(i.veri), "image/jpeg", "pano-" + new Date().getTime() + ".jpg");
      yeni[0] = "https://drive.google.com/file/d/" + klasor().createFile(blob).getId() + "/view";
    }
    yaz(s, s.getLastRow() + 1, [yeni]);
    return "";
  }
  // Satır eski içeriğiyle aranır: iki öğretmen aynı anda çalışırsa yanlış satır değişmez.
  var no = bul(s, satir(i.eski, n), n);
  if (!no) return "degismis";
  if (i.islem === "sil") {
    if (foto) {
      var m = /\/d\/([\w-]+)/.exec(i.eski[0]), d = m && panoFotosu(m[1]);
      if (d) d.setTrashed(true);
    }
    s.deleteRow(no);
    return "";
  }
  if (i.islem === "degistir") {
    var y = satir(i.yeni, n);
    if (foto) y[0] = satir(i.eski, n)[0];
    yaz(s, no, [y]);
    return "";
  }
  return "istek";
}

// Sayfa sırasını ve ekran ayarlarını birlikte yazar.
function akisYaz(i) {
  if (!Array.isArray(i.akis) || !i.akis.length || i.akis.length > 20 || !i.ayarlar) return "istek";
  var s = sayfa("Akış"), a = sayfa("Ayarlar");
  if (s.getLastRow() > 1) s.getRange(2, 1, s.getLastRow() - 1, 4).clearContent();
  yaz(s, 2, i.akis.map(function (r) { return satir(r, 4); }));
  ["Geçiş", "Ekran açılış", "Ekran kapanış", "Hafta sonu"].forEach(function (ad) {
    if (i.ayarlar[ad] == null) return;
    var v = a.getDataRange().getDisplayValues(), no = v.length + 1;
    for (var k = 1; k < v.length; k++) if (v[k][0].trim() === ad) no = k + 1;
    yaz(a, no, [satir([ad, i.ayarlar[ad]], 2)]);
  });
  return "";
}

function sifreDogru(gelen) {
  if (SIFRE.length >= 8 && String(gelen || "") === SIFRE) return true;
  Utilities.sleep(1000); // art arda şifre denemeyi yavaşlatır
  return false;
}

function hepsi() {
  var o = {};
  Object.keys(SEKMELER).forEach(function (ad) { o[ad] = sayfa(ad).getDataRange().getDisplayValues(); });
  o.surum = {};
  Object.keys(APK).forEach(function (u) {
    try { var a = enYeni(u); o.surum[u] = a ? a.no : 0; } catch (x) { o.surum[u] = 0; }
  });
  return o;
}

// Eksik sekmeyi başlıklarıyla birlikte oluşturur.
function sayfa(ad) {
  var t = SpreadsheetApp.getActiveSpreadsheet(), s = t.getSheetByName(ad);
  if (!s) {
    s = t.insertSheet(ad);
    yaz(s, 1, [SEKMELER[ad]]);
    s.setFrozenRows(1);
    if (ad === "Zil") yaz(s, 2, ILK_ZIL);
    // Tabloya elle yapıştırılan tarihler de yazı olarak kalsın.
    if (ad === "Doğum günleri") s.getRange(1, 1, s.getMaxRows(), 3).setNumberFormat("@");
    if (ad === "Ayarlar") yaz(s, 2, [["Okul adı", "Okulumuz"]]);
  } else if (s.getLastColumn() < SEKMELER[ad].length) {
    yaz(s, 1, [SEKMELER[ad]]); // eski tabloya yeni sütun başlıklarını ekler
  }
  return s;
}

function satir(a, n) {
  var r = [];
  for (var k = 0; k < n; k++) r.push(String(a && a[k] != null ? a[k] : "").trim().slice(0, 1000));
  return r;
}

function yaz(s, no, satirlar) {
  var son = no + satirlar.length - 1, en = s.getMaxRows();
  if (son > en) s.insertRowsAfter(en, son - en);
  // Baştaki boşluk, "=" ile başlayan yazının formül sayılmasını önler.
  s.getRange(no, 1, satirlar.length, satirlar[0].length).setNumberFormat("@").setValues(satirlar.map(function (r) {
    return r.map(function (x) { return /^[=+]/.test(x) ? " " + x : x; });
  }));
}

function bul(s, eski, n) {
  var v = s.getDataRange().getDisplayValues();
  for (var k = 1; k < v.length; k++) if (satir(v[k], n).join("\u0001") === eski.join("\u0001")) return k + 1;
  return 0;
}

function klasor(ad) {
  ad = ad || KLASOR;
  var k = DriveApp.getFoldersByName(ad);
  return k.hasNext() ? k.next() : DriveApp.createFolder(ad);
}

// Güncelleme klasöründeki en büyük numaralı dosyayı bulur: okul-panosu-5.apk, pano-duzenle-5.apk
function enYeni(uygulama) {
  if (!APK.hasOwnProperty(uygulama)) return null;
  var kalip = new RegExp("^" + APK[uygulama] + "-(\\d+)(?: ?\\(\\d+\\))?\\.apk$"), f = klasor(GUNCELLEME).getFiles(), en = null;
  while (f.hasNext()) {
    var d = f.next(), m = kalip.exec(d.getName());
    if (m && (!en || +m[1] > en.no)) en = { no: +m[1], dosya: d };
  }
  return en;
}

// Yalnızca pano klasöründeki dosyaları verir; Drive'daki başka dosyalara ulaşılamaz.
function panoFotosu(id) {
  try {
    var d = DriveApp.getFileById(id), u = d.getParents(), k = klasor().getId();
    while (u.hasNext()) if (u.next().getId() === k) return d;
  } catch (x) {}
  return null;
}

function yanit(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
