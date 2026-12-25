(function(){
"use strict";
var GUN=["Pazartesi","Salı","Çarşamba","Perşembe","Cuma"];
/* a: alan adı, t: tür (yazi, uzun, gun, tarih, saat) */
var S={
 "Duyurular":{ad:"Duyurular",bir:"Duyuru",alan:[{a:"Duyuru",t:"uzun",z:1},{a:"İlk gün",t:"tarih"},{a:"Son gün",t:"tarih"}],baslik:function(r){return r[0];},alt:function(r){return aralik(r[1],r[2]);}},
 "Nöbet":{ad:"Nöbet",bir:"Nöbet",alan:[{a:"Gün",t:"gun",z:1},{a:"Nöbet yeri",t:"yazi",z:1},{a:"Öğretmen",t:"yazi",z:1}],baslik:function(r){return r[2]||"Öğretmen yazılmadı";},alt:function(r){return r[1];}},
 "Fotoğraflar":{ad:"Fotoğraflar",bir:"Fotoğraf",alan:[null,{a:"Açıklama",t:"yazi"},{a:"İlk gün",t:"tarih"},{a:"Son gün",t:"tarih"}],baslik:function(r){return r[1]||"Açıklamasız fotoğraf";},alt:function(r){return aralik(r[2],r[3]);}},
 "Zil":{ad:"Zil saatleri",bir:"Zil",alan:[{a:"Ad",t:"yazi",z:1},{a:"Başlangıç",t:"saat",z:1},{a:"Bitiş",t:"saat",z:1}],baslik:function(r){return r[0];},alt:function(r){return r[1]+"–"+r[2];}},
 "Ayarlar":{ad:"Okul",bir:"Okul adı",alan:[null,{a:"Okul adı",t:"yazi",z:1}],baslik:function(r){return r[1];},alt:function(r){return r[0];}}};
var HATA={sifre:"Şifre yanlış.",ag:"İnternete ulaşılamadı. Bağlantıyı kontrol edip yeniden deneyin.",erisim:"Panoya ulaşılamadı. Pano adresini ve dağıtım ayarını kontrol edin.",
 degismis:"Bu kaydı az önce başka biri değiştirmiş. Liste yenilendi.",mesgul:"Şu an başka biri kaydediyor. Biraz sonra yeniden deneyin.",istek:"İşlem yapılamadı."};
var K=window.Duzen,V={},sifre="",acik="Duyurular",no=0,bekle={},foto="",mesgul=false,zaman;
var ORNEK={"Duyurular":[["Duyuru","İlk gün","Son gün"],["Kütüphaneden aldığın kitapları cuma gününe kadar geri getir.","","31.12.2026"],["Kayıp eşya dolabı giriş katta.","",""]],
 "Nöbet":[["Gün","Nöbet yeri","Öğretmen"],["Pazartesi","Bahçe","Ayşe Yılmaz"],["Pazartesi","Giriş kat","Mehmet Demir"],["Salı","Bahçe","Zeynep Kaya"]],
 "Fotoğraflar":[["Bağlantı","Açıklama","İlk gün","Son gün"]],
 "Zil":[["Ad","Başlangıç","Bitiş"],["Hazırlık","09:00","09:10"],["1. ders","09:10","09:50"],["2. ders","10:05","10:45"],["3. ders","11:05","11:45"],["4. ders","12:00","12:40"],["5. ders","13:10","13:50"],["6. ders","14:05","14:45"]],
 "Ayarlar":[["Ayar","Değer"],["Okul adı","Okulumuz"]]};
function $(i){return document.getElementById(i);}
function el(t,s,c){var e=document.createElement(t);if(s!=null)e.textContent=s;if(c)e.className=c;return e;}
function aralik(a,b){return a&&b?a+" – "+b:b?"Son gün: "+b:a?"İlk gün: "+a:"Süresiz";}
function mesaj(s,h){var m=$("mesaj");m.textContent=s;m.className=h?"hata":"";m.hidden=false;clearTimeout(zaman);zaman=setTimeout(function(){m.hidden=true;},h?6000:2500);}
function isoya(s){var m=/^(\d{1,2})[.\/](\d{1,2})[.\/](\d{4})/.exec(s||"");return m?m[3]+"-"+("0"+m[2]).slice(-2)+"-"+("0"+m[1]).slice(-2):/^\d{4}-\d\d-\d\d/.test(s||"")?s.slice(0,10):"";}
function saatli(s){var m=/^(\d{1,2})[:.](\d\d)/.exec(s||"");return m?("0"+m[1]).slice(-2)+":"+m[2]:"";}

/* ---- Sunucu ---- */
window.yanit=function(n,t){var f=bekle[n];delete bekle[n];var o;try{o=JSON.parse(t);}catch(e){o={hata:"erisim"};}if(f)f(o);};
function gonder(i,f){i.sifre=sifre;if(!K)return setTimeout(function(){f(deneme(i));},150);bekle[++no]=f;K.gonder(no,JSON.stringify(i));}
function deneme(i){var l=ORNEK[i.sekme],k;if(i.islem==="ekle"){if(i.veri)i.yeni[0]="önizleme "+Date.now();l.push(i.yeni);}
 else if(l){for(k=1;k<l.length;k++)if(l[k].join("|")===i.eski.join("|")){if(i.islem==="sil")l.splice(k,1);else l[k]=i.yeni;break;}}
 return JSON.parse(JSON.stringify(ORNEK));}
function kaydet(i,s){
 if(mesgul)return;mesgul=true;dugmeler(true);mesaj("Kaydediliyor…");
 gonder(i,function(o){mesgul=false;dugmeler(false);
  if(o.hata==="degismis"){gonder({islem:"oku"},function(y){if(!y.hata)V=y;ciz();mesaj(HATA.degismis,true);});return;}
  if(o.hata){mesaj(HATA[o.hata]||HATA.istek,true);if(o.hata==="sifre")girisAc();return;}
  V=o;ciz();mesaj(s);});}
function dugmeler(d){var b=$("form").querySelectorAll("button"),i;for(i=0;i<b.length;i++)b[i].disabled=d;}

/* ---- Giriş ---- */
function girisAc(){sifre="";if(K)K.sifreYaz("");$("uyg").hidden=true;$("giris").hidden=false;$("gSifre").value="";
 var a=K?K.adres():"x";$("adresKutu").hidden=!!a;$("gDegis").hidden=!a||!K;}
function gir(s,hatirla){sifre=s;$("gGir").disabled=true;$("girisHata").textContent="Kontrol ediliyor…";
 gonder({islem:"oku"},function(o){$("gGir").disabled=false;$("girisHata").textContent=o.hata?HATA[o.hata]||HATA.istek:"";
  if(o.hata){if(o.hata==="sifre"&&K)K.sifreYaz("");$("giris").hidden=false;return;}
  if(K)K.sifreYaz(hatirla?s:"");V=o;$("gSifre").value="";$("giris").hidden=true;$("uyg").hidden=false;ciz();});}
$("gForm").onsubmit=function(e){e.preventDefault();
 if(K&&!$("adresKutu").hidden){if(!K.adresYaz($("gAdres").value)){$("girisHata").textContent="Pano adresi geçersiz. Adres /exec ile bitmeli.";return;}}
 var s=$("gSifre").value.trim();if(!s){$("girisHata").textContent="Şifreyi yazın.";return;}
 gir(s,$("gHatirla").checked);};
$("gDegis").onclick=function(){$("adresKutu").hidden=false;$("gAdres").value=K.adres();this.hidden=true;};
$("cikis").onclick=girisAc;
$("yeniKur").onclick=function(){K.guncelle(sifre);};
window.guncelMesaj=function(m){$("yeniMetin").textContent=m;};

/* ---- Liste ---- */
Object.keys(S).forEach(function(k){var b=el("button",S[k].ad);b.onclick=function(){if(mesgul)return;acik=k;ciz();};b.setAttribute("data-k",k);$("nav").appendChild(b);});
function satirlar(k){var n=S[k].alan.length;return(V[k]||[]).slice(1).map(function(r){r=r.slice(0,n).map(function(x){return String(x).trim();});while(r.length<n)r.push("");return r;}).filter(function(r){return r.join("")!=="";});}
function ciz(){
 var s=S[acik],l=$("liste"),r=satirlar(acik),b=$("nav").children,i,u,e;
 for(i=0;i<b.length;i++)b[i].setAttribute("aria-pressed",b[i].getAttribute("data-k")===acik);
 $("yeni").hidden=!(K&&K.surum&&V.surum&&V.surum.duzenle>K.surum());
 $("form").hidden=true;l.hidden=false;l.innerHTML="";
 u=el("div",null,"ust");u.appendChild(el("h2",s.ad));
 if(acik!=="Ayarlar"){e=el("button","Ekle","ana");e.onclick=function(){formAc(null);};u.appendChild(e);}
 l.appendChild(u);
 if(acik==="Ayarlar")r=r.filter(function(x){return x[0].toLocaleLowerCase("tr")==="okul adı";});
 if(acik==="Fotoğraflar")l.appendChild(el("p","Öğrenci görünen fotoğraflar için önce veli izni alın."));
 if(!r.length)l.appendChild(el("p","Henüz kayıt yok. Ekle düğmesine basın."));
 if(acik==="Nöbet")GUN.forEach(function(g){var q=r.filter(function(x){return x[0].toLocaleLowerCase("tr")===g.toLocaleLowerCase("tr");});if(q.length){l.appendChild(el("h3",g));q.forEach(oge);}});
 else r.forEach(oge);
 function oge(x){var d=el("div",null,"oge"),y=el("div"),z=el("button","Düzenle");y.appendChild(el("b",s.baslik(x)));y.appendChild(el("span",s.alt(x)));z.onclick=function(){formAc(x);};d.appendChild(y);d.appendChild(z);l.appendChild(d);}
 window.scrollTo(0,0);}

/* ---- Form ---- */
function formAc(eski){
 var s=S[acik],f=$("form"),g=[],d,b;foto="";f.innerHTML="";$("liste").hidden=true;f.hidden=false;
 b=el("h2",s.bir+(eski?" düzenle":" ekle"));b.style.margin="4px 0 18px";f.appendChild(b);
 if(acik==="Fotoğraflar"&&!eski){var L=el("label","Fotoğraf"),F=el("input"),O=el("img");F.type="file";F.accept="image/*";F.id="foto";O.id="onizle";O.alt="Seçilen fotoğraf";O.hidden=true;
  F.onchange=function(){if(F.files[0])kucult(F.files[0],function(u){foto=u?u.split(",")[1]:"";O.hidden=!u;if(u)O.src=u;else mesaj("Bu fotoğraf açılamadı. Başka bir fotoğraf seçin.",true);});};
  L.appendChild(F);f.appendChild(L);f.appendChild(O);}
 s.alan.forEach(function(a,i){if(!a)return;var l=el("label",a.a+" "),e,v=eski?eski[i]:"";
  if(a.t==="tarih")l.appendChild(el("small","(isteğe bağlı)"));
  if(a.t==="uzun")e=el("textarea");else if(a.t==="gun"){e=el("select");GUN.forEach(function(x){e.appendChild(el("option",x));});}else e=el("input");
  if(a.t==="tarih"){e.type="date";v=isoya(v);}if(a.t==="saat"){e.type="time";v=saatli(v);}
  if(a.t==="uzun")e.maxLength=300;else if(a.t==="yazi")e.maxLength=80;
  if(v||a.t!=="gun")e.value=v;e.id="alan"+i;l.appendChild(e);f.appendChild(l);g[i]=e;});
 d=el("div",null,"dugme");b=el("button","Kaydet","ana");d.appendChild(b);
 b=el("button","Vazgeç");b.type="button";b.onclick=function(){ciz();};d.appendChild(b);
 if(eski&&acik!=="Ayarlar"){b=el("button","Sil","sil");b.type="button";b.onclick=function(){if(this.className==="sil"){this.className="sil emin";this.textContent="Evet, sil";return;}kaydet({islem:"sil",sekme:acik,eski:eski},"Silindi.");};d.appendChild(b);}
 f.appendChild(d);
 f.onsubmit=function(e){e.preventDefault();
  var y=s.alan.map(function(a,i){if(!a)return eski?eski[i]:"";var v=g[i].value.trim();return a.t==="tarih"&&v?v.split("-").reverse().join("."):v;}),i;
  for(i=0;i<y.length;i++)if(s.alan[i]&&s.alan[i].z&&!y[i])return mesaj(s.alan[i].a+" boş bırakılamaz.",true);
  if(acik==="Zil"&&y[2]<=y[1])return mesaj("Bitiş saati başlangıçtan sonra olmalı.",true);
  var p=acik==="Duyurular"?1:acik==="Fotoğraflar"?2:0;
  if(p&&y[p]&&y[p+1]&&isoya(y[p+1])<isoya(y[p]))return mesaj("Son gün, ilk günden önce olamaz.",true);
  if(acik==="Fotoğraflar"&&!eski&&!foto)return mesaj("Önce bir fotoğraf seçin.",true);
  var o={islem:eski?"degistir":"ekle",sekme:acik,yeni:y};if(eski)o.eski=eski;if(foto)o.veri=foto;
  kaydet(o,"Kaydedildi. Pano 5 dakika içinde güncellenir.");};
 window.scrollTo(0,0);}
/* Fotoğraf televizyona yetecek boyuta iner; konum gibi gizli bilgiler de böylece silinir. */
function kucult(d,f){var u=URL.createObjectURL(d),i=new Image();
 i.onload=function(){var o=Math.min(1,1600/Math.max(i.naturalWidth,i.naturalHeight)),c=document.createElement("canvas");c.width=Math.round(i.naturalWidth*o);c.height=Math.round(i.naturalHeight*o);
  c.getContext("2d").drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);f(c.toDataURL("image/jpeg",.82));};
 i.onerror=function(){URL.revokeObjectURL(u);f("");};i.src=u;}
/* Telefonun geri tuşu: açık formu kapatır. */
window.geri=function(){if($("uyg").hidden||$("form").hidden)return false;if(!mesgul)ciz();return true;};

if(!K){$("demo").hidden=false;V=deneme({});$("uyg").hidden=false;ciz();}
else if(K.adres()&&K.sifre()){$("gHatirla").checked=true;girisSessiz();}
else girisAc();
function girisSessiz(){var s=K.sifre();$("adresKutu").hidden=true;gir(s,true);$("giris").hidden=false;}
})();
