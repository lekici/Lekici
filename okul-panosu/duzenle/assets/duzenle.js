(function(){
"use strict";
var GUN=["Pazartesi","Salı","Çarşamba","Perşembe","Cuma"];
/* a: alan adı, t: tür (yazi, uzun, gun, tarih, saat) */
var S={
 "Duyurular":{ad:"Duyurular",bir:"Duyuru",alan:[{a:"Duyuru",t:"uzun",z:1},{a:"İlk gün",t:"tarih"},{a:"Son gün",t:"tarih"},{a:"Başlama saati",t:"saat"},{a:"Bitiş saati",t:"saat"}],baslik:function(r){return r[0];},alt:function(r){return aralik(r[1],r[2])+saatAr(r[3],r[4]);}},
 "Nöbet":{ad:"Nöbet",bir:"Nöbet",alan:[{a:"Gün",t:"gun",z:1},{a:"Nöbet yeri",t:"yazi",z:1},{a:"Öğretmen",t:"yazi",z:1}],baslik:function(r){return r[2]||"Öğretmen yazılmadı";},alt:function(r){return r[1];}},
 "Fotoğraflar":{ad:"Fotoğraflar",bir:"Fotoğraf",alan:[null,{a:"Açıklama",t:"yazi"},{a:"İlk gün",t:"tarih"},{a:"Son gün",t:"tarih"},{a:"Başlama saati",t:"saat"},{a:"Bitiş saati",t:"saat"}],baslik:function(r){return r[1]||"Açıklamasız fotoğraf";},alt:function(r){return aralik(r[2],r[3])+saatAr(r[4],r[5]);}},
 "Doğum günleri":{ad:"Doğum günleri",bir:"Doğum günü",alan:[{a:"Ad",t:"yazi",z:1},{a:"Sınıf",t:"yazi"},{a:"Tarih",t:"gunay",z:1}],baslik:function(r){return r[0];},alt:function(r){return(r[1]?r[1]+" · ":"")+gunAy(r[2]);}},
 "Zil":{ad:"Zil saatleri",bir:"Zil",alan:[{a:"Ad",t:"yazi",z:1},{a:"Başlangıç",t:"saat",z:1},{a:"Bitiş",t:"saat",z:1}],baslik:function(r){return r[0];},alt:function(r){return r[1]+"–"+r[2];}},
 "Akış":{ad:"Akış",alan:[]},
 "Ayarlar":{ad:"Okul",bir:"Okul adı",alan:[null,{a:"Okul adı",t:"yazi",z:1}],baslik:function(r){return r[1];},alt:function(r){return r[0];}}};
var HATA={sifre:"Şifre yanlış.",ag:"İnternete ulaşılamadı. Bağlantıyı kontrol edip yeniden deneyin.",erisim:"Panoya ulaşılamadı. Pano adresini ve dağıtım ayarını kontrol edin.",
 degismis:"Bu kaydı az önce başka biri değiştirmiş. Liste yenilendi.",mesgul:"Şu an başka biri kaydediyor. Biraz sonra yeniden deneyin.",istek:"İşlem yapılamadı."};
var K=window.Duzen,V={},sifre="",acik="Duyurular",no=0,bekle={},foto=[],mesgul=false,zaman;
var ORNEK={"Duyurular":[["Duyuru","İlk gün","Son gün"],["Kütüphaneden aldığın kitapları cuma gününe kadar geri getir.","","31.12.2026"],["Kayıp eşya dolabı giriş katta.","",""]],
 "Nöbet":[["Gün","Nöbet yeri","Öğretmen"],["Pazartesi","Bahçe","Ayşe Yılmaz"],["Pazartesi","Giriş kat","Mehmet Demir"],["Salı","Bahçe","Zeynep Kaya"]],
 "Fotoğraflar":[["Bağlantı","Açıklama","İlk gün","Son gün"]],
 "Doğum günleri":[["Ad","Sınıf","Tarih"],["Elif Arslan","2-B","05.03"],["Kerem Yıldız","4-A","17.09"]],
 "Zil":[["Ad","Başlangıç","Bitiş"],["Hazırlık","09:00","09:10"],["1. ders","09:10","09:50"],["2. ders","10:05","10:45"],["3. ders","11:05","11:45"],["4. ders","12:00","12:40"],["5. ders","13:10","13:50"],["6. ders","14:05","14:45"]],
 "Ayarlar":[["Ayar","Değer"],["Okul adı","Okulumuz"]]};
function $(i){return document.getElementById(i);}
function el(t,s,c){var e=document.createElement(t);if(s!=null)e.textContent=s;if(c)e.className=c;return e;}
function aralik(a,b){return a&&b?a+" – "+b:b?"Son gün: "+b:a?"İlk gün: "+a:"Süresiz";}
function saatAr(a,b){return a&&b?" · "+a+"–"+b:a?" · "+a+" sonrası":b?" · "+b+" öncesi":"";}
function mesaj(s,h,kal){var m=$("mesaj");m.textContent=s;m.className=h?"hata":"";m.hidden=false;clearTimeout(zaman);if(!kal)zaman=setTimeout(function(){m.hidden=true;},h?6000:2500);}
function isoya(s){var m=/^(\d{1,2})[.\/](\d{1,2})[.\/](\d{4})/.exec(s||"");return m?m[3]+"-"+("0"+m[2]).slice(-2)+"-"+("0"+m[1]).slice(-2):/^\d{4}-\d\d-\d\d/.test(s||"")?s.slice(0,10):"";}
function saatli(s){var m=/^(\d{1,2})[:.](\d\d)/.exec(s||"");return m?("0"+m[1]).slice(-2)+":"+m[2]:"";}

/* ---- Doğum günü listesi okuma ---- */
var AY=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
var AYK=AY.map(function(a){return a.toLocaleLowerCase("tr");});
function iki(n){return("0"+n).slice(-2);}
function gunAy(s){var m=/^(\d{1,2})[.\/](\d{1,2})/.exec(s||"");return m&&AY[m[2]-1]?+m[1]+" "+AY[m[2]-1]:s||"";}
/* "5.03.2016", "05/03", "5 Mart 2016", "2016-03-05" → "05.03". Doğum yılı saklanmaz. */
function tarihCoz(s){var g,a,m;s=s.trim();
 if((m=/^(\d{4})-(\d{1,2})-(\d{1,2})/.exec(s))){a=+m[2];g=+m[3];}
 else if((m=/^(\d{1,2})\s*[.\/-]\s*(\d{1,2})(?:\s*[.\/-]\s*(?:\d{4}|\d{2}))?(?:\s+0?0:00(?::00)?)?$/.exec(s))){g=+m[1];a=+m[2];}
 else if((m=/^(\d{1,2})\s+([^\s\d]+)(?:\s+\d{4})?$/.exec(s))){g=+m[1];a=AYK.indexOf(m[2].toLocaleLowerCase("tr"))+1;}
 else return"";
 return a>=1&&a<=12&&g>=1&&g<=[31,29,31,30,31,30,31,31,30,31,30,31][a-1]?iki(g)+"."+iki(a):"";}
function sinifCoz(s){var m=/^(\d{1,2})\s*(?:\.\s*s[ıi]n[ıi]f)?\s*[-\/. ]*\s*([A-Za-zÇĞİÖŞÜçğıöşü])(?:\s*şubesi)?$/i.exec(s.trim());return m&&+m[1]<=12?m[1]+"-"+m[2].toLocaleUpperCase("tr"):"";}
function adDuzelt(s){s=s.replace(/\s+/g," ").trim();if(s!==s.toLocaleUpperCase("tr"))return s;
 return s.toLocaleLowerCase("tr").replace(/(^|[\s-])(\S)/g,function(t,b,h){return b+h.toLocaleUpperCase("tr");});}
function listeCoz(metin,sinif){
 var iyi=[],kotu=[];
 metin.split(/\r?\n/).forEach(function(l){
  if(!l.trim())return;
  var h=l.split(/[\t;,|]/),ad=[],t="",s="",m;
  if(h.length===1){ /* ayraç yok: tarih ve sınıf yazının içinden alınır */
   m=/\d{4}-\d{1,2}-\d{1,2}|\d{1,2}\s*[.\/-]\s*\d{1,2}\s*[.\/-]\s*\d{4}|\d{1,2}\s+(?:ocak|şubat|mart|nisan|mayıs|haziran|temmuz|ağustos|eylül|ekim|kasım|aralık)(?:\s+\d{4})?|\d{1,2}[.\/]\d{1,2}(?!\d)/i.exec(l.replace(/İ/g,"i").replace(/I/g,"ı"));
   if(m){h=[l.slice(0,m.index),m[0],l.slice(m.index+m[0].length)];
    var y=[];h.forEach(function(x,i){if(i===1)return y.push(x);var c=/(^|\s)(\d{1,2}\s*[-\/]\s*[A-Za-zÇĞİÖŞÜçğıöşü])(?=\s|$)/.exec(x);
     if(c){y.push(x.slice(0,c.index),c[2],x.slice(c.index+c[0].length));}else y.push(x);});h=y.map(function(x){return tarihCoz(x)?x:x.replace(/^\s*(?:\d+[.)]?\s+)+/,"").replace(/^[\s:–-]+|[\s:–-]+$/g,"");});}
  }
  h.forEach(function(x){x=x.replace(/^"|"$/g,"").trim();if(!x)return;var q;
   if(!t&&(q=tarihCoz(x))){t=q;return;}
   if(!s&&(q=sinifCoz(x))){s=q;return;}
   /* sıra no, okul no, T.C. no ve cinsiyet alınmaz */
   if(/\d/.test(x)||/^(k|e|kız|erkek)$/i.test(x)||x==="KIZ")return;ad.push(x);});
  ad=adDuzelt(ad.join(" "));
  if(ad&&t)iyi.push([ad.slice(0,80),s||sinif,t]);else kotu.push(l.replace(/\s+/g," ").trim());});
 return{iyi:iyi,kotu:kotu};}
window.listeCoz=listeCoz;

/* ---- Sunucu ---- */
window.yanit=function(n,t){var f=bekle[n];delete bekle[n];var o;try{o=JSON.parse(t);}catch(e){o={hata:"erisim"};}if(f)f(o);};
function gonder(i,f){i.sifre=sifre;if(!K)return setTimeout(function(){f(deneme(i));},150);bekle[++no]=f;K.gonder(no,JSON.stringify(i));}
function deneme(i){var l=ORNEK[i.sekme],k;if(i.islem==="akis"){ORNEK["Akış"]=[["Sayfa"]].concat(i.akis);ORNEK.Ayarlar=ORNEK.Ayarlar.slice(0,2).concat(Object.keys(i.ayarlar).map(function(x){return[x,i.ayarlar[x]];}));}else if(i.islem==="topluEkle"){if(i.yerine)l.length=1;i.yeniler.forEach(function(r){l.push(r);});}else if(i.islem==="ekle"){if(i.veri)i.yeni[0]="önizleme "+Date.now();l.push(i.yeni);}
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
 if(acik==="Akış"){akisCiz(l);window.scrollTo(0,0);return;}
 u=el("div",null,"ust");u.appendChild(el("h2",s.ad));
 if(acik==="Doğum günleri"){u.className="ust sar";e=el("button","Toplu ekle","ana");e.onclick=topluAc;u.appendChild(e);}
 if(acik!=="Ayarlar"){e=el("button","Ekle",acik==="Doğum günleri"?"":"ana");e.onclick=function(){formAc(null);};u.appendChild(e);}
 l.appendChild(u);
 if(acik==="Ayarlar")r=r.filter(function(x){return x[0].toLocaleLowerCase("tr")==="okul adı";});
 if(acik==="Fotoğraflar")l.appendChild(el("p","Öğrenci görünen fotoğraflar için önce veli izni alın."));
 if(!r.length)l.appendChild(el("p","Henüz kayıt yok. Ekle düğmesine basın."));
 if(acik==="Doğum günleri"){
  r.sort(function(x,y){function a(z){var m=/^(\d+)[.\/](\d+)/.exec(z[2])||[0,0,0];return m[2]*100+ +m[1];}return a(x)-a(y);});
  if(r.length>10){var A=el("label","Ara"),I=el("input");I.type="search";I.id="ara";I.oninput=function(){var v=I.value.toLocaleLowerCase("tr"),o=l.querySelectorAll(".oge"),i;for(i=0;i<o.length;i++)o[i].style.display=o[i].firstChild.textContent.toLocaleLowerCase("tr").indexOf(v)<0?"none":"";};A.appendChild(I);l.appendChild(A);}}
 if(acik==="Nöbet")GUN.forEach(function(g){var q=r.filter(function(x){return x[0].toLocaleLowerCase("tr")===g.toLocaleLowerCase("tr");});if(q.length){l.appendChild(el("h3",g));q.forEach(oge);}});
 else r.forEach(oge);
 function oge(x){var d=el("div",null,"oge"),y=el("div"),z=el("button","Düzenle");y.appendChild(el("b",s.baslik(x)));y.appendChild(el("span",s.alt(x)));z.onclick=function(){formAc(x);};d.appendChild(y);d.appendChild(z);l.appendChild(d);}
 window.scrollTo(0,0);}

/* ---- Akış ve zamanlama ---- */
var SAYFA=["Zil sayacı","Nöbetçiler","Doğum günleri","Duyurular","Fotoğraflar"],ZAMAN=["Her zaman","Derste","Teneffüste","Okul dışında"],SN=[5,8,12,15,20,30,45,60];
function akisCiz(l){
 var r=[],var_={},ay={},kap=el("div"),e,L,I;
 (V["Akış"]||[]).slice(1).forEach(function(x){if(SAYFA.indexOf(x[0])<0||var_[x[0]])return;var_[x[0]]=1;r.push({ad:x[0],g:x[1]!=="Hayır",sn:parseInt(x[2],10)||12,z:ZAMAN.indexOf(x[3])<0?ZAMAN[0]:x[3]});});
 SAYFA.forEach(function(x){if(!var_[x])r.push({ad:x,g:true,sn:12,z:ZAMAN[0]});});
 (V.Ayarlar||[]).slice(1).forEach(function(x){ay[x[0]]=x[1];});
 e=el("div",null,"ust");e.appendChild(el("h2","Akış"));l.appendChild(e);
 l.appendChild(el("p","Sayfalar panoda bu sırayla döner. Kaydetmeden değişmez.","ipucu"));l.appendChild(kap);
 function liste(){kap.innerHTML="";r.forEach(function(x,i){
  var k=el("div",null,"sayfaAyar"+(x.g?"":" gizli")),b=el("div",null,"bas"),s=el("div",null,"iki"),c=el("label",null,"sec"),t=el("input"),d=el("div"),sn=SN.slice(),y;
  t.type="checkbox";t.checked=x.g;t.onchange=function(){x.g=t.checked;liste();};c.appendChild(t);c.appendChild(document.createTextNode(x.ad));b.appendChild(c);
  [["Yukarı",-1],["Aşağı",1]].forEach(function(q){var z=el("button",q[0]),j=i+q[1];z.disabled=j<0||j>=r.length;z.setAttribute("aria-label",x.ad+" "+q[0].toLocaleLowerCase("tr"));z.onclick=function(){r.splice(j,0,r.splice(i,1)[0]);liste();};d.appendChild(z);});b.appendChild(d);k.appendChild(b);
  if(x.g){if(sn.indexOf(x.sn)<0){sn.push(x.sn);sn.sort(function(a,b){return a-b;});}
   y=el("label","Süre");e=el("select");sn.forEach(function(v){var o=el("option",v+" saniye");o.value=v;e.appendChild(o);});e.value=x.sn;e.onchange=function(){x.sn=+this.value;};y.appendChild(e);s.appendChild(y);
   y=el("label","Ne zaman");e=el("select");ZAMAN.forEach(function(v){e.appendChild(el("option",v));});e.value=x.z;e.onchange=function(){x.z=this.value;};y.appendChild(e);s.appendChild(y);k.appendChild(s);}
  kap.appendChild(k);});}
 liste();
 l.appendChild(el("h3","Sayfa geçişi","ara"));L=el("label","Geçiş biçimi");var G=el("select");G.id="gecis";["Kayma","Solma","Geçişsiz"].forEach(function(v){G.appendChild(el("option",v));});G.value=ay["Geçiş"]||"Kayma";L.appendChild(G);l.appendChild(L);
 l.appendChild(el("h3","Ekran saatleri","ara"));l.appendChild(el("p","Bu saatlerin dışında ekran siyah olur. Boş bırakırsanız pano hep açık kalır.","ipucu"));
 e=el("div",null,"iki");var T=["Ekran açılış","Ekran kapanış"].map(function(a,i){L=el("label",["Açılış","Kapanış"][i]);I=el("input");I.type="time";I.id="ekran"+i;I.value=saatli(ay[a]);L.appendChild(I);e.appendChild(L);return I;});l.appendChild(e);
 L=el("label",null,"sec");var H=el("input");H.type="checkbox";H.id="haftaSonu";H.checked=ay["Hafta sonu"]==="Kapalı";L.appendChild(H);L.appendChild(document.createTextNode("Hafta sonu ekranı kapat"));l.appendChild(L);
 var K1=el("button","Akışı kaydet","ana");K1.id="akisKaydet";l.appendChild(K1);
 K1.onclick=function(){
  if(!r.some(function(x){return x.g;}))return mesaj("En az bir sayfa açık olmalı.",true);
  if(T[0].value&&T[1].value&&T[1].value<=T[0].value)return mesaj("Kapanış saati açılıştan sonra olmalı.",true);
  kaydet({islem:"akis",akis:r.map(function(x){return[x.ad,x.g?"Evet":"Hayır",String(x.sn),x.z];}),ayarlar:{"Geçiş":G.value,"Ekran açılış":T[0].value,"Ekran kapanış":T[1].value,"Hafta sonu":H.checked?"Kapalı":"Açık"}},"Kaydedildi. Pano 5 dakika içinde güncellenir.");};}

/* ---- Form ---- */
function formAc(eski){
 var s=S[acik],f=$("form"),g=[],d,b;foto=[];f.innerHTML="";$("liste").hidden=true;f.hidden=false;
 b=el("h2",s.bir+(eski?" düzenle":" ekle"));b.style.margin="4px 0 18px";f.appendChild(b);
 if(acik==="Fotoğraflar"&&!eski){var L=el("label","Fotoğraflar "),F=el("input"),O=el("img");F.type="file";F.accept="image/*";F.multiple=true;L.appendChild(el("small","(birden çok seçebilirsiniz)"));F.id="foto";O.id="onizle";O.alt="Seçilen ilk fotoğraf";O.hidden=true;
  F.onchange=function(){foto=[].slice.call(F.files,0,30);O.hidden=true;yazi.textContent=foto.length?foto.length+" fotoğraf seçildi."+(F.files.length>30?" Bir seferde en çok 30 fotoğraf yüklenir.":"")+(foto.length>1?" Açıklama ve tarihler hepsine uygulanır.":""):"";
   if(foto[0])kucult(foto[0],function(u){O.hidden=!u;if(u)O.src=u;});};
  L.appendChild(F);f.appendChild(L);var yazi=el("p",null,"ipucu");yazi.id="fotoSayi";f.appendChild(yazi);f.appendChild(O);}
 s.alan.forEach(function(a,i){if(!a)return;var l=el("label",a.a+" "),e,v=eski?eski[i]:"";
  if(a.t==="tarih"||(a.t==="saat"&&!a.z))l.appendChild(el("small","(isteğe bağlı)"));
  if(a.t==="uzun")e=el("textarea");else if(a.t==="gun"){e=el("select");GUN.forEach(function(x){e.appendChild(el("option",x));});}else e=el("input");
  if(a.t==="tarih"){e.type="date";v=isoya(v);}if(a.t==="saat"){e.type="time";v=saatli(v);}
  if(a.t==="gunay"){l.appendChild(el("small","(gün.ay, örnek: 05.03)"));e.maxLength=20;}
  if(a.t==="uzun")e.maxLength=300;else if(a.t==="yazi")e.maxLength=80;
  if(v||a.t!=="gun")e.value=v;e.id="alan"+i;l.appendChild(e);f.appendChild(l);g[i]=e;});
 d=el("div",null,"dugme");b=el("button","Kaydet","ana");d.appendChild(b);
 b=el("button","Vazgeç");b.type="button";b.onclick=function(){ciz();};d.appendChild(b);
 if(eski&&acik!=="Ayarlar"){b=el("button","Sil","sil");b.type="button";b.onclick=function(){if(this.className==="sil"){this.className="sil emin";this.textContent="Evet, sil";return;}kaydet({islem:"sil",sekme:acik,eski:eski},"Silindi.");};d.appendChild(b);}
 f.appendChild(d);
 f.onsubmit=function(e){e.preventDefault();
  var y=s.alan.map(function(a,i){if(!a)return eski?eski[i]:"";var v=g[i].value.trim();return a.t==="tarih"&&v?v.split("-").reverse().join("."):v;}),i;
  for(i=0;i<y.length;i++)if(s.alan[i]&&s.alan[i].z&&!y[i])return mesaj(s.alan[i].a+" boş bırakılamaz.",true);
  if(acik==="Doğum günleri"){y[2]=tarihCoz(y[2]);if(!y[2])return mesaj("Tarihi gün ve ay olarak yazın, örnek: 05.03",true);}
  if(acik==="Zil"&&y[2]<=y[1])return mesaj("Bitiş saati başlangıçtan sonra olmalı.",true);
  var p=acik==="Duyurular"?1:acik==="Fotoğraflar"?2:0;
  if(p&&y[p]&&y[p+1]&&isoya(y[p+1])<isoya(y[p]))return mesaj("Son gün, ilk günden önce olamaz.",true);
  if(p&&y[p+2]&&y[p+3]&&y[p+3]<=y[p+2])return mesaj("Bitiş saati başlama saatinden sonra olmalı.",true);
  if(acik==="Fotoğraflar"&&!eski&&!foto.length)return mesaj("Önce bir fotoğraf seçin.",true);
  if(foto.length)return fotolariYukle(foto,y);
  var o={islem:eski?"degistir":"ekle",sekme:acik,yeni:y};if(eski)o.eski=eski;
  kaydet(o,"Kaydedildi. Pano 5 dakika içinde güncellenir.");};
 window.scrollTo(0,0);}
/* Fotoğraflar sırayla yüklenir; yarıda kesilirse yüklenenler kalır. */
function fotolariYukle(l,y){
 if(mesgul)return;mesgul=true;dugmeler(true);var i=0,tamam=0,bozuk=0;
 function bitti(h){mesgul=false;dugmeler(false);var s=tamam+" fotoğraf yüklendi.";
  if(tamam)ciz();
  if(h)mesaj((tamam?s+" ":"")+(HATA[h]||HATA.istek),true);else if(bozuk)mesaj(s+" "+bozuk+" dosya açılamadı.",true);else mesaj(s);
  if(h==="sifre")girisAc();}
 (function sonraki(){
  if(i>=l.length)return bitti();
  mesaj("Yükleniyor: "+(i+1)+" / "+l.length,false,true);
  kucult(l[i++],function(u){if(!u){bozuk++;return sonraki();}
   gonder({islem:"ekle",sekme:"Fotoğraflar",yeni:y.slice(),veri:u.split(",")[1]},function(o){if(o.hata)return bitti(o.hata);V=o;tamam++;sonraki();});});})();}

/* ---- Toplu doğum günü ---- */
function topluAc(){
 var f=$("form"),L,A,C,K1,Y,o,b,d,son={iyi:[],kotu:[]};f.innerHTML="";$("liste").hidden=true;f.hidden=false;
 b=el("h2","Toplu doğum günü ekle");b.style.margin="4px 0 14px";f.appendChild(b);
 f.appendChild(el("p","Excel'den ya da e-Okul listesinden ad, sınıf ve doğum tarihi sütunlarını kopyalayıp aşağıya yapıştırın. Her satırda bir öğrenci olsun.","ipucu"));
 L=el("label","Liste");A=el("textarea");A.id="toplu";A.style.minHeight="190px";A.placeholder="Elif Arslan\t2-B\t05.03.2018\nKerem Yıldız\t4-A\t17.09.2016";L.appendChild(A);f.appendChild(L);
 L=el("label","Sınıf ");L.appendChild(el("small","(listede sınıf yoksa hepsine yazılır)"));C=el("input");C.id="topluSinif";C.maxLength=20;C.placeholder="4-A";L.appendChild(C);f.appendChild(L);
 o=el("div");o.id="ozet";o.hidden=true;f.appendChild(o);
 L=el("label",null,"sec");Y=el("input");Y.type="checkbox";Y.id="yerine";L.appendChild(Y);L.appendChild(document.createTextNode("Eski listenin tamamını sil, yerine bunu koy"));f.appendChild(L);
 d=el("div",null,"dugme");K1=el("button","Kaydet","ana");K1.disabled=true;d.appendChild(K1);b=el("button","Vazgeç");b.type="button";b.onclick=function(){ciz();};d.appendChild(b);f.appendChild(d);
 A.oninput=C.oninput=function(){son=listeCoz(A.value,C.value.trim());o.innerHTML="";o.hidden=!A.value.trim();K1.disabled=!son.iyi.length;K1.textContent=son.iyi.length?son.iyi.length+" öğrenciyi kaydet":"Kaydet";
  var u=el("ul");o.appendChild(el("b",son.iyi.length+" öğrenci bulundu"));son.iyi.forEach(function(r){u.appendChild(el("li",r[0]+(r[1]?", "+r[1]:"")+", "+gunAy(r[2])));});o.appendChild(u);
  if(son.kotu.length){u=el("ul");o.appendChild(el("b",son.kotu.length+" satır alınmadı (ad ya da tarih yok)"));son.kotu.forEach(function(x){u.appendChild(el("li",x));});o.appendChild(u);}};
 f.onsubmit=function(e){e.preventDefault();if(!son.iyi.length)return;if(son.iyi.length>2000)return mesaj("Bir seferde en çok 2000 öğrenci eklenebilir.",true);
  kaydet({islem:"topluEkle",sekme:"Doğum günleri",yeniler:son.iyi,yerine:Y.checked},"Doğum günleri kaydedildi.");};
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
