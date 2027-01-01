(function(){
"use strict";
var C=window.APP_CONFIG||{};
var sb=window.supabase.createClient(C.SUPABASE_URL,C.SUPABASE_KEY);
var BULAN=["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"],HARI=["Min","Sen","Sel","Rab","Kam","Jum","Sab"];
function el(t,a,k){var e=document.createElement(t);a=a||{};for(var x in a){if(x==="class")e.className=a[x];else e.setAttribute(x,a[x]);}
 (k||[]).forEach(function(c){e.appendChild(typeof c==="string"?document.createTextNode(c):c);});return e;}
function clear(n){while(n.firstChild)n.removeChild(n.firstChild);}
function $(id){return document.getElementById(id);}
function fmtTgl(s){var d=new Date(s.slice(0,10)+"T00:00:00Z");return HARI[d.getUTCDay()]+", "+d.getUTCDate()+" "+BULAN[d.getUTCMonth()];}
function fmtWaktu(s){if(!s)return "-";return s.slice(0,10)+" "+s.slice(11,16);}
function nowJakarta(){return new Date().toLocaleString("sv-SE",{timeZone:"Asia/Jakarta"});} // "YYYY-MM-DD HH:MM:SS"
function kelas(k){k=(k||"").toLowerCase();if(k.indexOf("sangat")>-1)return "k-sangat";if(k.indexOf("kurang")>-1)return "k-kurang";if(k.indexOf("cukup")>-1)return "k-cukup";return "k-sesuai";}
function badge(k){return el("span",{class:"badge "+kelas(k)},[k||"-"]);}
function n2(x,d){return x==null?"-":Number(x).toFixed(d==null?2:d);}
function cfgMap(rows){var m={};(rows||[]).forEach(function(r){m[r.kunci]=r.nilai;});return m;}
function jamJendela(m){var a=parseInt(m.jemur_mulai,10),b=parseInt(m.jemur_selesai,10);return [isNaN(a)?8:a,isNaN(b)?16:b];}

// tema
var tema=null;try{tema=localStorage.getItem("tema");}catch(e){}
if(tema)document.documentElement.setAttribute("data-theme",tema);
function pasangTema(){var b=$("tema");if(!b)return;b.addEventListener("click",function(){
 var cur=document.documentElement.getAttribute("data-theme")||(matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light");
 var nx=cur==="dark"?"light":"dark";document.documentElement.setAttribute("data-theme",nx);try{localStorage.setItem("tema",nx);}catch(e){}});}


var NS="http://www.w3.org/2000/svg";
function sv(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e;}
function sun(g,cx,cy,r,ray){g.appendChild(sv("circle",{cx:cx,cy:cy,r:r,fill:"#f5a623"}));
 for(var i=0;i<8;i++){var a=i*Math.PI/4;g.appendChild(sv("line",{x1:cx+Math.cos(a)*(r+3),y1:cy+Math.sin(a)*(r+3),x2:cx+Math.cos(a)*(r+ray),y2:cy+Math.sin(a)*(r+ray),stroke:"#f5a623","stroke-width":2.5,"stroke-linecap":"round"}));}}
function cloud(g,fill){g.appendChild(sv("path",{d:"M14 38h21a8.5 8.5 0 0 0 .8-17A11.5 11.5 0 0 0 13.6 23 7.4 7.4 0 0 0 14 38z",fill:fill}));}
function ikon(k,px){var s=sv("svg",{viewBox:"0 0 48 48",width:px||48,height:px||48,"class":"ic","aria-hidden":"true"});
 if(k==="cerah"){sun(s,24,24,9,5);}
 else if(k==="cerah berawan"){sun(s,18,17,7,4);cloud(s,"#dfe7ef");}
 else if(k==="berawan"){cloud(s,"#9fb3c8");}
 else{cloud(s,k==="hujan"?"#6b7f95":"#8a9db2");var n=k==="hujan"?3:2;for(var i=0;i<n;i++){var x=18+i*8;s.appendChild(sv("line",{x1:x,y1:40,x2:x-2,y2:46,stroke:"#3b82b6","stroke-width":2.5,"stroke-linecap":"round"}));}}
 return s;}
function kondisi(awan,prob,mm,harian){
 var lebat=harian?10:2,ringan=harian?1:0.2;
 if(mm>=lebat)return "hujan";if(mm>=ringan)return "hujan ringan";
 if(awan==null)return prob>=60?"berawan":"cerah berawan";
 if(awan<25)return "cerah";if(awan<60)return "cerah berawan";return "berawan";}
function judul(k){return k.charAt(0).toUpperCase()+k.slice(1);}
function kondisiHari(t,jam,h){var r=jam.filter(function(x){var s=String(x.waktu);if(s.slice(0,10)!==t)return false;var hh=parseInt(s.slice(11,13),10);return hh>=6&&hh<=18;});
 var aw=r.filter(function(x){return x.tutupan_awan!=null;}),av=aw.length?aw.reduce(function(a,x){return a+Number(x.tutupan_awan);},0)/aw.length:null;
 return kondisi(av,h.prob_hujan_maks||0,h.curah_hujan_total||0,true);}
function kartuKini(jam,harian,lok){var box=$("kini");if(!box)return;clear(box);var now=nowJakarta(),t=now.slice(0,10),hh=now.slice(11,13);
 var r=jam.filter(function(x){var s=String(x.waktu);return s.slice(0,10)===t&&s.slice(11,13)===hh;})[0];if(!r){box.appendChild(el("span",{},["Data cuaca saat ini belum tersedia."]));return;}
 var k=kondisi(r.tutupan_awan,r.prob_hujan||0,r.curah_hujan||0);var ic=ikon(k,72);ic.style.margin="0";box.appendChild(ic);
 box.appendChild(el("div",{},[el("div",{class:"big"},[Math.round(r.suhu)+"°C"]),el("div",{class:"lab"},[judul(k)]),el("div",{},["Heler Haji Hamzah, IV Koto Hilie"])]));
 box.appendChild(el("div",{class:"st"},[el("span",{},["Kelembapan"]),el("b",{},[Math.round(r.kelembapan)+"%"]),el("span",{},["Peluang hujan"]),el("b",{},[Math.round(r.prob_hujan||0)+"%"]),el("span",{},["Tutupan awan"]),el("b",{},[r.tutupan_awan==null?"-":Math.round(r.tutupan_awan)+"%"])]));
 if(lok&&lok.lintang!=null&&lok.bujur!=null){var st=box.querySelector(".st"),w=el("b",{},["…"]),p=el("b",{},["…"]);
  st.appendChild(el("span",{},["Angin"]));st.appendChild(w);st.appendChild(el("span",{},["Tekanan udara"]));st.appendChild(p);
  fetch("https://api.open-meteo.com/v1/forecast?latitude="+encodeURIComponent(lok.lintang)+"&longitude="+encodeURIComponent(lok.bujur)+"&current=wind_speed_10m,surface_pressure&wind_speed_unit=kmh&timezone=Asia%2FJakarta")
   .then(function(x){return x.json();}).then(function(o){var c=o.current||{};w.textContent=c.wind_speed_10m!=null?Math.round(c.wind_speed_10m)+" km/jam":"-";p.textContent=c.surface_pressure!=null?Math.round(c.surface_pressure)+" hPa":"-";})
   .catch(function(){w.textContent="-";p.textContent="-";});}}
function stripHari(saw,harian,jam){var box=$("prak");if(!box)return;clear(box);
 saw.forEach(function(r){var h=harian.filter(function(x){return x.tanggal===r.tanggal;})[0]||{};var k=kondisiHari(r.tanggal,jam,h);
  box.appendChild(el("div",{class:"it"},[el("div",{class:"muted"},[fmtTgl(r.tanggal)]),ikon(k,44),el("b",{},[h.suhu_maks!=null?Math.round(h.suhu_maks)+"°C":"-"]),el("div",{class:"muted"},[judul(k)])]));});}
function peringatanLive(jam,aturan,m){
 var now=nowJakarta(),tgl=now.slice(0,10),h=parseInt(now.slice(11,13),10),w=jamJendela(m),hasil=[];
 var aktif=(aturan||[]).filter(function(a){return a.aktif;});
 (jam||[]).forEach(function(r){var t=String(r.waktu);if(t.slice(0,10)!==tgl)return;var hh=parseInt(t.slice(11,13),10);
  if(hh<h||hh<w[0]||hh>=w[1])return;
  aktif.forEach(function(a){if(r.prob_hujan!=null&&Number(r.prob_hujan)>=Number(a.ambang_prob_hujan))hasil.push({jam:hh,prob:r.prob_hujan,mm:r.curah_hujan,aturan:a.nama});});});
 return hasil;}

async function muatDasar(){
 var q=await Promise.all([sb.from("pengaturan").select("kunci,nilai"),sb.from("aturan_peringatan").select("*").order("id"),sb.from("lokasi_heler").select("*").limit(1)]);
 return {m:cfgMap(q[0].data),aturan:q[1].data||[],lok:(q[2].data||[])[0]||null,err:q[0].error||q[1].error||q[2].error};}

function banner(box,hasil){clear(box);box.className="banner"+(hasil.length?" warn":"");
 if(!hasil.length){box.appendChild(el("strong",{},["Tidak ada peringatan dini saat ini"]));box.appendChild(el("span",{class:"muted"},["Sisa jam penjemuran hari ini belum melewati ambang peluang hujan."]));return;}
 var jamList=hasil.map(function(x){return String(x.jam).padStart(2,"0")+":00 ("+Math.round(x.prob)+"%)";}).join(", ");
 box.appendChild(el("strong",{},["⚠ Peringatan dini: potensi hujan saat penjemuran"]));
 box.appendChild(el("span",{},["Jam berisiko: "+jamList+". Pertimbangkan menunda atau menutup hasil tani."]));}

var charts=[];
function gambar(id,cfg){var c=$(id);if(!c||!window.Chart)return;charts.push(new Chart(c,cfg));}
var bayang={id:"bayang",beforeDatasetsDraw:function(ch,a,o){if(!o||o.a==null)return;var x=ch.scales.x,y=ch.chartArea,c=ch.ctx;
 var x1=x.getPixelForValue(o.a),x2=x.getPixelForValue(o.b);c.save();c.fillStyle="rgba(63,174,122,.15)";c.fillRect(x1,y.top,x2-x1,y.bottom-y.top);c.restore();}};

async function beranda(){
 var d=await muatDasar(),st=$("status");
 var q=await Promise.all([sb.from("hasil_saw").select("*").order("tanggal"),sb.from("prakiraan_harian").select("*").order("tanggal"),sb.from("prakiraan_jam").select("*").order("waktu"),sb.from("kriteria_saw").select("*").order("kode")]);
 if(q[0].error||d.err){st.textContent="Gagal memuat data. Periksa konfigurasi atau koneksi.";st.className="msg err";return;}
 var saw=q[0].data||[],harian=q[1].data||[],jam=q[2].data||[],kr=q[3].data||[];
 var today=nowJakarta().slice(0,10);saw=saw.filter(function(r){return r.tanggal>=today;}).slice(0,7);
 banner($("banner"),peringatanLive(jam,d.aturan,d.m));
 kartuKini(jam,harian,d.lok);
 if(!saw.length){st.textContent="Belum ada hasil perhitungan. Tunggu pembaruan otomatis berikutnya.";return;}
 st.textContent="Dihitung pada "+fmtWaktu(saw[0].dihitung_pada)+" (data Open-Meteo).";
 stripHari(saw,harian,jam);
 var best=saw.filter(function(r){return r.peringkat===1;})[0]||saw[0];
 var layak=saw.filter(function(r){return (r.kategori||"").toLowerCase().indexOf("kurang")<0;});
 var pil=layak.length?layak.sort(function(a,b){return a.peringkat-b.peringkat;})[0]:null;
 if(pil){best=pil;$("tbLabel").textContent="Hari penjemuran terbaik (7 hari ke depan)";$("terbaik").textContent=fmtTgl(best.tanggal)+" — skor "+n2(best.skor,3)+" ("+(best.kategori||"-")+")";}
 else{$("tbLabel").textContent="Belum ada hari yang layak untuk menjemur. Hari yang relatif paling baik:";$("terbaik").textContent=fmtTgl(best.tanggal)+" — skor "+n2(best.skor,3)+" (tetap "+(best.kategori||"kurang sesuai")+")";}
 var sudahBest=!!pil;
 var box=$("hari");clear(box);var sel=best.tanggal;
 function pilih(t){sel=t;Array.prototype.forEach.call(box.children,function(b){b.setAttribute("aria-pressed",b.dataset.t===t?"true":"false");});detail(t);}
 saw.forEach(function(r){var b=el("button",{class:"day"+(sudahBest&&r.tanggal===best.tanggal?" best":""),"aria-pressed":"false","data-t":r.tanggal},[
  el("div",{class:"tgl"},[fmtTgl(r.tanggal)]),el("div",{class:"skor"},[n2(r.skor,3)]),badge(r.kategori),el("div",{class:"muted"},["Peringkat "+r.peringkat])]);
  b.addEventListener("click",function(){pilih(r.tanggal);});box.appendChild(b);});
 function detail(t){
  var r=saw.filter(function(x){return x.tanggal===t;})[0],h=harian.filter(function(x){return x.tanggal===t;})[0]||{};
  $("jdl").textContent="Detail "+fmtTgl(t);$("cat").textContent=r.catatan||"";
  var tb=$("tbk");clear(tb);var bobot={};kr.forEach(function(k){bobot[k.kode]=k.bobot;});
  [["C1","Probabilitas hujan maks (%)",h.prob_hujan_maks,r.c1,r.n1],["C2","Curah hujan total (mm)",h.curah_hujan_total,r.c2,r.n2],["C3","Kelembapan rata-rata (%)",h.kelembapan_rata,r.c3,r.n3],["C4","Suhu (°C)",h.suhu_maks!=null?n2(h.suhu_min,1)+"–"+n2(h.suhu_maks,1):null,r.c4,r.n4]].forEach(function(x){
   tb.appendChild(el("tr",{},[el("td",{},[x[0]+" "+x[1]]),el("td",{},[typeof x[2]==="string"?x[2]:n2(x[2],1)]),el("td",{},[n2(x[4],3)]),el("td",{},[bobot[x[0]]!=null?n2(bobot[x[0]],2):"-"])]));});
  var w=jamJendela(d.m),js=jam.filter(function(x){return String(x.waktu).slice(0,10)===t;});
  charts.forEach(function(c){c.destroy();});charts=[];
  var lab=js.map(function(x){return String(x.waktu).slice(11,13);});
  var opt=function(extra){return {responsive:true,maintainAspectRatio:false,plugins:{bayang:{a:lab.indexOf(String(w[0]).padStart(2,"0")),b:lab.indexOf(String(w[1]).padStart(2,"0"))},legend:{position:"bottom"}},scales:extra};};
  gambar("cHujan",{type:"bar",plugins:[bayang],data:{labels:lab,datasets:[{label:"Probabilitas hujan (%)",data:js.map(function(x){return x.prob_hujan;}),backgroundColor:"#3b82b6",yAxisID:"y"},{label:"Curah hujan (mm)",type:"line",data:js.map(function(x){return x.curah_hujan;}),borderColor:"#b83a3a",yAxisID:"y1"}]},options:opt({y:{min:0,max:100,title:{display:true,text:"%"}},y1:{position:"right",min:0,grid:{drawOnChartArea:false},title:{display:true,text:"mm"}}})});
  gambar("cSuhu",{type:"line",plugins:[bayang],data:{labels:lab,datasets:[{label:"Suhu (°C)",data:js.map(function(x){return x.suhu;}),borderColor:"#b7791f",yAxisID:"y"},{label:"Kelembapan (%)",data:js.map(function(x){return x.kelembapan;}),borderColor:"#3b82b6",yAxisID:"y1"}]},options:opt({y:{title:{display:true,text:"°C"}},y1:{position:"right",grid:{drawOnChartArea:false},title:{display:true,text:"%"}}})});
 }
 pilih(best.tanggal);}

async function peringatan(){
 var d=await muatDasar();
 var q=await Promise.all([sb.from("prakiraan_jam").select("*").order("waktu"),sb.from("riwayat_peringatan").select("*").order("dibuat_pada",{ascending:false}).limit(30)]);
 banner($("banner"),peringatanLive(q[0].data,d.aturan,d.m));
 var ar=$("aturan");clear(ar);d.aturan.forEach(function(a){ar.appendChild(el("tr",{},[el("td",{},[a.nama]),el("td",{},[String(a.ambang_prob_hujan)+"%"]),el("td",{},[a.aktif?"Aktif":"Nonaktif"])]));});
 var tb=$("riwayat");clear(tb);var rows=q[1].data||[];
 if(!rows.length)tb.appendChild(el("tr",{},[el("td",{colspan:"4"},["Belum ada riwayat peringatan."])]));
 rows.forEach(function(r){tb.appendChild(el("tr",{},[el("td",{},[fmtWaktu(r.dibuat_pada)]),el("td",{},[r.tanggal_target?fmtTgl(r.tanggal_target):"-"]),el("td",{},[r.saluran||"-"]),el("td",{},[(r.status||"-")+" — "+(r.pesan||"")])]));});}

function pesan(id,t,ok){var m=$(id);m.textContent=t;m.className="msg "+(ok?"ok":"err");}
function normNomor(s){var n=String(s).replace(/[^\d+]/g,"").replace(/^\+/,"");if(n.indexOf("0")===0)n="62"+n.slice(1);return /^62\d{8,13}$/.test(n)?n:null;}

async function pengaturan(){
 var sess=(await sb.auth.getSession()).data.session;
 var lg=$("login"),ad=$("admin");
 function tampil(s){lg.hidden=!!s;ad.hidden=!s;if(s){muatAdmin();$("user").textContent=s.user.email;}}
 tampil(sess);
 $("formLogin").addEventListener("submit",async function(e){e.preventDefault();var r=await sb.auth.signInWithPassword({email:$("em").value.trim(),password:$("pw").value});
  if(r.error){pesan("msgLogin","Login gagal. Periksa email dan kata sandi.",false);return;}$("pw").value="";tampil(r.data.session);});
 $("keluar").addEventListener("click",async function(){await sb.auth.signOut();tampil(null);});
 async function muatAdmin(){
  var q=await Promise.all([sb.from("pengaturan").select("kunci,nilai").order("kunci"),sb.from("kriteria_saw").select("*").order("kode"),sb.from("aturan_peringatan").select("*").order("id"),sb.from("pengguna_notifikasi").select("*").order("id")]);
  var p=$("fPeng");clear(p);(q[0].data||[]).forEach(function(r){p.appendChild(el("label",{"for":"p_"+r.kunci},[r.kunci]));p.appendChild(el("input",{id:"p_"+r.kunci,"data-k":r.kunci,value:r.nilai==null?"":String(r.nilai)}));});
  var k=$("fKrit");clear(k);(q[1].data||[]).forEach(function(r){k.appendChild(el("label",{"for":"k_"+r.kode},[r.kode]));k.appendChild(el("input",{id:"k_"+r.kode,"data-k":r.kode,type:"number",step:"0.01",min:"0",max:"1",value:String(r.bobot)}));});
  var a=$("fAtur");clear(a);(q[2].data||[]).forEach(function(r){var cb=el("input",{type:"checkbox","data-a":r.id,"data-f":"aktif"});cb.checked=!!r.aktif;
   a.appendChild(el("div",{class:"row"},[el("span",{},[r.nama]),el("input",{type:"number",min:"0",max:"100","data-a":r.id,"data-f":"ambang",value:String(r.ambang_prob_hujan),style:"max-width:90px"}),el("label",{},[cb," aktif"])]));});
  var u=$("tbUser");clear(u);(q[3].data||[]).forEach(function(r){var bt=el("button",{class:"danger",type:"button"},["Hapus"]);
   bt.addEventListener("click",async function(){if(!confirm("Hapus penerima "+r.nama+"?"))return;var x=await sb.from("pengguna_notifikasi").delete().eq("id",r.id);if(x.error)pesan("msgUser","Gagal menghapus.",false);else muatAdmin();});
   u.appendChild(el("tr",{},[el("td",{},[r.nama]),el("td",{},[r.nomor_wa]),el("td",{},[r.aktif?"Aktif":"Nonaktif"]),el("td",{},[bt])]));});}
 $("simPeng").addEventListener("click",async function(){
  var v={};Array.prototype.forEach.call($("fPeng").querySelectorAll("input"),function(i){v[i.dataset.k]=i.value.trim();});
  if(v.jemur_mulai!=null&&v.jemur_selesai!=null&&parseInt(v.jemur_mulai,10)>=parseInt(v.jemur_selesai,10)){pesan("msgPeng","Jam mulai harus lebih kecil dari jam selesai.",false);return;}
  if(v.suhu_ideal_min!=null&&v.suhu_ideal_maks!=null&&parseFloat(v.suhu_ideal_min)>=parseFloat(v.suhu_ideal_maks)){pesan("msgPeng","Suhu minimum harus lebih kecil dari maksimum.",false);return;}
  for(var key in v){var r=await sb.from("pengaturan").update({nilai:v[key]}).eq("kunci",key);if(r.error){pesan("msgPeng","Gagal menyimpan "+key+".",false);return;}}
  pesan("msgPeng","Pengaturan tersimpan.",true);});
 $("simKrit").addEventListener("click",async function(){
  var is=$("fKrit").querySelectorAll("input"),sum=0;Array.prototype.forEach.call(is,function(i){sum+=parseFloat(i.value)||0;});
  if(Math.abs(sum-1)>0.001){pesan("msgKrit","Jumlah bobot harus 1,00 (sekarang "+sum.toFixed(2)+").",false);return;}
  for(var i=0;i<is.length;i++){var r=await sb.from("kriteria_saw").update({bobot:parseFloat(is[i].value)}).eq("kode",is[i].dataset.k);if(r.error){pesan("msgKrit","Gagal menyimpan.",false);return;}}
  pesan("msgKrit","Bobot tersimpan. Berlaku pada perhitungan berikutnya.",true);});
 $("simAtur").addEventListener("click",async function(){
  var ids={};Array.prototype.forEach.call($("fAtur").querySelectorAll("[data-a]"),function(i){var id=i.dataset.a;ids[id]=ids[id]||{};if(i.dataset.f==="aktif")ids[id].aktif=i.checked;else ids[id].ambang_prob_hujan=parseFloat(i.value);});
  for(var id in ids){if(!(ids[id].ambang_prob_hujan>=0&&ids[id].ambang_prob_hujan<=100)){pesan("msgAtur","Ambang harus 0–100.",false);return;}
   var r=await sb.from("aturan_peringatan").update(ids[id]).eq("id",id);if(r.error){pesan("msgAtur","Gagal menyimpan.",false);return;}}
  pesan("msgAtur","Aturan tersimpan.",true);});
 $("formUser").addEventListener("submit",async function(e){e.preventDefault();
  var no=normNomor($("uNo").value);if(!no){pesan("msgUser","Nomor WhatsApp tidak valid (contoh 0812… atau 62812…).",false);return;}
  if(!$("uSetuju").checked){pesan("msgUser","Centang persetujuan menerima notifikasi terlebih dahulu.",false);return;}
  var r=await sb.from("pengguna_notifikasi").insert({nama:$("uNama").value.trim(),nomor_wa:no,aktif:true,persetujuan_pada:new Date().toISOString()});
  if(r.error){pesan("msgUser","Gagal menambah penerima.",false);return;}$("formUser").reset();pesan("msgUser","Penerima ditambahkan.",true);muatAdmin();});}

document.addEventListener("DOMContentLoaded",function(){
 pasangTema();var p=document.body.dataset.page;
 var f={beranda:beranda,peringatan:peringatan,pengaturan:pengaturan}[p];
 if(f)f().catch(function(e){var s=$("status")||$("banner");if(s){s.textContent="Terjadi kesalahan memuat halaman.";}console.error(e);});});
})();
