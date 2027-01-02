/* Animasi halaman login: toko yang suasananya mengikuti jam perangkat.
   Latar berupa gambar HD (toko-*.webp), tokoh dan benda bergerak digambar sebagai SVG di atasnya.
   Toko tutup jam 22.00 (pemilik mengunci pintu) dan buka lagi jam 04.00. Tambahkan ?jam=21:59 di alamat untuk mencoba. */
(function () {
'use strict';
var auth = document.getElementById('auth'), stage = document.getElementById('stage');
if (!auth || !stage) return;
var tenang = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
var hemat = !!((navigator.connection && navigator.connection.saveData) || (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2));
/* ---- bentuk tokoh, motor, kucing, burung ---- */
const R=(x,y,w,h,f,rx=0,a='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${a}/>`;
const C=(x,y,r,f,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${a}/>`;
const E=(x,y,rx,ry,f,a='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${a}/>`;
const P=(d,f,a='')=>`<path d="${d}" fill="${f}" ${a}/>`;
const L=(d,c,w,a='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${a}/>`;
const T=(x,y,s,t,f,a='')=>`<text x="${x}" y="${y}" font-size="${s}" font-family="Inter,'Segoe UI',Arial,sans-serif" font-weight="800" text-anchor="middle" fill="${f}" ${a}>${t}</text>`;
const lg=(id,stops,x2=0,y2=1)=>`<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((s,i)=>`<stop offset="${s[1]??i/(stops.length-1)}" stop-color="${s[0]}" stop-opacity="${s[2]??1}"/>`).join('')}</linearGradient>`;
const rg=(id,stops,cx='.35',cy='.3',r='.75')=>`<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map((s,i)=>`<stop offset="${s[1]??i/(stops.length-1)}" stop-color="${s[0]}" stop-opacity="${s[2]??1}"/>`).join('')}</radialGradient>`;
const shadow=(x,y,rx,ry,o=.35)=>E(x,y,rx,ry,'url(#bayang)',`opacity="${Math.min(1,o*1.5)}"`);
function defs(){return '<defs>'+
 rg('bayang',[['#000',0,.6],['#000',1,0]],'.5','.5','.5')+
 lg('front',[['#fff1d8'],['#efd3a6']])+lg('side',[['#1e2b55'],['#121a38']],1,0)+lg('roof',[['#2a4690'],['#14285a']])+
 lg('fascia',[['#2a55b4'],['#13306f']])+lg('sign',[['#3c86ff'],['#1a55c9'],['#123f9c']])+
 lg('awnR',[['#ff7a6b'],['#d83f38']])+lg('awnW',[['#ffffff'],['#e9ded0']])+
 lg('glass',[['#d9f2ff',0,.55],['#8cc4ee',.55,.22],['#ffffff',1,.08]],1,1)+lg('inside',[['#fff3d2'],['#e4b878']])+
 lg('wood',[['#c98b52'],['#8d5a30']])+lg('shade',[['#fff',0,.32],['#fff',.35,0],['#000',1,.42]],1,0)+lg('shadeV',[['#fff',0,.25],['#000',1,.3]])+rg('iris',[['#7a4a2a'],['#3a2010'],['#1a0d06']],'.5','.4','.6')+lg('dawn',[['#0f1d4a'],['#5a4a9a',.45],['#ff9a62',.85],['#ffd9a0']])+lg('metal',[['#eef3fb'],['#8b96ab'],['#dfe6f2']],1,0)+
 lg('walk',[['#dfe3ea'],['#b7bfcd']])+lg('road',[['#5b647a'],['#343b4f']])+
 rg('skin',[['#ffd2ab'],['#e9a777'],['#c47f52']])+rg('skin2',[['#e3a878'],['#b87a50'],['#8d5636']])+
 rg('leaf',[['#8be08a'],['#3fa35a'],['#1f6b3e']])+rg('fur',[['#ffc778'],['#f29a3c'],['#c66a1e']])+rg('furw',[['#ffffff'],['#f1e3d2'],['#d9c3a8']])+
 rg('glow',[['#ffe6a6',0,.95],['#ffd06b',.4,.35],['#ffd06b',1,0]],'.5','.5','.5')+
 rg('tire',[['#4a5166'],['#1b1f2e'],['#0b0d14']],'.4','.35','.65')+
 lg('bodyB',[['#5aa2ff'],['#1d5fd1'],['#0f3a8a']])+lg('helm',[['#ff8a7a'],['#d93832'],['#8d1c1c']],.4,1)+
'</defs>';}

function orangIsi(o){const sk=o.skin||'url(#skin)',w=o.walk||0;
 let g=shadow(0,3,44,9,.35);
 const kaki=(dx,ex,col)=>L(`M${dx} -86Q${dx+ex*.2} -50 ${dx+ex} -12`,col,22)+L(`M${dx+5} -84Q${dx+ex*.2+5} -50 ${dx+ex+5} -14`,'#000',7,'opacity=".2"')+P(`M${dx+ex-11} -14h17q14 2 16 10q1 5 -5 5h-28z`,'#262c3d')+P(`M${dx+ex-11} -14h17q14 2 16 10q1 5 -5 5h-28z`,'url(#shadeV)')+R(dx+ex-11,-3,33,3,'#fff',1,'opacity=".55"')+L(`M${dx+ex-6} -11h14`,'#fff',2,'opacity=".35"');
 g+=kaki(-9,-14*w,o.pants2)+kaki(9,16*w,o.pants);
 g+=L(`M-19 -142Q-36 -118 ${-30-12*w} -92`,o.shirt2,15)+C(-30-12*w,-87,8,sk);
 const body='M-26 -140q4 -18 26 -18q24 0 28 18q4 30 -2 58q-24 9 -50 0q-6 -30 -2 -58z';
 g+=P(body,o.shirt)+P(body,'url(#shade)')+L('M-8 -150q-2 40 0 72','#000',2,'opacity=".12"')+L('M10 -146q4 30 2 60','#000',2,'opacity=".1"')+L('M-19 -138q-5 24 -1 46','#fff',5,'opacity=".22"')+P('M-12 -158q12 12 24 0l-3 -6h-18z',o.collar||'#fff','opacity=".95"')+R(-26,-86,52,6,'#000',2,'opacity=".16"');
 g+=R(-7,-172,14,18,sk,5)+P('M-7 -160q7 8 14 0v-6h-14z','#000','opacity=".2"');
 g+=E(0,-188,26,28,sk)+E(0,-188,26,28,'url(#shadeV)','opacity=".55"')+E(-24,-187,5.5,8,sk)+E(24,-187,5.5,8,sk)+E(-24,-187,2.4,4.4,'#b4714a','opacity=".5"');
 g+=o.long?P('M-31 -186q-7 -44 32 -44q38 0 30 42q7 26 -6 36q-4 -18 -5 -42q-18 4 -34 -10q-2 14 -10 24q4 20 -8 24q4 -14 3 -28z',o.hair):P('M-28 -190q-4 -36 29 -36q35 0 28 40q-6 -13 -8 -20q-16 10 -39 2q-2 10 -10 14z',o.hair);
 g+=P('M-16 -214q14 -9 30 -1q-16 -3 -30 1z','#fff','opacity=".28"')+L('M-12 -208q12 -6 24 0','#fff',2,'opacity=".18"');
 g+=E(3,-188,5,5.4,'#fff')+E(17,-188,5,5.4,'#fff')+C(4.6,-188,3.4,'url(#iris)')+C(18.6,-188,3.4,'url(#iris)')+C(5.4,-189.2,1.1,'#fff')+C(19.4,-189.2,1.1,'#fff')+L('M-1 -197q5 -4 10 -1M12 -198q6 -3 11 1','#2a170e',2.6)+L('M-2 -192q5 -3 10 -1M11 -193q5 -2 11 1','#000',1.4,'opacity=".4"');
 g+=P('M11 -186q4 8 -1 10q4 1 7 -1','none','stroke="#a4603c" stroke-width="2" stroke-linecap="round" fill="none"')+E(-6,-180,6,3.5,'#ff8a7a','opacity=".38"')+E(22,-181,5,3.3,'#ff8a7a','opacity=".38"')+P('M1 -174q9 6 18 0q-2 7 -9 7q-7 0 -9 -7z','#9c3a3a')+L('M2 -174q8 2 16 0','#5a1c1c',1.4,'opacity=".6"');
 g+=L(`M20 -142Q38 -122 ${o.bag?34:30+12*w} ${o.bag?-98:-92}`,o.shirt,15)+C(o.bag?34:30+12*w,o.bag?-93:-87,8,sk);
 if(o.bag)g+=L('M22 -90q12 -20 25 0','#8a5a36',4)+P('M14 -90h42l-4 50h-34z','#d7ad74')+P('M44 -90h12l-4 50h-9z','#a97d48')+E(26,-94,9,12,'#5cc067')+C(40,-94,9,'#ff5c50')+R(16,-74,34,3,'#fff',1,'opacity=".5"');
 return g;}

function roda(x,y){let sp='';for(let i=0;i<6;i++){const a=i*Math.PI/3;sp+=L(`M${x} ${y}L${x+Math.cos(a)*22} ${y+Math.sin(a)*22}`,'#cfd8ea',3.5);}
 return C(x,y,40,'url(#tire)')+C(x,y,26,'url(#metal)')+C(x,y,20,'#2b3145')+`<g class="sp" data-x="${x}" data-y="${y}">${sp}${C(x+15,y,3,'#ff5a4d')}${C(x,y,7,'url(#metal)')}</g>`+L(`M${x-31} ${y-16}a35 35 0 0 1 22 -18`,'#fff',3,'opacity=".25"');}
function motorIsi(rider){let g=shadow(0,42,120,14,.45)+roda(-72,0)+roda(78,0);
 g+=L('M-72 0L-10 6','#6b758c',9)+R(-52,14,50,9,'url(#metal)',4);
 g+=L('M78 0L54 -70','url(#metal)',10)+P('M50 -14q10 -30 30 -30q22 2 28 24q-14 -8 -30 -8q-16 2 -28 14z','url(#bodyB)');
 g+=P('M-112 -38q24 -28 66 -26l34 6q14 2 18 22l6 20h30l18 -66q8 -14 20 -6l-8 62q-6 36 -34 38h-68q-14 -30 -40 -30q-22 0 -36 14q-12 -10 -6 -34z','url(#bodyB)');
 g+=P('M-108 -40q24 -24 62 -22l34 6','none','stroke="#fff" stroke-width="5" opacity=".45" stroke-linecap="round"')+P('M-100 -62q30 -18 78 -8q12 4 12 14h-92z','#1c2133')+L('M-96 -62q30 -12 70 -4','#fff',3,'opacity=".25"')+R(-118,-46,12,16,'#ff5a4d',5)+L('M52 -72l-10 -22h-20','#20263a',9)+E(62,-70,13,16,'#fff4c4','transform="rotate(18 62 -70)"')+E(60,-74,5,7,'#fff');
 /* pengendara */
 if(rider){g+=L('M-46 -66L6 -56L18 -8','#2e3a5c',24)+P('M8 -14h20q14 2 14 12h-34z','#232838');
 g+=P('M-70 -66q-6 -62 24 -80q26 -10 34 14q8 30 -8 66q-26 10 -50 0z','#f3a33a')+P('M-26 -148q18 8 14 36q-2 26 -12 46h-10q16 -44 8 -82z','#000','opacity=".15"')+L('M-56 -130q-8 26 -6 52','#fff',5,'opacity=".3"');
 g+=L('M-30 -126Q4 -100 30 -96','#f3a33a',16)+C(34,-95,8.5,'url(#skin)');
 g+=C(-24,-168,24,'url(#skin)')+P('M-55 -166q-6 -44 32 -44q36 2 34 36l-22 -2q-16 0 -20 22q-16 4 -24 -12z','url(#helm)')+P('M-3 -184q14 4 14 16l-22 -2q0 -10 8 -14z','#8fd0ff','opacity=".8"')+L('M-46 -194q12 -14 32 -10','#fff',4,'opacity=".5"')+E(-8,-166,3,4,'#2a1a12')+L('M-16 -155q6 5 12 0','#8a2f2f',2.6);}
 return g;}

function kucingIsi(tidur){let g=shadow(0,4,62,10,.4);
 if(tidur){g+=P('M-58 -4q-6 -48 44 -52q54 -4 66 30q6 26 -30 28h-66q-12 0 -14 -6z','url(#fur)');
  for(const a of [-6,14,34])g+=L(`M${a} -53q8 10 6 22`,'#b85c14',6,'opacity=".75"');
  g+=L('M50 -10q6 16 -30 12h-44','#e8882c',15)+C(-36,-28,27,'url(#fur)')+P('M-58 -42l2 -24l20 15zM-28 -53l20 -11l-1 25z','url(#fur)')+P('M-53 -46l1 -11l9 8zM-23 -51l9 -5l0 11z','#ff9d9d')+E(-36,-19,15,10,'url(#furw)')+L('M-52 -30q6 5 12 0M-32 -30q6 5 12 0','#3a2010',3)+P('M-40 -23h8l-4 5z','#e06c72')+L('M-52 -19l-18 -2M-52 -15l-17 4M-20 -19l18 -2M-20 -15l17 4','#fff',1.4,'opacity=".9"');
  g+='<g class="zz">'+T(-6,-78,22,'z','#dfe8ff')+T(12,-98,30,'Z','#dfe8ff')+'</g>';}
 else{g+='<g class="ekor">'+L('M26 -10q50 6 44 -34q-3 -18 10 -22','#e8882c',14)+'</g>'+P('M-32 0q-10 -62 28 -82q40 4 38 50q6 28 -10 32z','url(#fur)');
  for(const a of [0,14,28])g+=L(`M26 ${-56+a}q-10 2 -16 8`,'#b85c14',5,'opacity=".7"');
  g+=E(-6,-30,15,30,'url(#furw)')+R(-22,-22,12,24,'url(#fur)',6)+R(0,-22,12,24,'url(#fur)',6)+E(-16,2,10,6,'url(#furw)')+E(6,2,10,6,'url(#furw)');
  g+=P('M-34 -108l0 -34l28 20zM2 -124l28 -18l-1 36z','url(#fur)')+P('M-29 -113l0 -19l15 11zM9 -121l16 -11l-1 21z','#ff9d9d')+E(-4,-101,36,31,'url(#fur)')+L('M-12 -130v10M-3 -132v13M6 -130v10','#b85c14',4)+E(-4,-88,19,13,'url(#furw)');
  for(const ex of [-18,11])g+=E(ex,-104,8.5,10,'#b7e04a')+E(ex,-104,4,9,'#17200c')+C(ex+3,-108,2.8,'#fff');
  g+='<g class="kd" opacity="0">'+E(-18,-104,10,11,'#f5a64a')+E(11,-104,10,11,'#f5a64a')+L('M-25 -104q7 4 14 0M4 -104q7 4 14 0','#3a2010',3)+'</g>';
  g+=P('M-9 -93h11l-5.5 6z','#e06c72')+L('M-3.5 -87q-4 7 -10 3M-3.5 -87q4 7 10 3','#7a3a1a',2)+L('M-20 -89l-30 -6M-20 -85l-29 4M12 -89l30 -6M12 -85l29 4','#fff',1.6)+R(-26,-74,44,8,'#e4443a',4)+C(-4,-64,6,'#ffd54a');}
 return g;}

function burungIsi(k,gelap){const f=gelap?'#1c2440':'#2d3b5e';const up=k>0;let g=E(0,0,17,6.5,f)+P('M15 -2q9 -4 13 2q-7 1 -13 3z',f)+P('M-16 0l-16 -3l4 6z',f)+C(14,-3,5,f)+P('M19 -3l6 2l-6 2z','#f0a030');
 g+=up?P('M-4 -3Q-16 -32 -40 -38Q-22 -22 -14 0z',f)+P('M2 -3Q-4 -30 -22 -46Q-6 -26 8 0z',f,'opacity=".85"'):P('M-4 3Q-18 24 -42 24Q-24 12 -12 -2z',f)+P('M2 3Q-6 26 -26 34Q-10 16 6 -2z',f,'opacity=".85"');
 return g;}

/* ================= tampilan dan gerak ================= */
var NS = 'http://www.w3.org/2000/svg', P_SIKLUS = 52;
var SAPA = { subuh: 'Selamat pagi! Toko baru buka.', pagi: 'Selamat pagi! Toko siap dibuka.', siang: 'Selamat siang! Semoga dagangan laris.', sore: 'Selamat sore! Waktunya cek penjualan.', malam: 'Selamat malam! Jangan lupa tutup kasir.' };
var TUTUPTXT = 'Waktunya istirahat. Toko buka lagi jam 04.00.';
var NAMA_JAM = { pagi: 'Pagi', siang: 'Siang', sore: 'Sore', malam: 'Malam' };
var KARAKTER = {
  A: { shirt: '#9a6ee0', shirt2: '#704bb4', pants: '#2f3f6b', pants2: '#243155', hair: '#4a2a1c', long: true },
  B: { shirt: '#23b08a', shirt2: '#178266', pants: '#4a5673', pants2: '#3a445e', hair: '#1c1512', skin: 'url(#skin2)' },
  D: { shirt: '#f0648c', shirt2: '#c24468', pants: '#3b4a63', pants2: '#2d3a50', hair: '#2a1a12', long: true },
  E: { shirt: '#e4574f', shirt2: '#b63a34', pants: '#2f3b52', pants2: '#232d40', hair: '#3a2418', skin: 'url(#skin2)' },
  R: { shirt: '#f3a33a', shirt2: '#c47d1c', pants: '#2e3a5c', pants2: '#232d48', hair: '#1c1512' },
  F: { shirt: '#3aa7d9', shirt2: '#2579a3', pants: '#50586f', pants2: '#3f465a', hair: '#2a1a12', long: true },
  O: { shirt: '#2d72e6', shirt2: '#1c4fae', pants: '#2a3558', pants2: '#1f2948', hair: '#2a1a12', skin: 'url(#skin2)', collar: '#dfe9ff' }
};
var KUNCI = L('M30 -88l22 -6', '#d9a520', 4) + C(27, -87, 5.5, 'none', 'stroke="#d9a520" stroke-width="3.5"') + L('M44 -92v7M50 -93v6', '#d9a520', 3);
function sm(x) { x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }
function sc(y) { return 1.04 + (y - 806) * .0006; }
function langkah(d) { return Math.floor(d / 20) % 2 ? 1 : 2; }

/* ----- satu orang: enam pose (berdiri, langkah A, langkah B; tanpa dan dengan tas) ----- */
function Aktor(induk) { this.g = document.createElementNS(NS, 'g'); this.g.style.display = 'none'; induk.appendChild(this.g); this.k = ''; this.cur = -1; this.u = false; this.vis = false; this.ps = null; this.ky = null; }
Aktor.prototype.karakter = function (k) {
  if (this.k === k) return; this.k = k; var h = '', b, w, ws = [0, .9, -.9];
  for (b = 0; b < 2; b++) for (w = 0; w < 3; w++) { var o = {}, s; for (s in KARAKTER[k]) o[s] = KARAKTER[k][s]; o.walk = ws[w]; o.bag = b; h += '<g style="display:none">' + orangIsi(o) + '</g>'; }
  this.g.innerHTML = h + '<g style="display:none">' + KUNCI + '</g>'; this.ps = this.g.children; this.ky = this.ps[6]; this.cur = -1;
};
Aktor.prototype.set = function (x, y, mul, flip, pose, tas, alpha, kunci) {
  this.u = true; var i = (tas ? 3 : 0) + pose;
  if (i !== this.cur) { if (this.cur >= 0) this.ps[this.cur].style.display = 'none'; this.ps[i].style.display = ''; this.cur = i; }
  var s = sc(y) * mul;
  this.g.setAttribute('transform', 'translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + (s * flip).toFixed(3) + ' ' + s.toFixed(3) + ')');
  if (alpha < .99) this.g.setAttribute('opacity', alpha.toFixed(2)); else this.g.removeAttribute('opacity');
  this.ky.style.display = kunci ? '' : 'none'; this.tampil(true);
};
Aktor.prototype.tampil = function (v) { if (v !== this.vis) { this.g.style.display = v ? '' : 'none'; this.vis = v; } };

function susun() {
  var i, s = '<svg class="toko-svg" xmlns="http://www.w3.org/2000/svg" viewBox="200 150 1160 850" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' + defs() +
    '<defs><linearGradient id="gLamp" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff4c4" stop-opacity=".8"/><stop offset="1" stop-color="#fff4c4" stop-opacity="0"/></linearGradient>' +
    '<clipPath id="cKas"><rect x="425" y="509" width="236" height="174"/></clipPath><clipPath id="cWK"><rect x="425" y="509" width="236" height="174"/></clipPath><clipPath id="cWN"><rect x="899" y="509" width="236" height="174"/></clipPath><clipPath id="cPt"><rect x="710" y="492" width="140" height="270"/></clipPath></defs>';
  /* bintang berkelip */
  s += '<g id="bintang">';
  var pos = [[250, 190], [330, 260], [420, 180], [290, 340], [360, 400], [470, 200], [560, 170], [700, 172], [860, 168], [980, 176], [1100, 172], [1190, 190], [1260, 230], [1300, 330], [1230, 400], [1330, 200], [1280, 440], [250, 450]];
  for (i = 0; i < pos.length; i++) s += C(pos[i][0], pos[i][1], i % 3 ? 2.4 : 3.4, '#fff', 'class="bt" style="animation-delay:-' + (i % 7) * .45 + 's"');
  s += '</g>';
  /* kasir di balik kaca kiri */
  s += '<g clip-path="url(#cKas)"><g id="kasirG"><g id="kasir">' + orangIsi({ shirt: '#2d72e6', shirt2: '#1c4fae', pants: '#25335a', pants2: '#1c2845', hair: '#2a1a12', skin: 'url(#skin2)' }).replace('translate', 'translate') + '<g id="kd1" opacity="0">' + E(3, -188, 6.5, 6.5, '#b0744b') + E(17, -188, 6.5, 6.5, '#b0744b') + '</g></g></g></g>';
  s += '<g id="kasirPos"></g>';
  s += R(425, 640, 236, 43, 'url(#wood)', 3) + R(418, 630, 250, 14, '#a86c3a', 3) + R(590, 590, 54, 40, '#232c48', 6) + R(596, 596, 42, 26, '#4ee3ac', 3) + T(617, 614, 12, '12.000', '#073b2a');
  s += P('M425 509h236v174h-236z', 'url(#glass)') + P('M455 509h42l-72 130v-55z', '#fff', 'opacity=".2"') + P('M615 509h16l-96 174h-16z', '#fff', 'opacity=".14"');
  /* pintu kaca geser */
  s += '<g clip-path="url(#cPt)"><g id="pKi">' + R(710, 492, 68, 270, 'url(#glass)') + R(764, 600, 7, 58, 'url(#metal)', 3) + L('M778 492v270', '#dfe8f8', 4) + P('M722 492h22l-34 66v-40z', '#fff', 'opacity=".3"') + '</g><g id="pKa">' + R(782, 492, 68, 270, 'url(#glass)') + R(790, 600, 7, 58, 'url(#metal)', 3) + L('M782 492v270', '#dfe8f8', 4) + '</g></g>';
  /* rolling door */
  function tirai(id, x, y, w, h, klip, extra) {
    var t = ''; for (var yy = y + 6; yy < y + h - 9; yy += 14) t += R(x, yy, w, 3, '#0d1428', 0, 'opacity=".4"');
    return '<g clip-path="url(#' + klip + ')"><g id="' + id + '" data-h="' + h + '" style="display:none">' + R(x, y, w, h, 'url(#metal)') + t + R(x, y + h - 8, w, 8, '#56607a', 2) + (extra || '') + '</g></g>';
  }
  s += tirai('thK', 425, 509, 236, 174, 'cWK') + tirai('thN', 899, 509, 236, 174, 'cWN') + tirai('thP', 710, 492, 140, 270, 'cPt', R(764, 736, 32, 10, '#39425e', 4));
  s += '<g id="gembok" style="display:none"><g id="gembokS">' + R(-11, 0, 22, 17, '#c9d2e3', 3) + L('M-6 0v-6q6 -8 12 0v6', '#8b96ab', 3) + R(-2, 6, 4, 7, '#333', 1) + '</g></g>';
  /* papan nama toko */
  s += '<g id="papan"><text x="787" y="297" font-size="62" font-family="Inter,Segoe UI,Arial,sans-serif" font-weight="800" text-anchor="middle" fill="#0a2a6e" letter-spacing="3">TOKOKU</text><text x="784" y="293" font-size="62" font-family="Inter,Segoe UI,Arial,sans-serif" font-weight="800" text-anchor="middle" fill="#fff" letter-spacing="3">TOKOKU</text></g>';
  s += '<g id="tanda"><g id="tandaG">' + L('M918 452l34 -20l34 20', '#5b4330', 3) + R(904, 452, 96, 44, '#fff', 10, 'id="tandaR" stroke="#1b2f60" stroke-width="4"') + T(952, 483, 25, 'BUKA', '#0f9d58', 'id="tandaT"') + '</g></g>';
  /* tokoh dan benda bergerak */
  s += '<g id="aktor"></g>';
  s += '<g id="kucing"><g id="kDuduk" transform="translate(585 818) scale(.95)">' + kucingIsi(false) + '</g><g id="kTidur" transform="translate(800 796) scale(1.2)" style="display:none">' + kucingIsi(true) + '</g></g>';
  s += '<g id="motor" style="display:none"><g id="motorS"><g id="m0">' + motorIsi(false) + '</g><g id="m1">' + motorIsi(true) + '</g><path id="lampuM" d="M72 -72L420 -150V10z" fill="url(#gLamp)" opacity="0"/></g></g>';
  s += '<g id="burung">';
  for (i = 0; i < 5; i++) s += '<g><g>' + burungIsi(1) + '</g><g style="display:none">' + burungIsi(-1) + '</g></g>';
  s += '</g>';
  s += '<g id="obrol" opacity="0"><rect id="kotakObrol" y="-70" height="52" rx="24" fill="#fff" stroke="#c9d6ee" stroke-width="2"/><path d="M-12 -19L0 1L12 -19z" fill="#fff"/><text id="teksObrol" text-anchor="middle" y="-36" font-family="Inter,Segoe UI,Arial" font-weight="800" font-size="22" fill="#12233f"></text></g>';
  return s + '</svg>';
}

var bungkus = document.createElement('div'); bungkus.className = 'toko-lapis';
bungkus.innerHTML = '<img class="toko-bg" alt="" decoding="async"><img class="toko-bg" alt="" decoding="async">' + susun();
var pilihan = document.createElement('div'); pilihan.className = 'jam-pilih';
pilihan.innerHTML = ['pagi', 'siang', 'sore', 'malam'].map(function (k) { return '<button type="button" data-jam="' + k + '">' + NAMA_JAM[k] + '</button>'; }).join('');
stage.insertBefore(bungkus, stage.firstChild); stage.appendChild(pilihan);
var svg = bungkus.querySelector('svg'), gambarBg = bungkus.querySelectorAll('.toko-bg'), $ = function (id) { return svg.querySelector('#' + id); };
var sapa = document.getElementById('sapa');
var aktorG = $('aktor'), S1 = new Aktor(aktorG), S2 = new Aktor(aktorG), SP = new Aktor(aktorG), SR = new Aktor(aktorG), SO = new Aktor(aktorG), semua = [S1, S2, SP, SR, SO];
/* aktor ditaruh di belakang kucing, motor, burung */
S1.karakter('A'); S2.karakter('B'); SP.karakter('F'); SR.karakter('R'); SO.karakter('O');
var els = {
  kasirG: $('kasirG'), kasir: $('kasir'), kd1: $('kd1'), pKi: $('pKi'), pKa: $('pKa'), thK: $('thK'), thN: $('thN'), thP: $('thP'), gembok: $('gembok'), gembokS: $('gembokS'),
  tandaG: $('tandaG'), tandaR: $('tandaR'), tandaT: $('tandaT'), kDuduk: $('kDuduk'), kTidur: $('kTidur'), motor: $('motor'), motorS: $('motorS'), m0: $('m0'), m1: $('m1'), lampuM: $('lampuM'),
  burung: $('burung'), bintang: $('bintang'), obrol: $('obrol'), kotak: $('kotakObrol'), teks: $('teksObrol')
};
var ekor = els.kDuduk.querySelector('.ekor'), kedipKucing = els.kDuduk.querySelector('.kd'), zz = els.kTidur.querySelector('.zz'), roda = els.motor.querySelectorAll('.sp');
var burungEl = els.burung.children;

/* ----- latar gambar (HD, dibuat dari ilustrasi toko) dengan pergantian halus ----- */
var sky = '', bgIdx = 0, bgTok = 0;
function setSky(n) {
  if (n === sky) return; sky = n; stage.setAttribute('data-suasana', n);
  var tok = ++bgTok, nxt = gambarBg[1 - bgIdx], cur = gambarBg[bgIdx];
  nxt.onload = function () { if (tok !== bgTok) return; nxt.classList.add('on'); cur.classList.remove('on'); bgIdx = 1 - bgIdx; };
  nxt.src = 'toko-' + n + '.webp';
  [].forEach.call(pilihan.children, function (b) { b.setAttribute('aria-pressed', !pilih ? false : b.getAttribute('data-jam') === n); });
  els.bintang.style.display = n === 'malam' || n === 'subuh' ? '' : 'none';
  els.lampuM.setAttribute('data-on', n === 'sore' || n === 'malam' || n === 'subuh' ? 1 : 0);
  segarkanSapa();
}
var sapaT = '';
function segarkanSapa() { if (!sapa) return; var tx = (mode === 'tutup' || (mode === 'seq-tutup' && waktu - ts0 > 9.6)) ? TUTUPTXT : SAPA[sky] || ''; if (tx !== sapaT) { sapaT = tx; sapa.textContent = tx; } }

/* ----- jam: otomatis dari jam perangkat (?jam=21:59 untuk mencoba) ----- */
var ofs = 0; (function () { var m = /[?&]jam=(\d{1,2})(?:[:.](\d{1,2}))?/.exec(location.search); if (m) { var n = new Date(), t = new Date(n); t.setHours(+m[1], +(m[2] || 0), 0, 0); ofs = t - n; } })();
function rencana() {
  var d = new Date(Date.now() + ofs), h = d.getHours() + d.getMinutes() / 60;
  if (h >= 22 || h < 4) return { tutup: 1, sky: 'malam', sejak: h >= 22 ? h - 22 : h + 2 };
  if (h < 5) return { tutup: 0, sky: 'subuh', sejak: h - 4 };
  return { tutup: 0, sky: h < 10 ? 'pagi' : h < 15 ? 'siang' : h < 18 ? 'sore' : 'malam', sejak: 99 };
}

/* ----- keadaan ----- */
var mode = 'buka', pilih = '', pending = false, waktu = 2.6, ts0 = 0, idleBase = 0, cyc = -1, lalu = 0, raf = 0, jalan = false, bubT = '';
var kuasaOpen = 0;

function bicara(teks, x, y) {
  var o = els.obrol;
  if (!teks) { if (kuasaOpen) { o.setAttribute('opacity', 0); kuasaOpen = 0; } return; }
  if (teks !== bubT) { bubT = teks; els.teks.textContent = teks; var w = teks.length * 11.8 + 40; els.kotak.setAttribute('x', -w / 2); els.kotak.setAttribute('width', w); o.wl = w; }
  var w2 = o.wl || 200; x = Math.max(w2 / 2 + 215, Math.min(1345 - w2 / 2, x));
  o.setAttribute('transform', 'translate(' + x.toFixed(0) + ' ' + y.toFixed(0) + ')'); o.setAttribute('opacity', 1); kuasaOpen = 1;
}
var KASIR_BICARA = { x: 548, y: 506 };
function ucap(st, teks, x, y) { if (!st.say) st.say = { t: teks, x: x === undefined ? KASIR_BICARA.x : x, y: y === undefined ? KASIR_BICARA.y : y }; }

/* pelanggan masuk lewat pintu lalu keluar membawa belanjaan */
function pelanggan(a, u, s0, dir, st) {
  var v = u - s0; if (v < 0 || v > 20.8) return;
  var xs = dir > 0 ? 110 : 1450, xe = dir > 0 ? 1450 : 110, flip = dir > 0 ? 1 : -1, x = 780, y = 806, mul = 1, al = 1, tas = 0, pose = 0, ada = true, k;
  if (v < 7.5) { x = xs + (780 - xs) * v / 7.5; pose = langkah(x); }
  else if (v < 8.3) { }
  else if (v < 9.5) { k = sm((v - 8.3) / 1.2); y = 806 - 34 * k; mul = 1 - .22 * k; al = 1 - sm((v - 8.9) / .6); pose = langkah(y * 4); ada = al > .01; }
  else if (v < 12.6) { ada = false; }
  else if (v < 13.8) { k = sm((v - 12.6) / 1.2); y = 772 + 34 * k; mul = .78 + .22 * k; al = sm((v - 12.6) / .5); tas = 1; pose = langkah(y * 4); }
  else { x = 780 + (xe - 780) * (v - 13.8) / 6.7; tas = 1; pose = langkah(x); }
  st.a = Math.max(st.a, sm((v - 7.3) / .8) * (1 - sm((v - 9.6) / .8)), sm((v - 11.8) / .8) * (1 - sm((v - 14) / .8)));
  if (v >= 8 && v < 9.6) ucap(st, 'Selamat datang!'); else if (v >= 12.8 && v < 14.4) ucap(st, 'Terima kasih!');
  if (ada) a.set(x, y, mul, flip, pose, tas, al, false);
}
/* pengendara motor: datang, berhenti, turun, belanja, naik lagi, pergi */
function pemotor(u, s0, st) {
  var v = u - s0; if (v < 0 || v > 22.8) return;
  var mo = { x: 1010, rider: 0 }, p, k, x, y, al, tas, flip, pose, ada = false, say;
  if (v < 4.5) { p = v / 4.5; mo.x = 60 + 950 * (1 - (1 - p) * (1 - p)); mo.rider = 1; }
  else if (v < 17.2) { mo.rider = 0; }
  else if (v < 17.8) { mo.rider = 1; }
  else { p = (v - 17.8) / 5; mo.x = 1010 + 590 * p * p; mo.rider = 1; }
  st.mo = mo;
  x = 868; y = 876; al = 1; tas = 0; flip = -1; pose = 0;
  if (v >= 4.5 && v < 5.2) { al = sm((v - 4.5) / .5); ada = true; }
  else if (v < 7.2) { k = (v - 5.2) / 2; x = 868 - 86 * k; y = 876 - 70 * k; pose = langkah(x); ada = true; }
  else if (v < 9) { x = 782; y = 806; ada = true; }
  else if (v < 10.2) { k = sm((v - 9) / 1.2); x = 782; y = 806 - 34 * k; al = 1 - sm((v - 9.6) / .6); pose = langkah(y * 4); ada = al > .01; }
  else if (v < 13) { }
  else if (v < 14.2) { k = sm((v - 13) / 1.2); x = 782; y = 772 + 34 * k; al = sm((v - 13) / .5); tas = 1; pose = langkah(y * 4); ada = true; }
  else if (v < 16.4) { k = (v - 14.2) / 2.2; x = 782 + 86 * k; y = 806 + 70 * k; flip = 1; tas = 1; pose = langkah(x); ada = true; }
  else if (v < 17.2) { x = 868; y = 876; flip = 1; tas = 1; ada = true; }
  else if (v < 17.6) { x = 868; y = 876; flip = 1; tas = 1; al = 1 - sm((v - 17.2) / .4); ada = al > .01; }
  if (ada) { SR.set(x, y, 1, flip, pose, tas, al, false); if (v >= 4.8 && v < 6.8) ucap(st, 'Beli dulu ya!', x, y - 232 * sc(y)); }
  st.a = Math.max(st.a, sm((v - 8) / .8) * (1 - sm((v - 10.3) / .8)), sm((v - 12.2) / .8) * (1 - sm((v - 14.4) / .8)));
  if (v >= 9 && v < 10.4) ucap(st, 'Selamat datang!'); else if (v >= 13.2 && v < 14.8) ucap(st, 'Terima kasih!');
}
function idle(t, st) {
  var c = Math.floor(t / P_SIKLUS), u = t - c * P_SIKLUS;
  if (pending && u < 1) { pending = false; mode = 'seq-tutup'; ts0 = waktu; segarkanSapa(); return; }
  if (c !== cyc) { cyc = c; S1.karakter(c % 2 ? 'D' : 'A'); S2.karakter(c % 2 ? 'E' : 'B'); }
  pelanggan(S1, u, 0, 1, st); pelanggan(S2, u, 10, -1, st); pemotor(u, 24, st);
  var v = u - 37; if (v >= 0 && v < 13.6) SP.set(110 + 1340 * v / 13.6, 806, 1, 1, langkah(v * 99), 0, 1, false);
}
function tutupSeq(ts, st) {
  var k, x, y, mul, al;
  st.kasir = 1 - sm((ts - 2) / 1); if (ts < 2.2) ucap(st, 'Sudah malam, tutup dulu ya!');
  st.a = sm((ts - 2.6) / .8) * (1 - sm((ts - 4.6) / .8));
  if (ts >= 3.2) {
    if (ts < 4.4) { k = sm((ts - 3.2) / 1.2); x = 780 - 24 * k; y = 772 + 36 * k; mul = .78 + .257 * k; al = sm((ts - 3.2) / .5); SO.set(x, y, mul, 1, langkah(y * 4), 0, al, false); }
    else if (ts < 11.6) { SO.set(756, 808, 1.037, 1, 0, 0, 1, ts > 7.6 && ts < 9.6); if (ts >= 9.6) ucap(st, 'Sampai besok!', 756, 808 - 236 * sc(808)); }
    else if (ts < 18.4) { x = 756 - 646 * (ts - 11.6) / 6.8; SO.set(x, 808, 1.037, -1, langkah(x), 0, 1, false); }
  }
  st.shW = sm((ts - 5) / 2.2); st.shD = sm((ts - 5.6) / 2.4);
  st.gem = sm((ts - 8.4) / .4); st.tutup = ts >= 8 ? 1 : 0;
  st.catS = 1 - sm((ts - 13.5) / .8); st.catT = sm((ts - 14.3) / .8);
  if (ts > 18.6) { mode = 'tutup'; segarkanSapa(); }
}
function bukaSeq(ts, st) {
  var k, x;
  st.kasir = sm((ts - 12.6) / 1); st.shW = 1 - sm((ts - 8.6) / 2.4); st.shD = 1 - sm((ts - 7.6) / 2.4);
  st.gem = 1 - sm((ts - 7) / .4); st.tutup = ts < 9.8 ? 1 : 0;
  st.catT = 1 - sm((ts - 8.6) / .8); st.catS = sm((ts - 9.4) / .8);
  st.a = sm((ts - 11) / .8) * (1 - sm((ts - 12.9) / .8));
  if (ts < 6.5) { x = 110 + 646 * ts / 6.5; SO.set(x, 808, 1.037, 1, langkah(x), 0, 1, ts > 6); }
  else if (ts < 11.2) { SO.set(756, 808, 1.037, 1, 0, 0, 1, ts < 8.2); if (ts >= 6.6 && ts < 8.6) ucap(st, 'Selamat pagi, buka lagi!', 756, 808 - 236 * sc(808)); }
  else if (ts < 12.4) { k = sm((ts - 11.2) / 1.2); SO.set(756 + 24 * k, 808 - 36 * k, 1.037 - .257 * k, 1, langkah(k * 90), 0, 1 - sm((ts - 11.8) / .6), false); }
  if (ts > 13.8) { mode = 'buka'; idleBase = waktu; cyc = -1; pending = false; segarkanSapa(); }
}
function pasangTirai(el, p) {
  var h = +el.getAttribute('data-h');
  if (p <= .002) { if (el.style.display !== 'none') el.style.display = 'none'; return; }
  if (el.style.display === 'none') el.style.display = '';
  el.setAttribute('transform', 'translate(0 ' + (-h * (1 - p)).toFixed(1) + ')');
}
var KEDIP_T = 0;
function gambar(t) {
  segarkanSapa();
  var i, st = { a: 0, kasir: 1, shW: 0, shD: 0, gem: 0, tutup: 0, catS: 1, catT: 0, say: null, mo: null };
  for (i = 0; i < semua.length; i++) semua[i].u = false;
  if (mode === 'tutup') { st.kasir = 0; st.shW = 1; st.shD = 1; st.gem = 1; st.tutup = 1; st.catS = 0; st.catT = 1; }
  else if (mode === 'seq-tutup') tutupSeq(t - ts0, st);
  else if (mode === 'seq-buka') bukaSeq(t - ts0, st);
  else if (!tenang) idle(t - idleBase, st);
  var sin = Math.sin, tutupan = mode === 'tutup' || mode === 'seq-tutup';
  /* kasir */
  if (st.kasir <= .01) { if (els.kasirG.style.display !== 'none') els.kasirG.style.display = 'none'; }
  else { els.kasirG.style.display = ''; els.kasirG.setAttribute('opacity', st.kasir.toFixed(2)); els.kasir.setAttribute('transform', 'translate(505 ' + (757 + sin(t * 2.2) * 1.3).toFixed(1) + ') scale(.95)'); els.kd1.setAttribute('opacity', t % 3.7 < .13 ? 1 : 0); }
  /* pintu, rolling door, gembok, papan */
  els.pKi.setAttribute('transform', 'translate(' + (-68 * st.a).toFixed(1) + ' 0)'); els.pKa.setAttribute('transform', 'translate(' + (68 * st.a).toFixed(1) + ' 0)');
  pasangTirai(els.thK, st.shW); pasangTirai(els.thN, st.shW); pasangTirai(els.thP, st.shD);
  if (st.gem > .01) { els.gembok.style.display = ''; els.gembok.setAttribute('transform', 'translate(816 ' + (712 - (1 - st.gem) * 6).toFixed(1) + ') scale(' + st.gem.toFixed(2) + ')'); } else els.gembok.style.display = 'none';
  els.tandaG.setAttribute('transform', 'rotate(' + (sin(t * 1.8) * 4).toFixed(1) + ' 952 432)');
  var tt = st.tutup ? 1 : 0; if (tt !== KEDIP_T) { KEDIP_T = tt; els.tandaR.setAttribute('fill', tt ? '#e4443a' : '#fff'); els.tandaT.textContent = tt ? 'TUTUP' : 'BUKA'; els.tandaT.setAttribute('fill', tt ? '#fff' : '#0f9d58'); }
  /* kucing */
  var cd = st.catS > .01, ct = st.catT > .01;
  els.kDuduk.style.display = cd ? '' : 'none'; els.kTidur.style.display = ct ? '' : 'none';
  if (cd) { els.kDuduk.setAttribute('opacity', st.catS.toFixed(2)); ekor.setAttribute('transform', 'rotate(' + (sin(t * 2.6) * 9).toFixed(1) + ' 26 -10)'); kedipKucing.setAttribute('opacity', (t + 1.3) % 4.3 < .14 ? 1 : 0); }
  if (ct) { var n = 1 + .02 * sin(t * 1.7); els.kTidur.setAttribute('opacity', st.catT.toFixed(2)); els.kTidur.setAttribute('transform', 'translate(800 796) scale(1.2 ' + (1.2 * n).toFixed(3) + ')'); var f = (t % 3.2) / 3.2; zz.setAttribute('transform', 'translate(' + (f * 10).toFixed(1) + ' ' + (-f * 26).toFixed(1) + ')'); zz.setAttribute('opacity', (sin(f * Math.PI)).toFixed(2)); }
  /* motor */
  var mo = st.mo;
  if (mo) {
    els.motor.style.display = ''; els.motorS.setAttribute('transform', 'translate(' + mo.x.toFixed(1) + ' ' + (905 + sin(t * 30) * .7).toFixed(1) + ')');
    els.m1.style.display = mo.rider ? '' : 'none'; els.m0.style.display = mo.rider ? 'none' : '';
    var ang = (mo.x * 1.43) % 360; for (i = 0; i < roda.length; i++) roda[i].setAttribute('transform', 'rotate(' + ang.toFixed(1) + ' ' + roda[i].getAttribute('data-x') + ' ' + roda[i].getAttribute('data-y') + ')');
    els.lampuM.setAttribute('opacity', els.lampuM.getAttribute('data-on') === '1' ? .85 : 0);
  } else if (els.motor.style.display !== 'none') els.motor.style.display = 'none';
  /* burung */
  var ada = !tutupan && sky !== 'malam' && !tenang;
  if (ada) {
    els.burung.style.display = '';
    for (i = 0; i < 5; i++) {
      var sp = 62 + i * 7, dir = i % 2 ? -1 : 1, px = (t * sp + i * 260) % 1900, bx = dir > 0 ? px - 200 : 1700 - px, by = 172 + i * 23 + sin(t * 1.3 + i) * 11, sd = .5 + (i % 3) * .08, atas = Math.floor(t * 7 + i) % 2;
      burungEl[i].setAttribute('transform', 'translate(' + bx.toFixed(1) + ' ' + by.toFixed(1) + ') scale(' + (sd * dir).toFixed(2) + ' ' + sd + ')');
      burungEl[i].children[0].style.display = atas ? '' : 'none'; burungEl[i].children[1].style.display = atas ? 'none' : '';
    }
  } else els.burung.style.display = 'none';
  /* obrolan */
  if (st.say) bicara(st.say.t, st.say.x, st.say.y); else bicara('');
  for (i = 0; i < semua.length; i++) if (!semua[i].u) semua[i].tampil(false);
}

function loop(now) {
  if (!jalan) return; raf = requestAnimationFrame(loop);
  if (lalu && now - lalu < (hemat ? 48 : 30)) return;
  waktu += Math.min(.08, (now - (lalu || now)) / 1000); lalu = now; gambar(waktu);
}
function mulai() { if (jalan || tenang || auth.hidden || document.hidden) return; jalan = true; lalu = 0; raf = requestAnimationFrame(loop); }
function henti() { jalan = false; cancelAnimationFrame(raf); }

function bukaLangsung() { mode = 'buka'; pending = false; idleBase = waktu; cyc = -1; }
function periksa() {
  if (auth.hidden) return;
  if (pilih) { if (mode !== 'buka') bukaLangsung(); return; }
  var r = rencana();
  if (r.tutup) { if (mode === 'buka' && !pending) { if (tenang) { mode = 'tutup'; segarkanSapa(); } else pending = true; } }
  else { pending = false; if (mode === 'tutup') { if (tenang) { mode = 'buka'; } else { mode = 'seq-buka'; ts0 = waktu; } setSky('subuh'); } }
  if (!r.tutup && mode !== 'seq-buka' && sky !== r.sky) setSky(r.sky);
  segarkanSapa();
}
function awal() {
  var r = rencana();
  if (r.tutup) {
    setSky('malam');
    if (r.sejak < .25 && !tenang) { mode = 'seq-tutup'; ts0 = waktu; } else mode = 'tutup';
  } else if (r.sky === 'subuh' && r.sejak < .25 && !tenang) { setSky('malam'); mode = 'tutup'; setTimeout(function () { if (!pilih && mode === 'tutup') { mode = 'seq-buka'; ts0 = waktu; setSky('subuh'); } }, 400); }
  else { mode = 'buka'; setSky(r.sky); }
  segarkanSapa();
}
pilihan.addEventListener('click', function (e) { var b = e.target.closest('[data-jam]'); if (!b) return; pilih = b.getAttribute('data-jam'); bukaLangsung(); setSky(pilih); if (!jalan) gambar(waktu); });
new MutationObserver(function () { if (auth.hidden) henti(); else { periksa(); mulai(); } }).observe(auth, { attributes: true, attributeFilter: ['hidden'] });
document.addEventListener('visibilitychange', function () { if (document.hidden) henti(); else { periksa(); mulai(); } });
setInterval(periksa, 5000);
window.__toko = {
  jalan: function () { return jalan; },
  pada: function (t) { henti(); waktu = t; gambar(t); },
  /* untuk uji: jenis = buka | tutup | seq-tutup | seq-buka, detik = waktu di dalam urutan */
  tampil: function (jenis, detik, langit) { henti(); pilih = 'uji'; if (langit) setSky(langit); mode = jenis; waktu = 100 + (detik || 0); ts0 = 100; idleBase = 100; pending = false; cyc = -1; gambar(waktu); },
  keadaan: function () { return { mode: mode, sky: sky }; }
};

/* ---------- nama toko milik pengguna ----------
   Halaman login belum boleh membaca database, jadi nama toko diingat di perangkat ini
   setiap kali pemiliknya/kasirnya masuk. Perangkat yang belum pernah masuk tetap "Tokoku". */
var NAMA = 'tokoku:namaToko', papanTeks = svg.querySelectorAll('#papan text'), merek = stage.querySelector('.stage-top span'), kartu = document.getElementById('authCard');
function namaToko() { try { return (localStorage.getItem(NAMA) || '').trim(); } catch (e) { return ''; } }
function pasangNama() {
  var n = namaToko() || 'Tokoku', besar = n.toUpperCase(), panjang = besar.length, ukuran = panjang <= 10 ? 62 : panjang <= 13 ? 54 : panjang <= 16 ? 46 : panjang <= 20 ? 38 : 32;
  for (var i = 0; i < papanTeks.length; i++) {
    var tk = papanTeks[i];
    if (tk.textContent !== besar) tk.textContent = besar;
    tk.setAttribute('font-size', ukuran); tk.setAttribute('y', (i ? 272 : 276) + ukuran * .36); tk.setAttribute('letter-spacing', panjang > 13 ? 1 : 3);
    tk.removeAttribute('textLength'); tk.removeAttribute('lengthAdjust');
    /* nama yang sangat panjang dirapatkan agar tetap di dalam papan */
    if (tk.getComputedTextLength() > 490) { tk.setAttribute('textLength', 490); tk.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
  }
  if (merek && merek.textContent !== besar) merek.textContent = besar;
  judul();
}
function judul() {
  var h = kartu && kartu.querySelector('h2'), n = namaToko();
  if (h && n && /^Selamat Datang di /.test(h.textContent) && h.textContent !== 'Selamat Datang di ' + n) h.textContent = 'Selamat Datang di ' + n;
}
if (kartu) new MutationObserver(judul).observe(kartu, { childList: true, subtree: true });
new MutationObserver(function () { if (!auth.hidden) pasangNama(); }).observe(auth, { attributes: true, attributeFilter: ['hidden'] });
if (window.TK) window.TK.HOOK.head.push(function () {
  var t = window.TK.D() && window.TK.D().toko, n = t && t.nama;
  if (n) try { localStorage.setItem(NAMA, n); } catch (e) { }
});

awal(); gambar(waktu); pasangNama(); mulai();
if (!hemat && !(navigator.connection && navigator.connection.saveData)) setTimeout(function () { ['subuh', 'pagi', 'siang', 'sore', 'malam'].forEach(function (n) { new Image().src = 'toko-' + n + '.webp'; }); }, 5000);
})();
