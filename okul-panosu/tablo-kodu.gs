// En az 8 karakterlik bir şifre yazın. Banka ya da e-posta şifrenizi kullanmayın.
var SIFRE = "";

function doGet(e) {
  var gelen = String((e && e.parameter && e.parameter.sifre) || "");
  var sonuc = {};
  if (SIFRE.length < 8 || gelen !== SIFRE) {
    sonuc.hata = "sifre";
  } else {
    var tablo = SpreadsheetApp.getActiveSpreadsheet();
    ["Ayarlar", "Zil", "Nöbet", "Duyurular", "Fotoğraflar"].forEach(function (ad) {
      var sayfa = tablo.getSheetByName(ad);
      if (sayfa) sonuc[ad] = sayfa.getDataRange().getDisplayValues();
    });
  }
  return ContentService.createTextOutput(JSON.stringify(sonuc)).setMimeType(ContentService.MimeType.JSON);
}
