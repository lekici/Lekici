/* Eski televizyonlarda da çalışsın diye ES5 yazıldı. */
(function(){
"use strict";
var GUN=["Pazar","Pazartesi","Salı","Çarşamba","Perşembe","Cuma","Cumartesi"];
var AY=["Ocak","Şubat","Mart","Nisan","Mayıs","Haziran","Temmuz","Ağustos","Eylül","Ekim","Kasım","Aralık"];
/* Zil sekmesi boşsa kullanılan saatler */
var ZIL=[["Hazırlık","09:00","09:10"],["1. ders","09:10","09:50"],["2. ders","10:05","10:45"],["3. ders","11:05","11:45"],["4. ders","12:00","12:40"],["5. ders","13:10","13:50"],["6. ders","14:05","14:45"]];
var ORNEK={okul:"Okulumuz",zil:ZIL,
 nobet:[["","Bahçe","Ayşe Yılmaz"],["","Giriş kat","Mehmet Demir"],["","1. kat","Zeynep Kaya"],["","2. kat","Ali Çelik"]],
 duyuru:[{ad:"Duyuru",m:"Okuma saatimiz her sabah hazırlıkta başlıyor. Kitabını yanında getir."},{ad:"Duyuru",m:"Kayıp eşya dolabı giriş katta. Mont ve atkını kontrol etmeyi unutma!"},{ad:"Duyuru",m:"Kütüphaneden aldığın kitapları cuma gününe kadar geri getir."}],
 foto:[]};
var V=ORNEK,ornekMi=true,deneme="",donus=0;
function $(i){return document.getElementById(i);}
function iki(n){return(n<10?"0":"")+n;}
function yaz(e,s){if(e.textContent!==s)e.textContent=s;}
function el(t,s,c){var e=document.createElement(t);if(s!=null)e.textContent=s;if(c)e.className=c;return e;}
function dk(s){var m=/^\s*(\d{1,2})[:.](\d{2})/.exec(s||"");return m&&+m[1]<24&&+m[2]<60?+m[1]*60+ +m[2]:null;}
function sd(t){var m=dk(t);return iki(Math.floor(m/60))+":"+iki(m%60);}
/* Türkiye hep UTC+3. Eski televizyonların saat dilimi verisi yanlış olabildiği için elle hesaplanır. */
function simdi(){var d=new Date(Date.now()+108e5),s=d.getUTCHours()*3600+d.getUTCMinutes()*60+d.getUTCSeconds(),g=d.getUTCDay();
 if(deneme){s=dk(deneme)*60+d.getUTCSeconds();if(g===0||g===6)g=1;}
 return{s:s,g:g,gun:d.getUTCDate(),ay:d.getUTCMonth(),yil:d.getUTCFullYear()};}

/* ---- E-Tablo ---- */
function csv(t){var r=[],s=[],h="",q=false,i,c;if(t instanceof Array)return t;t=String(t||"").replace(/^\uFEFF/,"");
 for(i=0;i<t.length;i++){c=t.charAt(i);
  if(q){if(c==='"'){if(t.charAt(i+1)==='"'){h+='"';i++;}else q=false;}else h+=c;}
  else if(c==='"')q=true;else if(c===","){s.push(h);h="";}
  else if(c==="\n"){s.push(h);r.push(s);s=[];h="";}else if(c!=="\r")h+=c;}
 if(h||s.length){s.push(h);r.push(s);}
 return r.map(function(x){return x.map(function(y){return y.trim();});});}
/* Google, adı bulunamayan sekme yerine ilk sekmeyi yollar; başlık bu yüzden denetlenir. */
function sekme(t,basliklar){var r=csv(t),b=r.shift()||[],i;
 for(i=0;i<basliklar.length;i++)if((b[i]||"").toLocaleLowerCase("tr")!==basliklar[i].toLocaleLowerCase("tr"))return null;
 return r.filter(function(x){return x.join("")!=="";});}
function tarihNo(s){var m=/^(\d{1,2})[.\/](\d{1,2})[.\/](\d{4})/.exec(s||"");if(m)return +m[3]*1e4+ +m[2]*100+ +m[1];
 m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s||"");return m?+m[1]*1e4+ +m[2]*100+ +m[3]:0;}
function gecerli(x,a){var n=simdi(),b=n.yil*1e4+(n.ay+1)*100+n.gun,i=tarihNo(x[a]),j=tarihNo(x[a+1]);return(!i||b>=i)&&(!j||b<=j);}
function foto(u){var m=/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*?id=)([\w-]{15,})/.exec(u);
 if(m)return"https://drive.google.com/thumbnail?id="+m[1]+"&sz=w1600";return/^https:\/\//.test(u)?u:"";}
function veriAl(o){
 var a=sekme(o.Ayarlar,["Ayar","Değer"]),z=sekme(o.Zil,["Ad","Başlangıç","Bitiş"]),n=sekme(o["Nöbet"],["Gün","Nöbet yeri","Öğretmen"]),
  d=sekme(o.Duyurular,["Duyuru","İlk gün","Son gün"]),f=sekme(o["Fotoğraflar"],["Bağlantı","Açıklama","İlk gün","Son gün"]);
 if(!a&&!z&&!n&&!d&&!f)return;
 ornekMi=false;var y={okul:"Okulumuz",zil:ZIL,nobet:n||[],ham:d||[],hamFoto:f||[]};
 (a||[]).forEach(function(x){if(x[0].toLocaleLowerCase("tr")==="okul adı"&&x[1])y.okul=x[1];});
 z=(z||[]).filter(function(x){var b=dk(x[1]),s=dk(x[2]);return x[0]&&b!==null&&s!==null&&s>b;}).sort(function(p,q){return dk(p[1])-dk(q[1]);});
 if(z.length)y.zil=z.map(function(x){return[x[0],sd(x[1]),sd(x[2])];});
 V=y;sonDk=-1;cizGun();don(true);tik();}
function slaytlar(){
 if(ornekMi)return V.duyuru;
 var l=[];V.ham.forEach(function(x){if(x[0]&&gecerli(x,1))l.push({ad:"Duyuru",m:x[0]});});
 V.hamFoto.forEach(function(x){var u=foto(x[0]);if(u&&gecerli(x,2))l.push({f:u,m:x[1]});});return l;}

/* ---- Ekran ---- */
function sure(s){var h=Math.floor(s/3600);return(h?h+":"+iki(Math.floor(s%3600/60)):""+Math.floor(s/60))+":"+iki(s%60);}
function durum(n){
 var z=V.zil,i,b,e,ilk=dk(z[0][1])*60;
 if(n.g===0||n.g===6)return{ad:"Hafta sonu",soz:"İyi tatiller!"};
 if(n.s<ilk)return ilk-n.s<=7200?{ad:"Günaydın",k:"Okulun başlamasına",s:ilk-n.s}:{ad:"İyi geceler",soz:"Okul "+z[0][1]+" saatinde başlıyor."};
 for(i=0;i<z.length;i++){b=dk(z[i][1])*60;e=dk(z[i][2])*60;
  if(n.s<b)return{ad:b-dk(z[i-1][2])*60>=1800?"Öğle arası":"Teneffüs",k:"Derse kalan süre",s:b-n.s,ara:true};
  if(n.s<e)return{ad:z[i][0],k:i===z.length-1?"Çıkış ziline kalan süre":i<z.length-1&&dk(z[i+1][1])*60===e?"Derse kalan süre":"Teneffüse kalan süre",s:e-n.s,i:i};}
 return{ad:"Dersler bitti",soz:"İyi günler, yarın görüşürüz!".replace("yarın",n.g===5?"pazartesi":"yarın"),bitti:true};}
var sonDk=-1;
function tik(){
 var n=simdi(),d=durum(n),z=V.zil,k=$("kalan"),i,b,e,g=$("gun").children;
 document.body.className=(d.ara?"ara ":"")+(dik?"dik":"");
 yaz($("okul"),V.okul);yaz($("tarih"),n.gun+" "+AY[n.ay]+" "+GUN[n.g]);
 yaz($("durum"),d.ad);yaz($("kalanAd"),d.k||"");
 k.className=d.soz?"soz":d.s>=3600?"uzun":"";yaz(k,d.soz||sure(d.s));
 yaz($("saat"),"Saat "+iki(Math.floor(n.s/3600))+":"+iki(Math.floor(n.s%3600/60)));
 for(i=0;i<z.length;i++){b=dk(z[i][1])*60;e=dk(z[i][2])*60;
  g[i].className=d.i===i?"simdi":"";
  g[i].firstChild.firstChild.style.width=(n.g===0||n.g===6?0:Math.max(0,Math.min(100,(n.s-b)/(e-b)*100)))+"%";}
 var m=Math.floor(n.s/60)+n.g*1440;if(m!==sonDk){sonDk=m;cizNobet(n,d);}
}
function cizGun(){var g=$("gun");g.innerHTML="";V.zil.forEach(function(x){var d=el("div"),i=el("i");i.appendChild(el("i"));d.appendChild(i);d.appendChild(el("b",x[0]));d.appendChild(el("div",x[1]+"–"+x[2]));g.appendChild(d);});}
var nobetSayfa=0;
function cizNobet(n,d){
 var k=$("nobet"),g=n.g,ad="Bugünün nöbetçileri",l;
 if(d.bitti){g=g===5?1:g+1;}
 if(g===0||g===6)g=1;
 if(g!==n.g)ad=GUN[g]+" nöbetçileri";
 l=V.nobet.filter(function(x){return x[2]&&(ornekMi||x[0].toLocaleLowerCase("tr")===GUN[g].toLocaleLowerCase("tr"));});
 var s=Math.ceil(l.length/4)||1;nobetSayfa%=s;
 k.innerHTML="";k.appendChild(el("h2",ad+(s>1?" ("+(nobetSayfa+1)+"/"+s+")":"")));
 if(!l.length)k.appendChild(el("div","Nöbet listesi henüz girilmedi."));
 l.slice(nobetSayfa*4,nobetSayfa*4+4).forEach(function(x){var r=el("div");r.appendChild(el("span",x[1]));r.appendChild(el("b",x[2]));k.appendChild(r);});}
function don(bas){
 var l=slaytlar(),k=$("donen"),x,p;if(bas)donus=0;else donus++;
 nobetSayfa=bas?0:nobetSayfa+1;sonDk=-1;tik();
 k.innerHTML="";k.className="kart";
 if(!l.length){k.appendChild(el("h2","Duyurular"));k.appendChild(el("p","Bugün için duyuru yok.","orta"));return;}
 x=l[donus%l.length];
 if(x.f){k.className="kart foto";p=el("img");p.alt=x.m||"";
  p.onerror=function(){if(this.parentNode!==k)return;k.className="kart";k.innerHTML="";k.appendChild(el("h2",x.m||"Fotoğraf"));k.appendChild(el("p","Fotoğraf açılamadı.","orta"));};
  p.src=x.f;k.appendChild(p);if(x.m)k.appendChild(el("div",x.m,"alt"));return;}
 k.appendChild(el("h2",x.ad));p=el("p",x.m);k.appendChild(p);
 /* Uzun duyuru karta sığana kadar küçülür. */
 for(var b=2.5;b>1.1&&k.scrollHeight>k.clientHeight+1;b-=.1)p.style.fontSize=b.toFixed(1)+"rem";}
var dik=false;
function boyut(){var w=window.innerWidth,h=window.innerHeight;dik=w<h*1.15;
 document.documentElement.style.fontSize=(dik?w/50:Math.min(w/100,(h-(window.Pano?0:58))/56.25))+"px";
 $("sag").style.width="";}
function bilgi(){var s="";
 if(ornekMi)s="Örnek bilgiler gösteriliyor.";
 if(window.Pano)s=window.Pano.durum()||s;
 yaz($("bilgi"),s);}
/* Android uygulaması yeni veri indirince burayı çağırır. */
window.panoVeri=function(){try{var t=window.Pano.veri();if(t)veriAl(JSON.parse(t));}catch(e){}bilgi();};
window.panoTest=veriAl;
window.addEventListener("resize",function(){boyut();tik();});
boyut();cizGun();
if(!window.Pano){$("dene").style.display="block";
 var B=$("dene").children;function sec(t){deneme=t;for(var i=0;i<B.length;i++)B[i].setAttribute("aria-pressed",B[i].getAttribute("data-t")===t);sonDk=-1;tik();}
 $("dene").onclick=function(e){if(e.target.hasAttribute("data-t"))sec(e.target.getAttribute("data-t"));};sec("10:30");}
don(true);tik();bilgi();
if(window.Pano)window.panoVeri();
setInterval(tik,1000);setInterval(function(){don(false);bilgi();},12000);
})();
