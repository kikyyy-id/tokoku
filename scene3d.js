/* Tokoku - adegan toko 3D di halaman masuk (Three.js).
   Dimuat belakangan supaya form login langsung bisa dipakai. Kalau WebGL tidak ada,
   halaman tetap berjalan dengan latar biru biasa. File ini tidak menyentuh data atau Firebase. */
(function () {
  'use strict';
  var auth = document.getElementById('auth'), stage = document.getElementById('stage');
  if (!auth || !stage) return;

  var canvas = document.getElementById('scene3d'), bubble = document.getElementById('bubble'),
    capNo = document.getElementById('capNo'), capTx = document.getElementById('capTx'),
    dots = document.getElementById('capDots');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var small = window.matchMedia && matchMedia('(max-width: 899px)').matches;
  var lowEnd = (navigator.hardwareConcurrency || 4) <= 4 || (navigator.deviceMemory || 4) <= 3;
  var LOOP = 24;
  var STEPS = [
    [0, 'Pembeli masuk ke toko'], [3, 'Penjual menyambut pembeli'], [5, 'Pembeli memilih barang'],
    [9.2, 'Barang dihitung di kasir'], [15, 'Pembeli membayar'], [18, 'Tas belanja diserahkan'], [20.3, 'Pembeli pulang, sampai jumpa']
  ];
  var TALK = [
    [3.1, 4.9, 'S', 'Selamat datang!'], [6.2, 7.6, 'B', 'Mau beli ini…'], [11.6, 12.6, 'S', 'Rp 3.500'],
    [12.8, 13.8, 'S', 'Rp 18.500'], [14, 15, 'S', 'Totalnya Rp 36.000'], [15.6, 17.4, 'B', 'Ini uangnya'],
    [18.4, 19.8, 'S', 'Terima kasih!'], [20.6, 22, 'B', 'Sampai jumpa!']
  ];
  dots.innerHTML = STEPS.map(function () { return '<i></i>'; }).join('');

  var T, renderer, scene, camera, seller, buyer, items = [], basket, bag, cash, coins = [], monitor, floaters = [];
  var clock = 0, last = 0, raf = 0, running = false, stepNow = -1, talkNow = '', tmp, tmp2, SCAN, lookAt, camDist = 7;

  /* ---------- muat library hanya saat dibutuhkan ---------- */
  function hasWebGL() {
    try { var c = document.createElement('canvas'); return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))); } catch (e) { return false; }
  }
  function fail() { stage.classList.add('no3d'); }
  function load() {
    if (!hasWebGL()) { fail(); return; }
    var s = document.createElement('script');
    s.src = 'three.min.js'; s.async = true;
    s.onload = function () { try { T = window.THREE; T.ColorManagement.legacyMode = false; build(); watch(); } catch (e) { fail(); if (window.console) console.warn(e); } };
    s.onerror = fail;
    document.head.appendChild(s);
  }

  /* ---------- alat bantu ---------- */
  var geoCache = {}, matCache = {};
  function geo(key, make) { return geoCache[key] || (geoCache[key] = make()); }
  function mat(color, rough, extra) {
    var key = color + '|' + rough + '|' + (extra ? JSON.stringify(extra) : '');
    if (!matCache[key]) {
      var o = { color: color, roughness: rough == null ? 0.7 : rough, metalness: 0.02 };
      for (var k in extra) o[k] = extra[k];
      matCache[key] = new T.MeshStandardMaterial(o);
    }
    return matCache[key];
  }
  function mesh(g, m, x, y, z, parent) {
    var o = new T.Mesh(g, m); o.position.set(x || 0, y || 0, z || 0); o.castShadow = o.receiveShadow = true;
    (parent || scene).add(o); return o;
  }
  function box(w, h, d, color, x, y, z, parent, rough) {
    return mesh(geo('b' + [w, h, d], function () { return new T.BoxGeometry(w, h, d); }), mat(color, rough), x, y, z, parent);
  }
  function ball(r, color, x, y, z, parent, rough) {
    return mesh(geo('s' + r, function () { return new T.SphereGeometry(r, 24, 18); }), mat(color, rough), x, y, z, parent);
  }
  function cyl(rt, rb, h, color, x, y, z, parent, rough) {
    return mesh(geo('c' + [rt, rb, h], function () { return new T.CylinderGeometry(rt, rb, h, 24); }), mat(color, rough), x, y, z, parent);
  }
  function capsule(r, len, color, x, y, z, parent, rough) {
    return mesh(geo('k' + [r, len], function () { return new T.CapsuleGeometry(r, len, 6, 16); }), mat(color, rough), x, y, z, parent);
  }
  function group(x, y, z, parent) { var g = new T.Group(); g.position.set(x || 0, y || 0, z || 0); (parent || scene).add(g); return g; }
  function label(text, w, h, bg, fg, size) {
    var c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w);
    var x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = fg; x.font = '800 ' + size + 'px Inter, system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText(text, c.width / 2, c.height / 2 + 4);
    var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding;
    return new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: t }));
  }
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function ease(v) { v = clamp(v); return v * v * (3 - 2 * v); }
  function seg(t, a, b) { return ease((t - a) / (b - a)); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function within(t, a, b) { return t >= a && t < b; }

  /* ---------- karakter ---------- */
  function person(o) {
    var root = group(0, 0, 0), body = group(0, 0, 0, root), c = {};
    function leg(side) {
      var hip = group(side * 0.13, 0.78, 0, body);
      capsule(0.095, 0.24, o.pants, 0, -0.18, 0, hip);
      var knee = group(0, -0.36, 0, hip);
      capsule(0.082, 0.22, o.pants, 0, -0.16, 0, knee);
      var shoe = ball(0.11, o.shoe, 0, -0.35, 0.05, knee, 0.4); shoe.scale.set(1, 0.68, 1.45);
      return { hip: hip, knee: knee };
    }
    c.legL = leg(-1); c.legR = leg(1);
    var torso = group(0, 0.78, 0, body);
    var chest = capsule(0.25, 0.28, o.shirt, 0, 0.3, 0, torso); chest.scale.set(1, 1, 0.78);
    var hips = ball(0.23, o.pants, 0, 0.04, 0, torso); hips.scale.set(1, 0.6, 0.8);
    if (o.apron) {
      var ap = box(0.34, 0.46, 0.04, o.apron, 0, 0.2, 0.2, torso);
      box(0.18, 0.1, 0.02, 0xffffff, 0, -0.02, 0.03, ap);
    }
    function arm(side) {
      var sh = group(side * 0.29, 0.5, 0, torso);
      ball(0.098, o.shirt, 0, 0, 0, sh);
      capsule(0.075, 0.16, o.shirt, 0, -0.13, 0, sh);
      var el = group(0, -0.27, 0, sh);
      capsule(0.062, 0.14, o.skin, 0, -0.11, 0, el);
      var hand = group(0, -0.26, 0, el);
      ball(0.078, o.skin, 0, 0, 0, hand, 0.6);
      return { sh: sh, el: el, hand: hand, side: side };
    }
    c.armL = arm(-1); c.armR = arm(1);
    cyl(0.07, 0.08, 0.1, o.skin, 0, 0.68, 0, torso);
    var head = group(0, 0.98, 0, torso);
    var skull = ball(0.31, o.skin, 0, 0, 0, head, 0.55); skull.scale.set(1, 1.02, 0.95);
    ball(0.062, o.skin, -0.3, -0.01, 0, head); ball(0.062, o.skin, 0.3, -0.01, 0, head);
    var nose = ball(0.045, o.skin, 0, -0.035, 0.295, head, 0.5); nose.scale.set(1, 0.85, 0.9);
    var hair = mesh(geo('hair', function () { return new T.SphereGeometry(0.332, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.52); }), mat(o.hair, 0.55), 0, 0.015, -0.012, head);
    hair.rotation.x = -0.42;
    if (o.long) {
      var back = ball(0.29, o.hair, 0, -0.08, -0.11, head, 0.55); back.scale.set(1.12, 1.2, 0.75);
      ball(0.14, o.hair, 0, 0.3, -0.14, head, 0.55);
    } else {
      var fr = ball(0.12, o.hair, 0.08, 0.27, 0.15, head, 0.55); fr.scale.set(1.7, 0.6, 1);
    }
    c.eyes = []; c.brows = []; c.lids = [];
    [-1, 1].forEach(function (s) {
      var e = group(s * 0.108, 0.035, 0.272, head);
      var w = ball(0.062, 0xffffff, 0, 0, 0, e, 0.25); w.scale.set(1, 1.18, 0.5);
      var p = ball(0.036, 0x2a1b16, 0, -0.004, 0.029, e, 0.15); p.scale.z = 0.5;
      var g = ball(0.012, 0xffffff, 0.014, 0.018, 0.049, e, 0.1); g.castShadow = false;
      c.eyes.push(e);
      var arc = mesh(geo('lid', function () { return new T.TorusGeometry(0.045, 0.012, 8, 16, Math.PI); }), mat(0x2a1b16, 0.6), s * 0.108, 0.02, 0.296, head);
      arc.visible = false; c.lids.push(arc);
      var b = capsule(0.012, 0.07, o.hair, s * 0.11, 0.138, 0.285, head); b.rotation.z = Math.PI / 2; c.brows.push(b);
      var ch = ball(0.045, 0xff8f86, s * 0.17, -0.07, 0.246, head, 0.8); ch.scale.set(1.1, 0.65, 0.35);
    });
    c.smile = mesh(geo('smile', function () { return new T.TorusGeometry(0.07, 0.013, 8, 20, Math.PI); }), mat(0x8c2f35, 0.6), 0, -0.095, 0.287, head);
    c.smile.rotation.z = Math.PI;
    c.open = ball(0.045, 0x7a232b, 0, -0.125, 0.272, head, 0.6); c.open.scale.set(1.15, 0.9, 0.35); c.open.visible = false;
    c.root = root; c.body = body; c.torso = torso; c.head = head;
    c.pose = { lx: 0, lz: 0, le: 0, rx: 0, rz: 0, re: 0, hx: 0, hy: 0, lean: 0 };
    c.walk = 0; c.phase = 0; c.px = null; c.pz = null;
    return c;
  }
  /* pose lengan & kepala digerakkan halus menuju target */
  function animate(c, want, dt, t, walking) {
    var p = c.pose, k = 1 - Math.exp(-dt * 11);
    for (var key in p) p[key] = lerp(p[key], want[key] || 0, k);
    c.walk = lerp(c.walk, walking, 1 - Math.exp(-dt * 8));
    var x = c.root.position.x, z = c.root.position.z, moved = c.px === null ? 0 : Math.hypot(x - c.px, z - c.pz);
    c.px = x; c.pz = z; c.phase += Math.min(moved, 0.3) * 6.2;
    var w = c.walk, sw = Math.sin(c.phase) * 0.62 * w;
    c.legL.hip.rotation.x = sw; c.legR.hip.rotation.x = -sw;
    c.legL.knee.rotation.x = Math.max(0, -Math.cos(c.phase)) * 0.9 * w;
    c.legR.knee.rotation.x = Math.max(0, Math.cos(c.phase)) * 0.9 * w;
    c.body.position.y = Math.abs(Math.sin(c.phase)) * 0.055 * w + Math.sin(t * 2.1) * 0.006;
    var idle = Math.sin(t * 1.8) * 0.03;
    c.armL.sh.rotation.set(p.lx - sw * 0.7, 0, -0.14 + p.lz - idle);
    c.armR.sh.rotation.set(p.rx + sw * 0.7, 0, 0.14 + p.rz + idle);
    c.armL.el.rotation.x = p.le - 0.18 * w - 0.08; c.armR.el.rotation.x = p.re - 0.18 * w - 0.08;
    c.head.rotation.set(p.hx + Math.sin(t * 1.3) * 0.02, p.hy, Math.sin(t * 0.9) * 0.025);
    c.torso.rotation.x = p.lean + 0.05 * w;
  }
  function face(c, mood, t) {
    var blink = ((t + c.seed) % 3.7) < 0.13, happy = mood === 'happy';
    c.eyes.forEach(function (e) { e.visible = !happy; e.scale.y = blink ? 0.12 : 1; });
    c.lids.forEach(function (l) { l.visible = happy; });
    var talking = mood === 'talk' && Math.sin(t * 17) > -0.2, wow = mood === 'wow';
    c.open.visible = talking || wow || happy; c.smile.visible = !talking && !wow;
    c.smile.scale.setScalar(mood === 'think' ? 0.6 : 1);
    var by = mood === 'think' ? 0.165 : (happy || wow ? 0.16 : 0.138);
    c.brows[0].position.y = by; c.brows[1].position.y = mood === 'think' ? 0.135 : by;
  }

  /* ---------- barang ---------- */
  function product(kind, color, parent) {
    var g = group(0, 0, 0, parent);
    if (kind === 0) { box(0.2, 0.28, 0.13, color, 0, 0.14, 0, g, 0.45); box(0.205, 0.08, 0.135, 0xffffff, 0, 0.14, 0, g, 0.5); }
    else if (kind === 1) { cyl(0.075, 0.075, 0.24, color, 0, 0.12, 0, g, 0.25); cyl(0.032, 0.055, 0.07, color, 0, 0.27, 0, g, 0.25); cyl(0.036, 0.036, 0.035, 0xffffff, 0, 0.32, 0, g); cyl(0.077, 0.077, 0.08, 0xffffff, 0, 0.12, 0, g); }
    else if (kind === 2) { cyl(0.095, 0.095, 0.18, color, 0, 0.09, 0, g, 0.25); cyl(0.098, 0.098, 0.022, 0xd8dde6, 0, 0.185, 0, g, 0.3); cyl(0.097, 0.097, 0.07, 0xfff3d6, 0, 0.09, 0, g); }
    else { var s = capsule(0.11, 0.08, color, 0, 0.13, 0, g, 0.5); s.scale.set(1.05, 1, 0.65); box(0.11, 0.07, 0.01, 0xffffff, 0, 0.13, 0.073, g); }
    return g;
  }

  /* ---------- susunan toko ---------- */
  function room() {
    var floor = mesh(new T.PlaneGeometry(16, 9), mat(0xdfe9fb, 0.55), 0, 0, 1.2); floor.rotation.x = -Math.PI / 2;
    for (var i = -8; i <= 8; i++) for (var j = -2; j <= 5; j++) if ((i + j) % 2 === 0) {
      var tile = mesh(geo('tile', function () { return new T.PlaneGeometry(0.98, 0.98); }), mat(0xcfdef7, 0.45), i, 0.004, j); tile.rotation.x = -Math.PI / 2; tile.castShadow = false;
    }
    box(16, 8, 0.2, 0x5b8fe6, 0, 4, -2.05);
    box(16, 0.22, 0.05, 0x1a479c, 0, 0.11, -1.93);
    var sign = label('TOKOKU', 2.3, 0.52, '#ffffff', '#12398a', 100); sign.position.set(-1.15, 3.02, -1.93); scene.add(sign);
    box(2.46, 0.66, 0.04, 0x0e2c6b, -1.15, 3.02, -1.955);
    /* rak */
    var colors = [0xff7a59, 0xffc53d, 0x35c58a, 0x8e7bff, 0xff6fa5, 0x2bb7e8, 0xf25c54], n = 0;
    function shelf(cx, w) {
      box(w + 0.12, 2.3, 0.08, 0xeaf1ff, cx, 1.18, -1.9);
      box(0.08, 2.3, 0.45, 0xffffff, cx - w / 2 - 0.04, 1.15, -1.7); box(0.08, 2.3, 0.45, 0xffffff, cx + w / 2 + 0.04, 1.15, -1.7);
      [0.28, 0.82, 1.36, 1.9].forEach(function (y) {
        box(w, 0.06, 0.45, 0xffffff, cx, y, -1.7);
        for (var x = -w / 2 + 0.17; x < w / 2 - 0.1; x += 0.27) {
          var pr = product((n * 3 + Math.floor(n / 4)) % 4, colors[(n * 5 + 2) % colors.length]);
          pr.position.set(cx + x, y + 0.03, -1.64); n++;
        }
      });
      box(w + 0.16, 0.1, 0.5, 0x1d5fd1, cx, 2.36, -1.7);
    }
    shelf(-1.75, 1.75); shelf(0.25, 1.75);
    /* pintu masuk */
    box(0.12, 2.5, 0.16, 0x0e2c6b, -3.62, 1.25, -1.86); box(0.12, 2.5, 0.16, 0x0e2c6b, -2.84, 1.25, -1.86);
    box(0.9, 0.14, 0.16, 0x0e2c6b, -3.23, 2.55, -1.86);
    mesh(new T.PlaneGeometry(0.68, 2.42), mat(0xbfe3ff, 0.1, { emissive: 0x5b93c9, emissiveIntensity: 0.55 }), -3.23, 1.23, -1.94);
    var buka = label('BUKA', 0.46, 0.2, '#22b573', '#ffffff', 150); buka.position.set(-3.23, 1.75, -1.91); scene.add(buka);
    var mt = box(0.9, 0.015, 0.7, 0x12398a, -3.2, 0.012, -1.3); mt.castShadow = false;
    /* meja kasir */
    box(1.95, 0.86, 0.62, 0xffffff, 1.68, 0.45, 0.3, null, 0.35);
    box(2.05, 0.09, 0.72, 0x12398a, 1.68, 0.925, 0.3, null, 0.25);
    box(1.95, 0.14, 0.02, 0x3b82f6, 1.68, 0.55, 0.62);
    var logo = label('KASIR', 0.62, 0.2, '#12398a', '#ffffff', 108); logo.position.set(1.68, 0.3, 0.625); scene.add(logo);
    /* layar kasir & pemindai */
    var pos = group(2.22, 0.97, 0.22); pos.rotation.y = -0.45;
    box(0.2, 0.03, 0.18, 0x26344f, 0, 0.015, 0, pos); box(0.05, 0.2, 0.05, 0x26344f, 0, 0.12, 0, pos);
    box(0.54, 0.36, 0.05, 0x1b2740, 0, 0.36, 0, pos);
    monitor = mesh(new T.PlaneGeometry(0.48, 0.3), new T.MeshStandardMaterial({ color: 0x0a1630, emissive: 0x3b82f6, emissiveIntensity: 0.6 }), 0, 0.36, 0.027, pos);
    box(0.32, 0.05, 0.24, 0x26344f, 1.18, 0.99, 0.36);
    var glass = box(0.24, 0.006, 0.14, 0xff4d5e, 1.18, 1.019, 0.36); glass.material = mat(0xff4d5e, 0.3, { emissive: 0xff2d44, emissiveIntensity: 0.7 });
    /* lampu gantung */
    [-2.55, 0.75, 2.65].forEach(function (x) {
      cyl(0.008, 0.008, 1.1, 0x0e2c6b, x, 3.75, -0.9);
      cyl(0.08, 0.24, 0.18, 0x0e2c6b, x, 3.15, -0.9);
      var b = ball(0.09, 0xfff1c4, x, 3.07, -0.9); b.material = mat(0xfff1c4, 0.4, { emissive: 0xffdf8a, emissiveIntensity: 1 }); b.castShadow = false;
    });
    /* rak buah & tanaman */
    var crate = group(2.85, 0, -1.35);
    box(0.85, 0.5, 0.5, 0xc98a4b, 0, 0.25, 0, crate);
    for (var a = 0; a < 14; a++) ball(0.095, a % 3 ? 0xff9b2f : 0x78c257, -0.3 + (a % 5) * 0.15 + (a > 9 ? 0.07 : 0), 0.55 + (a > 9 ? 0.11 : 0), -0.12 + Math.floor(a / 5) * 0.11, crate, 0.45);
    var pot = group(-3.15, 0, 0.55 - 1.3);
    cyl(0.17, 0.13, 0.3, 0xffffff, 0, 0.15, 0, pot);
    [[0, 0.52, 0, 0.2], [-0.13, 0.42, 0.03, 0.13], [0.13, 0.45, 0, 0.14], [0.02, 0.72, 0, 0.12]].forEach(function (l) { ball(l[3], 0x2fa96b, l[0], l[1], l[2], pot, 0.6); });
    /* koin & barang melayang */
    for (var f = 0; f < 6; f++) {
      var fg = group([-3.05, 0.45, 0.95, 2.9, -2.75, 1.9][f], [3.05, 2.75, 2.45, 2.15, 2.35, 2.95][f], -0.8);
      if (f % 2 === 0) { var co = cyl(0.13, 0.13, 0.035, 0xffc53d, 0, 0, 0, fg, 0.25); co.rotation.x = Math.PI / 2; var rim = mesh(geo('rim', function () { return new T.TorusGeometry(0.085, 0.012, 8, 24); }), mat(0xd99a10, 0.3), 0, 0, 0.022, fg); rim.castShadow = false; }
      else product(f % 4, colors[f % colors.length], fg).scale.setScalar(0.8);
      fg.userData.y = fg.position.y; floaters.push(fg);
    }
  }

  function makeBasket() {
    var g = group(0, 0, 0);
    box(0.36, 0.03, 0.24, 0x1d5fd1, 0, -0.3, 0, g);
    [[0.36, 0.16, 0.025, 0, 0.12], [0.36, 0.16, 0.025, 0, -0.12]].forEach(function (s) { box(s[0], s[1], s[2], 0x2f76e8, s[3], -0.22, s[4], g); });
    box(0.025, 0.16, 0.24, 0x2f76e8, -0.18, -0.22, 0, g); box(0.025, 0.16, 0.24, 0x2f76e8, 0.18, -0.22, 0, g);
    var h = mesh(new T.TorusGeometry(0.14, 0.015, 8, 24, Math.PI), mat(0x0e2c6b, 0.5), 0, -0.14, 0, g); h.castShadow = false;
    return g;
  }
  function makeBag() {
    var g = group(0, 0, 0);
    box(0.34, 0.36, 0.2, 0xffc53d, 0, -0.28, 0, g, 0.75);
    var h = mesh(new T.TorusGeometry(0.09, 0.012, 8, 24, Math.PI), mat(0x8a5a10, 0.6), 0, -0.1, 0, g); h.castShadow = false;
    var l = label('TOKOKU', 0.26, 0.09, '#12398a', '#ffffff', 92); l.position.set(0, -0.28, 0.102); g.add(l);
    return g;
  }

  function build() {
    renderer = new T.WebGLRenderer({ canvas: canvas, antialias: !lowEnd, alpha: true, powerPreference: 'low-power' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, lowEnd ? 1.25 : 1.75));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.08;
    renderer.shadowMap.enabled = !lowEnd; renderer.shadowMap.type = T.PCFSoftShadowMap;
    scene = new T.Scene();
    camera = new T.PerspectiveCamera(32, 1, 0.1, 60);
    tmp = new T.Vector3(); tmp2 = new T.Vector3(); SCAN = new T.Vector3(1.18, 1.05, 0.36); lookAt = new T.Vector3();
    scene.add(new T.HemisphereLight(0xffffff, 0x8fa6d6, 0.78));
    var sun = new T.DirectionalLight(0xfff0da, 1.05); sun.position.set(2.5, 5, 4); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024); sun.shadow.radius = 4; sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.02;
    var sc = sun.shadow.camera; sc.left = -5; sc.right = 5; sc.top = 4; sc.bottom = -4; sc.near = 1; sc.far = 14;
    scene.add(sun);
    var rim = new T.DirectionalLight(0x7fb0ff, 0.35); rim.position.set(-4, 3, 1); scene.add(rim);
    room();
    seller = person({ skin: 0xf2bb94, shirt: 0x2f76e8, pants: 0x1c2b4d, shoe: 0x16203a, hair: 0x2b1a14, apron: 0x0e2c6b, long: true });
    buyer = person({ skin: 0xe4a57c, shirt: 0xffb02e, pants: 0x33507f, shoe: 0xf4f6fb, hair: 0x1c1310 });
    seller.seed = 0.4; buyer.seed = 2.1;
    basket = makeBasket(); bag = makeBag();
    [[0, 0xff7a59], [1, 0x35c58a], [2, 0xf25c54]].forEach(function (d, i) {
      var g = product(d[0], d[1]); g.scale.setScalar(0.9);
      items.push({ g: g, shelf: new T.Vector3([-1.62, -1.35, -1.08][i], 1.39, -1.46), counter: new T.Vector3(0.82 + i * 0.01, 0.97, 0.36) });
    });
    cash = box(0.2, 0.11, 0.015, 0x35c58a, 0, 0, 0);
    for (var i = 0; i < 6; i++) { var c = cyl(0.06, 0.06, 0.018, 0xffc53d, 0, 0, 0, null, 0.2); c.rotation.x = Math.PI / 2; c.visible = false; coins.push(c); }
    resize();
    stage.classList.add('ready');
    if (reduce) { still(); return; }
    start();
  }

  /* ---------- alur cerita ---------- */
  var PATH = [ /* detik, x, z, arah hadap pembeli */
    [0, -4.7, -0.55, 1.45], [1.2, -3.3, -0.6, 1.45], [3.0, -1.75, -0.85, 0.75], [3.3, -1.55, -0.9, 0.45], [5.0, -1.55, -0.9, 0.45],
    [5.4, -1.45, -1.05, 2.55], [8.9, -1.25, -1.05, 2.55], [9.3, -1.1, -0.8, 1.2], [10.7, 0.25, 0.4, 1.3], [11.2, 0.3, 0.4, 0.95],
    [20.2, 0.3, 0.4, 0.95], [20.7, 0.1, 0.45, -1.3], [23.0, -3.4, 0.0, -1.45], [24, -4.7, -0.55, -1.5]
  ];
  function buyerAt(t) {
    var i = 0; while (i < PATH.length - 2 && t >= PATH[i + 1][0]) i++;
    var a = PATH[i], b = PATH[i + 1], u = clamp((t - a[0]) / (b[0] - a[0])), k = lerp(u, ease(u), 0.55);
    var dyaw = Math.atan2(Math.sin(b[3] - a[3]), Math.cos(b[3] - a[3]));
    return { x: lerp(a[1], b[1], k), z: lerp(a[2], b[2], k), yaw: a[3] + dyaw * ease(u), moving: Math.hypot(b[1] - a[1], b[2] - a[2]) > 0.25 ? 1 : 0 };
  }
  function arc(obj, from, to, k, lift) {
    obj.position.lerpVectors(from, to, k); obj.position.y += Math.sin(Math.PI * k) * lift;
  }
  function update(t, dt) {
    var b = buyerAt(t), i;
    buyer.root.position.set(b.x, 0, b.z); buyer.root.rotation.y = b.yaw;

    /* pembeli */
    var bw = {}, bm = 'smile';
    var holdingBasket = t >= 0.2 && t < 14.2;
    if (holdingBasket) { bw.lx = -0.28; bw.lz = -0.12; }
    if (within(t, 3.6, 4.8)) { bw.rz = 2.3 + Math.sin(t * 11) * 0.28; bm = 'happy'; }
    for (i = 0; i < 3; i++) {
      var s = 5.5 + i * 1.15;
      if (within(t, s - 0.1, s + 0.55)) { bw.rx = -1.85; bw.re = -0.25; bw.hx = -0.1; bm = 'think'; }
      else if (within(t, s + 0.55, s + 1.05)) { bw.rx = -0.55; bw.re = -0.9; bw.hy = 0.25; bm = 'smile'; }
    }
    if (within(t, 11.2, 14.8)) bw.hy = 0.15;
    if (within(t, 15.3, 17)) { bw.rx = -1.25; bw.re = -0.4; bm = 'talk'; }
    if (within(t, 18.6, 20.2)) { bw.rx = -1.2; bw.re = -0.45; bm = 'happy'; }
    if (within(t, 20.2, 23.5)) { bm = 'happy'; bw.rx = -0.12; if (within(t, 20.7, 22)) { bw.lz = -2.3 - Math.sin(t * 11) * 0.28; bw.hy = -0.7; } }
    animate(buyer, bw, dt, t, b.moving);

    /* penjual */
    var sw = {}, sm = 'smile', sx = 1.72, sz = -0.36, yaw = -0.45;
    if (t < 3 || t > 22.6) { sw.rx = -0.75 + Math.sin(t * 5) * 0.14; sw.re = -0.8; sw.lx = -0.6; sw.le = -0.9; sw.hx = 0.16; }
    if (within(t, 3, 5)) { sw.rz = 2.45 + Math.sin(t * 11) * 0.3; sm = 'talk'; yaw = -0.75; sw.hy = -0.15; }
    if (within(t, 5, 9)) { sw.hy = -0.4; sw.lx = -0.35; sw.rx = -0.35; sw.le = sw.re = -0.7; }
    if (within(t, 9.5, 11.2)) { yaw = -0.85; sm = 'happy'; }
    if (within(t, 11.2, 14.9)) {
      var f = ((t - 11.3) % 1.15) / 1.15;
      sx = 1.45; yaw = -0.6; sw.lx = -1.0 - Math.sin(f * Math.PI) * 0.35; sw.le = -0.45; sw.lz = -0.1; sw.hx = 0.2; sw.rx = -0.65; sw.re = -0.6; sw.lean = 0.12;
      if (t > 14) { sm = 'talk'; sw.hx = 0; sw.lean = 0; }
    }
    if (within(t, 15.2, 17.6)) { yaw = -0.95; sx = 1.3; sw.lx = -1.15; sw.le = -0.4; sm = t > 16.4 ? 'happy' : 'wow'; }
    if (within(t, 17.6, 19.6)) { yaw = -1.0; sx = 1.2; sz = -0.2; sw.lx = sw.rx = -1.2; sw.le = sw.re = -0.3; sm = 'talk'; sw.lean = 0.14; }
    if (within(t, 19.6, 20.6)) sm = 'happy';
    if (within(t, 20.6, 22.4)) { yaw = -0.9; sw.rz = 2.45 + Math.sin(t * 11) * 0.3; sm = 'happy'; }
    var k = 1 - Math.exp(-dt * 6);
    seller.root.position.x = lerp(seller.root.position.x || sx, sx, k); seller.root.position.z = lerp(seller.root.position.z || sz, sz, k);
    seller.root.rotation.y = lerp(seller.root.rotation.y, yaw, k);
    animate(seller, sw, dt, t, 0);
    face(buyer, bm, t); face(seller, sm, t);

    /* keranjang menempel di tangan kiri pembeli */
    buyer.root.updateMatrixWorld(true);
    if (holdingBasket && t < 11.2) { buyer.armL.hand.getWorldPosition(basket.position); basket.rotation.y = b.yaw; basket.visible = true; }
    else if (within(t, 11.2, 14.2)) { basket.position.set(0.72, 1.28, 0.44); basket.rotation.y = 0; basket.visible = true; }
    else basket.visible = false;
    buyer.armR.hand.getWorldPosition(tmp);

    /* tiga barang: rak -> tangan -> keranjang -> pemindai -> tas */
    var scanning = false;
    for (i = 0; i < 3; i++) {
      var it = items[i], g = it.g, p0 = 5.5 + i * 1.15, c0 = 11.3 + i * 1.15, vis = true, sc = 0.9;
      tmp2.copy(basket.position); tmp2.x += (i - 1) * 0.085; tmp2.y -= 0.27;
      if (t < p0 + 0.45) g.position.copy(it.shelf);
      else if (t < p0 + 1.05) arc(g, it.shelf, tmp2, seg(t, p0 + 0.45, p0 + 1.05), 0.25);
      else if (t < c0) g.position.copy(tmp2);
      else if (t < c0 + 0.55) { arc(g, tmp2, SCAN, seg(t, c0, c0 + 0.55), 0.3); }
      else if (t < c0 + 0.75) { g.position.set(1.18, 1.05, 0.36); scanning = true; }
      else if (t < 17.5) { tmp2.set(1.48 + i * 0.19, 0.97, 0.48); arc(g, SCAN, tmp2, seg(t, c0 + 0.75, c0 + 1.15), 0.18); }
      else if (t < 18.3) { it.counter.set(1.48 + i * 0.19, 0.97, 0.48); tmp2.set(0.98, 1.2, 0.36); var u = seg(t, 17.5 + i * 0.12, 18.05 + i * 0.12); arc(g, it.counter, tmp2, u, 0.3); sc = 0.9 * (1 - seg(u, 0.75, 1) * 0.9); }
      else if (t < 21.6) vis = false;
      else { g.position.copy(it.shelf); sc = 0.9 * seg(t, 21.6 + i * 0.25, 22.3 + i * 0.25); }
      g.visible = vis; g.scale.setScalar(sc);
    }
    monitor.material.emissive.setHex(scanning ? 0x35e08f : (within(t, 15.2, 18) ? 0xffc53d : 0x3b82f6));

    /* uang dan koin */
    cash.visible = within(t, 15.3, 16.7);
    if (cash.visible) { tmp2.set(1.32, 1.18, 0.2); arc(cash, tmp, tmp2, seg(t, 15.9, 16.7), 0.25); cash.rotation.y = b.yaw + 1.3; }
    for (i = 0; i < coins.length; i++) {
      var u2 = (t - 16.2 - i * 0.14) / 0.9, c = coins[i];
      c.visible = u2 > 0 && u2 < 1;
      if (c.visible) { c.position.set(lerp(0.75, 2.2, u2), 1.3 + Math.sin(Math.PI * u2) * (0.65 + i * 0.05), 0.35); c.rotation.z = u2 * 12; }
    }

    /* tas belanja */
    bag.visible = within(t, 17.3, 23.6);
    if (bag.visible) {
      if (t < 18.6) { bag.position.set(0.98, 1.38, 0.36); bag.scale.setScalar(seg(t, 17.3, 17.7)); }
      else { var u3 = seg(t, 18.9, 19.6); tmp2.set(0.98, 1.38, 0.36); bag.position.lerpVectors(tmp2, tmp, u3); bag.scale.setScalar(1); }
      bag.rotation.y = t > 20.2 ? b.yaw : 0;
    }

    /* benda melayang dan kamera */
    for (i = 0; i < floaters.length; i++) { var fl = floaters[i]; fl.position.y = fl.userData.y + Math.sin(t / LOOP * Math.PI * 2 * 5 + i * 1.7) * 0.11; fl.rotation.y = t / LOOP * Math.PI * 4 + i; }
    var ph = t / LOOP * Math.PI * 2;
    var tight = camera.aspect < 1.05;
    var focus = tight ? clamp((b.x + 2.2) / 2.4) : 0;
    var lx = tight ? lerp(-1.0, 0.75, focus) : -0.28;
    lookAt.x = lerp(lookAt.x, lx, 1 - Math.exp(-dt * 1.6));
    lookAt.y = tight ? 1.12 : 1.42; lookAt.z = -0.4;
    camera.position.set(lookAt.x + Math.sin(ph) * 0.55, 2.45 + Math.sin(ph * 2) * 0.1, camDist + Math.cos(ph) * 0.2);
    camera.lookAt(lookAt);
    ui(t);
  }

  /* ---------- teks di atas kanvas ---------- */
  function ui(t) {
    var i, s = 0, talk = null;
    for (i = 0; i < STEPS.length; i++) if (t >= STEPS[i][0]) s = i;
    if (s !== stepNow) {
      stepNow = s; capNo.textContent = s + 1; capTx.textContent = STEPS[s][1];
      for (i = 0; i < dots.children.length; i++) dots.children[i].className = i < s ? 'done' : (i === s ? 'on' : '');
    }
    for (i = 0; i < TALK.length; i++) if (t >= TALK[i][0] && t < TALK[i][1]) talk = TALK[i];
    var key = talk ? talk[3] : '';
    if (key !== talkNow) { talkNow = key; if (talk) bubble.textContent = talk[3]; bubble.classList.toggle('show', !!talk); }
    if (talk) {
      var c = talk[2] === 'S' ? seller : buyer;
      c.head.getWorldPosition(tmp2); tmp2.y += 0.5; tmp2.project(camera);
      var w = canvas.clientWidth, h = canvas.clientHeight, half = bubble.offsetWidth / 2 + 8;
      bubble.style.left = Math.max(half, Math.min(w - half, (tmp2.x * 0.5 + 0.5) * w)) + 'px';
      bubble.style.top = Math.max(40, (-tmp2.y * 0.5 + 0.5) * h) + 'px';
    }
  }

  /* ---------- siklus hidup ---------- */
  function resize() {
    var w = stage.clientWidth, h = stage.clientHeight;
    if (!w || !h || !renderer) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    var half = Math.tan(camera.fov * Math.PI / 360);
    var needW = camera.aspect < 1.05 ? 4.2 : 6.3;
    camDist = Math.max(needW / (2 * half * camera.aspect), 3.9 / (2 * half)) - 0.4;
    camera.updateProjectionMatrix();
    if (!running) still();
  }
  function draw() { renderer.render(scene, camera); }
  /* satu gambar diam (kurangi-gerak, atau tab belum aktif) */
  function still() {
    if (!renderer || !reduce) return;
    seller.root.position.set(1.45, 0, -0.36);
    for (var i = 0; i < 25; i++) update(12.2, 0.1);
    bubble.classList.remove('show'); draw();
  }
  var minStep = 1000 / (lowEnd || small ? 30 : 60) - 4;
  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    if (now - last < minStep) return;
    var dt = Math.min(0.06, (now - last) / 1000 || 0.016); last = now;
    clock = (clock + dt) % LOOP;
    update(clock, dt); draw();
  }
  function start() {
    if (running || reduce || !renderer || auth.hidden || document.hidden) return;
    running = true; last = performance.now(); raf = requestAnimationFrame(frame);
  }
  function stop() { running = false; cancelAnimationFrame(raf); }
  function watch() {
    /* berhenti total setelah masuk aplikasi agar HP tidak panas dan baterai awet */
    new MutationObserver(function () { if (auth.hidden) stop(); else { resize(); start(); } }).observe(auth, { attributes: true, attributeFilter: ['hidden'] });
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else start(); });
    if (window.ResizeObserver) new ResizeObserver(resize).observe(stage); else window.addEventListener('resize', resize);
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); stop(); fail(); });
    if (reduce) still();
  }
  window.__toko3d = { seek: function (t) { stop(); for (var i = 0; i < 40; i++) { clock = Math.max(0, t - (39 - i) * 0.04); update(clock, 0.04); } draw(); }, running: function () { return running; } };

  /* mulai setelah halaman siap; form login sudah bisa diisi lebih dulu */
  var started = false;
  function go() {
    if (started || auth.hidden) return;
    started = true;
    if (window.requestIdleCallback) requestIdleCallback(load, { timeout: 600 }); else setTimeout(load, 120);
  }
  new MutationObserver(go).observe(auth, { attributes: true, attributeFilter: ['hidden'] });
  go();
})();
