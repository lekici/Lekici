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
 foto:[],dogum:[["Elif Arslan","2-B",""],["Kerem Yıldız","4-A",""]]};
var SURE=5000,V=ORNEK,ornekMi=true,deneme="",donus=0;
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

/* ---- Tablodan gelen bilgiler ---- */
function sekme(t,basliklar){if(!(t instanceof Array))return null;var r=t.map(function(x){return x.map(function(y){return String(y).trim();});}),b=r.shift()||[],i;
 for(i=0;i<basliklar.length;i++)if((b[i]||"").toLocaleLowerCase("tr")!==basliklar[i].toLocaleLowerCase("tr"))return null;
 return r.filter(function(x){return x.join("")!=="";});}
function tarihNo(s){var m=/^(\d{1,2})[.\/](\d{1,2})[.\/](\d{4})/.exec(s||"");if(m)return +m[3]*1e4+ +m[2]*100+ +m[1];
 m=/^(\d{4})-(\d{2})-(\d{2})/.exec(s||"");return m?+m[1]*1e4+ +m[2]*100+ +m[3]:0;}
function gecerli(x,a){var n=simdi(),b=n.yil*1e4+(n.ay+1)*100+n.gun,i=tarihNo(x[a]),j=tarihNo(x[a+1]);return(!i||b>=i)&&(!j||b<=j);}
/* Saat aralığı boşsa gün boyu görünür. */
function saatte(x,a){var n=simdi().s/60,i=dk(x[a]),j=dk(x[a+1]);return(i===null||n>=i)&&(j===null||n<j);}
function foto(u){var m=/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*?id=)([\w-]{15,})/.exec(u);
 if(m)return window.Pano&&window.Pano.foto?window.Pano.foto(m[1]):"";return/^https:\/\//.test(u)?u:"";}
var TUR={"Zil sayacı":"zil","Nöbetçiler":"nobet","Doğum günleri":"dogum","Duyurular":"duyuru","Fotoğraflar":"foto"};
/* Tablodaki akış; eksik sayfalar varsayılan ayarla sona eklenir. */
function akisCoz(l){var r=[],var_={};
 l.forEach(function(x){var t=TUR[x[0]],s=parseInt(x[2],10);if(!t||var_[t])return;var_[t]=1;r.push({t:t,g:x[1]!=="Hayır",sure:s>=3&&s<=600?s*1000:SURE,z:x[3]});});
 Object.keys(TUR).forEach(function(k){if(!var_[TUR[k]])r.push({t:TUR[k],g:true,sure:SURE,z:""});});return r;}
function veriAl(o){
 var a=sekme(o.Ayarlar,["Ayar","Değer"]),z=sekme(o.Zil,["Ad","Başlangıç","Bitiş"]),n=sekme(o["Nöbet"],["Gün","Nöbet yeri","Öğretmen"]),
  d=sekme(o.Duyurular,["Duyuru","İlk gün","Son gün"]),f=sekme(o["Fotoğraflar"],["Bağlantı","Açıklama","İlk gün","Son gün"]),g=sekme(o["Doğum günleri"],["Ad","Sınıf","Tarih"]),h=sekme(o["Akış"],["Sayfa","Göster","Süre","Ne zaman"]);
 if(!a&&!z&&!n&&!d&&!f)return;
 ornekMi=false;var y={okul:"Okulumuz",zil:ZIL,nobet:n||[],ham:d||[],hamFoto:f||[],dogum:g||[],akis:akisCoz(h||[]),ayar:{}};
 (a||[]).forEach(function(x){y.ayar[x[0]]=x[1];if(x[0].toLocaleLowerCase("tr")==="okul adı"&&x[1])y.okul=x[1];});
 z=(z||[]).filter(function(x){var b=dk(x[1]),s=dk(x[2]);return x[0]&&b!==null&&s!==null&&s>b;}).sort(function(p,q){return dk(p[1])-dk(q[1]);});
 if(z.length)y.zil=z.map(function(x){return[x[0],sd(x[1]),sd(x[2])];});
 V=y;basla();}
function slaytlar(){
 if(ornekMi)return V.duyuru;
 var l=[];V.ham.forEach(function(x){if(x[0]&&gecerli(x,1)&&saatte(x,3))l.push({ad:"Duyuru",m:x[0]});});
 V.hamFoto.forEach(function(x){var u=foto(x[0]);if(u&&gecerli(x,2)&&saatte(x,4))l.push({f:u,m:x[1]});});return l;}

/* Bugün doğanlar; pazartesi günü hafta sonu doğanlar da kutlanır. 29 Şubat, artık olmayan yıllarda 1 Mart'ta görünür. */
function dogumlar(){
 if(ornekMi)return V.dogum;
 var n=simdi(),gunler={},i,d,a;
 for(i=n.g===1?2:0;i>=0;i--){d=new Date(Date.UTC(n.yil,n.ay,n.gun-i));gunler[d.getUTCDate()+"."+(d.getUTCMonth()+1)]=1;
  if(d.getUTCDate()===1&&d.getUTCMonth()===2&&new Date(Date.UTC(d.getUTCFullYear(),1,29)).getUTCMonth()!==1)gunler["29.2"]=1;}
 return V.dogum.filter(function(x){a=/^(\d{1,2})[.\/](\d{1,2})/.exec(x[2]);return x[0]&&a&&gunler[+a[1]+"."+ +a[2]];});}

/* ---- Ekran ---- */
var sira=0,simdiki=null,bekleyen=null,sayac=null,dik=false;
function sure(s){var h=Math.floor(s/3600);return(h?h+":"+iki(Math.floor(s%3600/60)):""+Math.floor(s/60))+":"+iki(s%60);}
function durum(n){
 var z=V.zil,i,b,e,ilk=dk(z[0][1])*60;
 if(n.g===0||n.g===6)return{ad:"Hafta sonu",soz:"İyi tatiller!"};
 if(n.s<ilk)return ilk-n.s<=7200?{ad:"Günaydın",k:"Okulun başlamasına",s:ilk-n.s}:{ad:"İyi geceler",soz:"Okul "+z[0][1]+" saatinde başlıyor."};
 for(i=0;i<z.length;i++){b=dk(z[i][1])*60;e=dk(z[i][2])*60;
  if(n.s<b)return{ad:b-dk(z[i-1][2])*60>=1800?"Öğle arası":"Teneffüs",k:"Derse kalan süre",s:b-n.s,ara:true};
  if(n.s<e)return{ad:z[i][0],k:i===z.length-1?"Çıkış ziline kalan süre":dk(z[i+1][1])*60===e?"Derse kalan süre":"Teneffüse kalan süre",s:e-n.s,i:i};}
 return{ad:"Dersler bitti",soz:n.g===5?"İyi günler, pazartesi görüşürüz!":"İyi günler, yarın görüşürüz!",bitti:true};}
function tik(){
 var n=simdi(),d=durum(n),z=V.zil,k=$("kalan"),i,b,e,g;
 document.body.className=(d.ara?"ara ":"")+(dik?"dik":"");
 var y=V.ayar||{},ac=dk(y["Ekran açılış"]),kp=dk(y["Ekran kapanış"]);
 $("kapali").style.display=(ac!==null&&n.s<ac*60)||(kp!==null&&n.s>=kp*60)||(y["Hafta sonu"]==="Kapalı"&&(n.g===0||n.g===6))?"block":"none";
 yaz($("okul"),V.okul);yaz($("tarih"),n.gun+" "+AY[n.ay]+" "+GUN[n.g]);
 yaz($("saat"),iki(Math.floor(n.s/3600))+":"+iki(Math.floor(n.s%3600/60)));
 yaz($("mini"),d.ad+(d.soz?"":" · "+d.k.replace(" süre","")+" "+sure(d.s)));
 if(!k)return;
 yaz($("durum"),d.ad);yaz($("kalanAd"),d.k||"");
 k.className=d.soz?"soz":d.s>=3600?"uzun":"";yaz(k,d.soz||sure(d.s));
 g=$("gun").children;
 for(i=0;i<z.length;i++){b=dk(z[i][1])*60;e=dk(z[i][2])*60;
  g[i].className=d.i===i?"simdi":"";
  g[i].firstChild.firstChild.style.width=(n.g===0||n.g===6?0:Math.max(0,Math.min(100,(n.s-b)/(e-b)*100)))+"%";}
}
/* Gösterilecek sayfalar: zil, nöbetçiler, her duyuru, her fotoğraf */
function sayfalar(){
 var n=simdi(),d=durum(n),g=n.g,l,i,r=[{t:"zil"}],an=d.ara?"Teneffüste":d.i!=null?"Derste":"Okul dışında",c=[];
 if(d.bitti)g=g===5?1:g+1;if(g===0||g===6)g=1;
 l=V.nobet.filter(function(x){return x[2]&&(ornekMi||x[0].toLocaleLowerCase("tr")===GUN[g].toLocaleLowerCase("tr"));});
 for(i=0;i<l.length;i+=5)r.push({t:"nobet",ad:g===n.g?"Bugünün nöbetçileri":GUN[g]+" nöbetçileri",l:l.slice(i,i+5)});
 l=dogumlar();for(i=0;i<l.length;i+=6)r.push({t:"dogum",cok:l.length>1,l:l.slice(i,i+6)});
 slaytlar().forEach(function(x){r.push(x.f?{t:"foto",f:x.f,m:x.m}:{t:"duyuru",m:x.m});});
 (V.akis||(V.akis=akisCoz([]))).forEach(function(a){if(a.g&&(!a.z||a.z==="Her zaman"||a.z===an))r.forEach(function(x){if(x.t===a.t){x.sure=a.sure;c.push(x);}});});
 return c.length?c:[{t:"zil",sure:SURE}];}
var BALON='<svg viewBox="0 0 220 300" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="2.5"><path d="M70 150Q90 220 110 296"/><path d="M150 130Q135 220 110 296"/><path d="M110 210Q104 250 110 296"/></g><ellipse cx="66" cy="96" rx="44" ry="54" fill="#FFC531"/><ellipse cx="154" cy="76" rx="44" ry="54" fill="#fff"/><ellipse cx="110" cy="158" rx="42" ry="52" fill="#0B4A4F"/><g fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".75"><path d="M40 84Q44 64 58 58"/><path d="M84 148Q88 128 102 122"/></g><path d="M128 64Q132 44 146 38" fill="none" stroke="#FFC531" stroke-width="6" stroke-linecap="round"/></svg>';
function yap(x){
 var k=el("section",null,"sayfa "+x.t),g,p;
 if(x.t==="zil"){
  g=el("div",null,"orta");[["durum"],["kalanAd"],["kalan"]].forEach(function(q){p=el("div");p.id=q[0];g.appendChild(p);});k.appendChild(g);
  g=el("div");g.id="gun";V.zil.forEach(function(z){var d=el("div"),i=el("i");i.appendChild(el("i"));d.appendChild(i);d.appendChild(el("b",z[0]));d.appendChild(el("div",z[1]+"–"+z[2]));g.appendChild(d);});k.appendChild(g);
 }else if(x.t==="nobet"){k.appendChild(el("h2",x.ad));x.l.forEach(function(q){var s=el("div",null,"satir");s.appendChild(el("span",q[1]));s.appendChild(el("b",q[2]));k.appendChild(s);});
 }else if(x.t==="dogum"){k.innerHTML=BALON;g=el("div",null,"isim");g.appendChild(el("h2",x.cok?"İyi ki doğdunuz!":"İyi ki doğdun!"));
  x.l.forEach(function(q){var s=el("div",null,x.l.length>3?"kisi az":"kisi");s.appendChild(el("b",q[0]));if(q[1])s.appendChild(el("span",q[1]));g.appendChild(s);});k.appendChild(g);
 }else if(x.t==="duyuru"){k.appendChild(el("h2","Duyuru"));k.appendChild(el("p",x.m));
 }else{k.appendChild(x.resim);if(x.m)k.appendChild(el("div",x.m,"alt"));}
 return k;}
function sigdir(k){var p=k.querySelector("p"),b;if(!p)return;for(b=5.6;b>1.4&&k.scrollHeight>k.clientHeight+1;b-=.2)p.style.fontSize=b.toFixed(1)+"rem";}
function kaydir(e,v){e.style.webkitTransform=e.style.transform="translateX("+v+"%)";}
/* yon: 1 ileri, -1 geri. Açılmayan fotoğraf atlanır. */
function goster(i,yon,deneme2){
 var l=sayfalar(),x,r;i=(i+l.length)%l.length;x=l[i];clearTimeout(sayac);bekleyen=null;
 if(x.t==="foto"&&!x.resim){
  r=bekleyen=new Image();r.alt=x.m||"";
  r.onload=function(){if(bekleyen!==r)return;x.resim=r;gec(l,i,yon);};
  r.onerror=function(){if(bekleyen!==r)return;if((deneme2||0)<l.length)goster(i+(yon||1),yon||1,(deneme2||0)+1);};
  r.src=x.f;sayac=setTimeout(function(){bekleyen=null;goster(i+1,1);},12000);return;}
 gec(l,i,yon);}
function gec(l,i,yon){
 var kap=$("kap"),eski=simdiki,yeni,j,n;
 clearTimeout(sayac);sayac=setTimeout(function(){goster(sira+1,1);},l[i].sure);sira=i;
 if(l.length===1&&eski)yon=0;

 while(kap.firstChild&&kap.firstChild!==eski)kap.removeChild(kap.firstChild);
 if(eski)[].forEach.call(eski.querySelectorAll("[id]"),function(e){e.removeAttribute("id");});
 var gecis=(V.ayar&&V.ayar["Geçiş"])||"Kayma";if(gecis==="Geçişsiz")yon=0;
 yeni=yap(l[i]);if(eski&&yon){if(gecis==="Solma")yeni.style.opacity=0;else kaydir(yeni,100*yon);}kap.appendChild(yeni);sigdir(yeni);simdiki=yeni;
 $("mini").style.visibility=l[i].t==="zil"?"hidden":"visible";tik();
 n=$("nokta");n.innerHTML="";if(l.length>1)for(j=0;j<l.length;j++)n.appendChild(el("i",null,j===i?"acik":""));
 if(!eski)return;
 if(!yon){kap.removeChild(eski);return;}
 yeni.offsetWidth; /* başlangıç konumu işlensin */
 yeni.className+=" akar";eski.className+=" akar";if(gecis==="Solma"){yeni.style.opacity=1;eski.style.opacity=0;}else{kaydir(yeni,0);kaydir(eski,-100*yon);}
 setTimeout(function(){if(eski.parentNode)eski.parentNode.removeChild(eski);yeni.className=yeni.className.replace(" akar","");},900);}
function basla(){goster(0,0);}
function boyut(){var w=window.innerWidth,h=window.innerHeight;dik=w<h*1.15;
 document.documentElement.style.fontSize=(dik?w/50:Math.min(w/100,(h-(window.Pano?0:58))/56.25))+"px";}
function bilgi(){var s="";
 if(ornekMi)s="Örnek bilgiler gösteriliyor.";
 if(window.Pano)s=window.Pano.durum()||s;
 yaz($("bilgi"),s);}
/* Android uygulaması yeni veri indirince burayı çağırır. Veri değişmediyse sayfa sırası bozulmaz. */
var sonVeri="";
window.panoVeri=function(){try{var t=window.Pano.veri();if(t&&t!==sonVeri){sonVeri=t;veriAl(JSON.parse(t));}}catch(e){}bilgi();};
window.addEventListener("resize",function(){boyut();goster(sira,0);});
/* Kumandanın sağ/sol tuşları ve parmakla kaydırma */
document.addEventListener("keydown",function(e){if(e.keyCode===39)goster(sira+1,1);else if(e.keyCode===37)goster(sira-1,-1);});
var dx=null;
document.addEventListener("touchstart",function(e){dx=e.touches.length===1?e.touches[0].clientX:null;});
document.addEventListener("touchend",function(e){if(dx===null)return;var f=e.changedTouches[0].clientX-dx;dx=null;if(Math.abs(f)>50)goster(sira+(f<0?1:-1),f<0?1:-1);});
boyut();
if(!window.Pano){$("dene").style.display="block";
 var B=$("dene").querySelectorAll("[data-t]"),sec=function(t){deneme=t;for(var i=0;i<B.length;i++)B[i].setAttribute("aria-pressed",B[i].getAttribute("data-t")===t);basla();};
 $("dene").onclick=function(e){if(e.target.id==="sonraki")goster(sira+1,1);else if(e.target.hasAttribute("data-t"))sec(e.target.getAttribute("data-t"));};sec("10:30");}
else{basla();window.panoVeri();}
bilgi();setInterval(tik,1000);setInterval(bilgi,12000);
})();
