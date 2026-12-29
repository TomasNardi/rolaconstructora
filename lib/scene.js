/* Escena 3D: edificio ilustrativo que se construye segun el avance p (0 a 1). */
import * as T from 'three';

export function mountScene(canvas, opts) {
    opts = opts || {};
    var j;
    var renderer;
    try {
      renderer = new T.WebGLRenderer({ canvas: canvas, antialias: true, preserveDrawingBuffer: true });
    } catch (e) { return null; }
    T.ColorManagement.enabled = true; T.ColorManagement.legacyMode = false; var mats = [];
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFSoftShadowMap;
    renderer.shadowMap.autoUpdate = false;

    var seed = 7;
    function R() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
    function smooth(a, b, v) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); }
    function mix(a, b, t) { return a + (b - a) * t; }

    var scene = new T.Scene();
    scene.fog = new T.Fog(0xffffff, 110, 420);
    var camera = new T.PerspectiveCamera(32, 1.6, 1, 1200);

    /* cielo */
    var skyU = { d: { value: 1 } };
    var skyMat = new T.ShaderMaterial({
      side: T.BackSide, depthWrite: false, uniforms: skyU,
      vertexShader: 'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: 'varying vec3 v;uniform float d;void main(){vec3 n=normalize(v);float h=max(n.y,0.);' +
        'vec3 a=mix(vec3(.80,.87,.91),vec3(.30,.52,.74),pow(h,.55));' +
        'float s=pow(max(dot(normalize(n.xz+1e-4),normalize(vec2(-.75,-.65))),0.),2.);' +
        'vec3 hz=mix(vec3(.30,.36,.52),vec3(.88,.60,.46),s);' +
        'vec3 b=mix(hz,vec3(.17,.27,.45),smoothstep(0.,.20,h));b=mix(b,vec3(.05,.11,.23),smoothstep(.12,.75,h));' +
        'gl_FragColor=vec4(mix(a,b,d),1.);}'
    });
    var sky = new T.Mesh(new T.SphereGeometry(900, 32, 20), skyMat);
    scene.add(sky);
    var pm = new T.PMREMGenerator(renderer);
    var es = new T.Scene(); es.add(new T.Mesh(new T.SphereGeometry(50, 32, 20), skyMat));
    scene.environment = pm.fromScene(es, 0.02).texture;

    var hemi = new T.HemisphereLight(0xbfd4ea, 0x6d6458, 0.6); scene.add(hemi);
    var sun = new T.DirectionalLight(0xffe2bd, 2.4);
    sun.position.set(95, 62, 48); sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    var sc = sun.shadow.camera; sc.left = -78; sc.right = 78; sc.top = 70; sc.bottom = -60; sc.near = 10; sc.far = 260;
    sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05;
    scene.add(sun);

    function std(c, r, m, env) { var o = new T.MeshStandardMaterial({ color: c, roughness: r == null ? 0.85 : r, metalness: m || 0, envMapIntensity: env == null ? 0.7 : env }); o.userData.e = o.envMapIntensity; mats.push(o); return o; }
    var box = new T.BoxGeometry(1, 1, 1);
    var O = new T.Object3D();
    function M(x, y, z, sx, sy, sz, ry) {
      O.position.set(x, y, z); O.rotation.set(0, ry || 0, 0); O.scale.set(sx, sy, sz); O.updateMatrix(); return O.matrix.clone();
    }
    function beam(a, b, t) {
      var d = new T.Vector3().subVectors(b, a), l = d.length();
      O.position.copy(a).addScaledVector(d, 0.5); O.scale.set(t, l, t);
      O.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize()); O.updateMatrix();
      var m = O.matrix.clone(); O.quaternion.identity(); return m;
    }
    /* lote de instancias ordenado por piso: se revela subiendo count */
    function Batch(geo, mat, cast, recv) { this.l = []; this.f = []; this.geo = geo; this.mat = mat; this.c = cast; this.r = recv; }
    Batch.prototype.add = function (m, floor) { this.l.push(m); this.f.push(floor || 0); return this; };
    Batch.prototype.build = function (parent) {
      if (this.f.some(function (f, i, l) { return i && f < l[i - 1]; })) { var o = this.f.map(function (f, i) { return [f, i]; }).sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; }), L = this.l; this.l = o.map(function (e) { return L[e[1]]; }); this.f = o.map(function (e) { return e[0]; }); }
      var me = this.mesh = new T.InstancedMesh(this.geo, this.mat, this.l.length);
      this.l.forEach(function (m, i) { me.setMatrixAt(i, m); });
      me.castShadow = !!this.c; me.receiveShadow = !!this.r; me.frustumCulled = false;
      this.pre = [0]; var k = 0;
      for (var f = 0; f < N; f++) { while (k < this.f.length && this.f[k] <= f) k++; this.pre.push(k); }
      (parent || scene).add(me); return this;
    };
    Batch.prototype.show = function (s) {
      s = clamp(s, 0, N); var i = Math.floor(s), a = this.pre[i], b = this.pre[Math.min(i + 1, N)];
      this.mesh.count = Math.round(a + (b - a) * (s - i)); this.mesh.visible = this.mesh.count > 0;
    };

    /* ---------- edificio: interpretacion del Sanatorio Nordelta ---------- */
    var N = 6, floors = [], y0 = 0.2;
    for (var i = 0; i < N; i++) { var h = i ? 4.2 : 5; floors.push({ y: y0, h: h }); y0 += h; }
    var TOP = y0, CT = TOP + 3.6;
    /* plantas: cubo de esquina, ala derecha (hacia -z), ala izquierda (hacia -x) */
    var RC = { x0: 0, x1: 26, z0: 2, z1: 26 }, RR = { x0: 5, x1: 24.6, z0: -42, z1: 2 }, RL = { x0: -44, x1: 0, z0: 6, z1: 24.6 }, plan = [RC, RR, RL];
    var concrete = std(0xa9a69f, 0.92), pale = std(0xd6cdc0, 0.62), dark = std(0x2a2f38, 0.5, 0.4), bronze = std(0x70503d, 0.55, 0.25, 0.8), grey = std(0x8f9296, 0.7);
    var glass = std(0x2b4a66, 0.06, 0.85, 1.3);

    function winTex(k) {
      var c = document.createElement('canvas'); c.width = 128; c.height = 256; var g = c.getContext('2d');
      var gr = g.createLinearGradient(0, 0, 0, 256), warm = [['#ffe3ad', '#d98a45'], ['#ffd592', '#b96c34'], ['#fff0d2', '#cf9a63'], ['#eaf0ee', '#93a5a6']][k];
      gr.addColorStop(0, warm[0]); gr.addColorStop(1, warm[1]); g.fillStyle = gr; g.fillRect(0, 0, 128, 256);
      g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(14, 14, 44, 9); g.fillRect(74, 14, 44, 9);
      if (k === 1) { g.fillStyle = 'rgba(120,64,30,.4)'; for (var i = 0; i < 9; i++) g.fillRect(i * 9, 0, 5, 256); }
      if (k === 2) { g.fillStyle = 'rgba(60,34,18,.45)'; g.fillRect(78, 120, 26, 136); }
      if (k === 3) { g.fillStyle = 'rgba(30,50,60,.4)'; g.fillRect(0, 180, 128, 12); }
      var t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t;
    }
    var plane = new T.PlaneGeometry(1, 1);
    var cols = new Batch(box, concrete, 1, 1), slabs = new Batch(box, concrete, 1, 1), cores = new Batch(box, concrete, 1, 1);
    var panes = new Batch(plane, glass, 1, 0), fins = new Batch(box, pale, 1, 1), bands = new Batch(box, dark, 0, 1), sills = new Batch(box, dark, 0, 0), louv = new Batch(box, bronze, 1, 1), pil = new Batch(box, grey, 1, 1);
    var lits = [0, 1, 2, 3].map(function (k) { return new Batch(plane, new T.MeshBasicMaterial({ map: winTex(k), color: new T.Color().setRGB(1.35, 1.2, 1.05) }), 0, 0); });

    /* cara: origen, direccion a lo largo (u), normal (n), largo */
    function face(a, u, n, len) {
      var ry = Math.atan2(n[0], n[1]);
      return {
        len: len,
        box: function (b, t, y, off, w, h, th, f) { b.add(M(a[0] + u[0] * t + n[0] * off, y, a[1] + u[1] * t + n[1] * off, w, h, th, ry), f); },
        pane: function (t, y, off, w, h, f, lit) {
          panes.add(M(a[0] + u[0] * t + n[0] * off, y, a[1] + u[1] * t + n[1] * off, w, h, 1, ry), f);
          if (lit != null) lits[lit].add(M(a[0] + u[0] * t + n[0] * (off + 0.04), y, a[1] + u[1] * t + n[1] * (off + 0.04), w - 0.1, h - 0.1, 1, ry), f);
        }
      };
    }
    var fRight = face([RR.x1, RR.z1], [0, -1], [1, 0], 44), fRback = face([RR.x0, RR.z0], [0, 1], [-1, 0], 48), fRend = face([RR.x1, RR.z0], [-1, 0], [0, -1], 19.6);
    var fLeft = face([RL.x1, RL.z1], [-1, 0], [0, 1], 44), fLback = face([RL.x0, RL.z0], [1, 0], [0, -1], 49), fLend = face([RL.x0, RL.z1], [0, -1], [-1, 0], 18.6);
    var cFront = face([RC.x1, RC.z1], [-1, 0], [0, 1], 26), cSide = face([RC.x1, RC.z1], [0, -1], [1, 0], 24);

    function wing(F, kind) {
      var mw = 2.2, n = Math.round(F.len / mw), w = F.len / n;
      floors.forEach(function (L, i) {
        var run = 0, win = true, room = 0, on = false, k = 1;
        for (var j = 0; j < n; j++) {
          var t = (j + 0.5) * w, g = 0.05;
          if (run-- <= 0) { win = !win || R() < 0.15; run = win ? 3 + Math.floor(R() * 3) : (R() < 0.6 ? 0 : 1); }
          if (room-- <= 0) { room = 1 + Math.floor(R() * 3); on = R() < 0.6; k = Math.floor(R() * 4); }
          var tall = kind === 'R' && i < 2 && j < n - 5, balc = kind === 'L' && (i === 3 || i === 4) && j > 2 && j < 11, small = kind === 'L' && i < 3;
          if (tall) { F.pane(t, L.y + L.h / 2, -1.6, w, L.h, i, on || R() < 0.5 ? k % 3 : null); if (j % 3 === 0) F.box(pil, t - w / 2 + 0.5, L.y + L.h / 2, -0.35, 1.0, L.h, 1.5, i); if (i === 1) F.box(fins, t, L.y + L.h - 0.3, 0, w, 0.6, 0.4, i); }
          else if (balc) { F.pane(t, L.y + L.h / 2, -1.9, w, L.h, i, on ? k : null); F.box(fins, t, L.y + 0.25, 0, w - g, 0.6, 0.4, i); F.box(sills, t, L.y + 1.55, 0.05, w, 0.07, 0.07, i); if (j % 4 === 3) F.box(fins, t, L.y + L.h / 2, -0.8, 0.5, L.h, 1.9, i); }
          else if (small ? j % 3 !== 0 : win) {
            var s = small ? 0.95 : w;
            F.box(fins, t, L.y + 0.7, 0, w - g, 1.4 - g, 0.4, i); F.box(fins, t, L.y + L.h - 0.5, 0, w - g, 1.0 - g, 0.4, i);
            F.pane(t, L.y + L.h / 2 + 0.2, -0.05, s, L.h - 2.3, i, on ? k : null);
            if (small) { F.box(fins, t - w / 2 + 0.31, L.y + L.h / 2 + 0.2, 0, 0.6, L.h - 2.3, 0.4, i); F.box(fins, t + w / 2 - 0.31, L.y + L.h / 2 + 0.2, 0, 0.6, L.h - 2.3, 0.4, i); }
            else F.box(sills, t - w / 2, L.y + L.h / 2 + 0.2, 0, 0.07, L.h - 2.4, 0.14, i);
          } else F.box(fins, t, L.y + L.h / 2, 0, w - g, L.h - g, 0.4, i);
        }
      });
    }
    wing(fRight, 'R'); wing(fLeft, 'L'); wing(fRback, 'B'); wing(fRend, 'B'); wing(fLback, 'B'); wing(fLend, 'B');

    [cFront, cSide].forEach(function (F, fi) {
      var n = 13, w = F.len / n;
      floors.forEach(function (L, i) {
        var room = 0, on = false, k = 0;
        for (var j = 0; j < n; j++) {
          var t = (j + 0.5) * w;
          if (room-- <= 0) { room = 1 + Math.floor(R() * 4); on = R() < (i < 2 ? 0.92 : 0.62); k = Math.floor(R() * 3); }
          F.pane(t, L.y + L.h / 2, i ? 0 : -1.2, w, L.h, i, on ? k : null);
          F.box(sills, t - w / 2, L.y + L.h / 2, i ? 0.05 : -1.15, 0.09, L.h, 0.16, i);
        }
        if (i) F.box(bands, F.len / 2, L.y, 0.05, F.len, 0.26, 0.14, i);
      });
      /* parasoles de bronce, con puntas irregulares */
      for (var y = 9.9, r = 0; y < CT - 0.4; y += 0.46, r++) {
        var fl = clamp(Math.floor((y - 5.2) / 4.2) + 1, 1, N - 1), sparse = y < 12.5 ? 0.45 : (y > 17 && y < 21 ? 0.16 : 0.05), end = F.len + 0.4 + R() * 1.7;
        for (var a = -1.0; a < end; ) { var l = Math.min(3 + R() * 6, end - a); if (R() > sparse) F.box(louv, a + l / 2, y, 1.1, l, 0.17, 0.3, fl); a += l; }
      }
      for (j = 0; j <= 6; j++) for (i = 1; i < N; i++) F.box(louv, j * F.len / 6, floors[i].y + 2.1 + (i > 1 ? 0 : 1.1), 0.9, 0.12, i > 1 ? 4.2 : 2, 0.12, i);
    });

    plan.forEach(function (Q) {
      var w = Q.x1 - Q.x0, d = Q.z1 - Q.z0, nx = Math.round(w / 6.5), nz = Math.round(d / 6.5);
      Q.nx = nx; Q.nz = nz;
    });
    floors.forEach(function (L, i) {
      plan.forEach(function (Q) {
        var w = Q.x1 - Q.x0 - 0.5, d = Q.z1 - Q.z0 - 0.5, cx = (Q.x0 + Q.x1) / 2, cz = (Q.z0 + Q.z1) / 2;
        for (var a = 0; a <= Q.nx; a++) for (var b = 0; b <= Q.nz; b++) cols.add(M(cx + (a / Q.nx - 0.5) * (w - 4.4), L.y + L.h / 2, cz + (b / Q.nz - 0.5) * (d - 4.4), 0.65, L.h, 0.65), i);
        slabs.add(M(cx, L.y + L.h - 0.18, cz, w, 0.36, d), i);
      });
      cores.add(M(8, L.y + L.h / 2, 9, 7, L.h, 7), i); cores.add(M(-30, L.y + L.h / 2, 14, 5, L.h, 6), i); cores.add(M(14, L.y + L.h / 2, -30, 6, L.h, 5), i);
    });
    [cols, slabs, cores, panes, fins, bands, sills, louv, pil].forEach(function (b) { b.build(); });
    lits.forEach(function (b) { for (var i = b.l.length - 1; i > 0; i--) { var j = Math.floor(R() * (i + 1)), t = b.l[i]; b.l[i] = b.l[j]; b.l[j] = t; } b.build(); });

    /* remate, marquesina y cartel */
    var roof = new T.Group(); scene.add(roof);
    function solid(m, mat, parent) { var o = new T.Mesh(box, mat); o.applyMatrix4(m); o.castShadow = o.receiveShadow = true; (parent || scene).add(o); return o; }
    solid(M(13, TOP + 1.7, 13.5, 22, 3.4, 20), dark, roof);
    solid(M(12.8, CT, 13.8, 29.4, 0.5, 27.2), bronze, roof);
    solid(M(RR.x1 - 0.1, TOP + 0.4, -20, 0.5, 0.9, 44), pale, roof); solid(M(-22, TOP + 0.4, RL.z1 - 0.1, 44, 0.9, 0.5), pale, roof);
    solid(M(RR.x0, TOP + 0.4, -20, 0.5, 0.9, 44), pale, roof); solid(M(-22, TOP + 0.4, RL.z0, 44, 0.9, 0.5), pale, roof);
    solid(M(14, TOP + 1.4, -26, 9, 2.8, 14), grey, roof); solid(M(-28, TOP + 1.4, 15, 14, 2.8, 8), grey, roof);
    solid(M(15, 5.5, 28.6, 31, 0.32, 5.6), dark, roof); solid(M(28.6, 5.5, 15.5, 5.6, 0.32, 27), dark, roof);
    [[2, 30.6], [11, 30.6], [20, 30.6], [30.4, 30.4], [30.6, 20], [30.6, 11], [30.6, 3]].forEach(function (c) { solid(M(c[0], 2.8, c[1], 0.3, 5.4, 0.3), grey, roof); });
    var sg = document.createElement('canvas'); sg.width = 1024; sg.height = 256; var sx = sg.getContext('2d');
    sx.fillStyle = '#fff'; sx.font = '600 104px Archivo, Arial, sans-serif'; sx.fillText('SANATORIO', 8, 108); sx.fillText('NORDELTA', 8, 224);
    var st = new T.CanvasTexture(sg); st.encoding = T.sRGBEncoding; st.anisotropy = 4;
    var sign = new T.Mesh(plane, new T.MeshBasicMaterial({ map: st, transparent: true, depthWrite: false })); sign.scale.set(14, 3.5, 1); sign.position.set(9.5, TOP + 1.5, 27.55); sign.renderOrder = 1; roof.add(sign);

    /* armaduras y barandas del piso en curso */
    var steel = std(0x8a4b2c, 0.7, 0.4), yel = std(0xffc72c, 0.6);
    var temp = [(function () {
      var g = new T.Group(), rb = new Batch(box, steel, 0, 0), rl = new Batch(box, yel, 0, 0);
      plan.forEach(function (Q) {
        var w = Q.x1 - Q.x0 - 0.5, d = Q.z1 - Q.z0 - 0.5, cx = (Q.x0 + Q.x1) / 2, cz = (Q.z0 + Q.z1) / 2, a, b, k;
        for (a = 0; a <= Q.nx; a++) for (b = 0; b <= Q.nz; b++) for (k = 0; k < 4; k++) rb.add(M(cx + (a / Q.nx - 0.5) * (w - 4.4) + (k % 2 ? 0.22 : -0.22), 0.8, cz + (b / Q.nz - 0.5) * (d - 4.4) + (k > 1 ? 0.22 : -0.22), 0.08, 1.6, 0.08));
        [0.55, 1.1].forEach(function (y) { rl.add(M(cx, y, cz + d / 2, w, 0.08, 0.08)); rl.add(M(cx + w / 2, y, cz, 0.08, 0.08, d)); });
        for (a = 0; a <= w / 2.4; a++) rl.add(M(cx - w / 2 + a * 2.4, 0.6, cz + d / 2, 0.08, 1.2, 0.08));
        for (a = 0; a <= d / 2.4; a++) rl.add(M(cx + w / 2, 0.6, cz - d / 2 + a * 2.4, 0.08, 1.2, 0.08));
      });
      rb.build(g); rl.build(g); scene.add(g); return g;
    })()];

    /* ---------- grua ---------- */
    var crane = new T.Group(), jib = new T.Group(), CH = 41; crane.position.set(-9, 0, -8); scene.add(crane);
    var mast = new Batch(box, yel, 0, 0), arm = new Batch(box, yel, 0, 0), V = function (x, y, z) { return new T.Vector3(x, y, z); }, q = 0.85;
    [[-q, -q], [q, -q], [q, q], [-q, q]].forEach(function (c, k, all) {
      var n = all[(k + 1) % 4]; mast.add(beam(V(c[0], 0, c[1]), V(c[0], CH, c[1]), 0.2));
      for (var y = 0, z = 0; y < CH; y += 2, z++) { mast.add(beam(V(z % 2 ? c[0] : n[0], y, z % 2 ? c[1] : n[1]), V(z % 2 ? n[0] : c[0], y + 2, z % 2 ? n[1] : c[1]), 0.09)); }
    });
    mast.build(crane); jib.position.y = CH; crane.add(jib);
    [[-0.7, 0], [0.7, 0]].forEach(function (c) { arm.add(beam(V(-13, 0, c[0]), V(40, 0, c[0]), 0.18)); });
    arm.add(beam(V(-2, 1.5, 0), V(39, 1.2, 0), 0.18));
    for (i = 0; i < 20; i++) { arm.add(beam(V(i * 2, 0, -0.7), V(i * 2 + 1, 1.4, 0), 0.07)); arm.add(beam(V(i * 2 + 1, 1.4, 0), V(i * 2 + 2, 0, 0.7), 0.07)); }
    arm.add(beam(V(0, 0, 0), V(0, 7.5, 0), 0.35)); arm.add(beam(V(0, 7.5, 0), V(26, 1.4, 0), 0.07)); arm.add(beam(V(0, 7.5, 0), V(-12, 0, 0), 0.07));
    arm.build(jib);
    solid(M(-11.5, -1.2, 0, 3, 2.6, 1.8), concrete, jib); solid(M(1.4, -1.4, 1.3, 1.8, 2, 1.6), pale, jib);
    var hook = new T.Group(); jib.add(hook); solid(M(0, -1.6, 0, 0.05, 3.2, 0.05), dark, hook); solid(M(0, -3.3, 0, 4.4, 0.35, 0.5), steel, hook); hook.position.x = 24;
    crane.traverse(function (o) { o.castShadow = false; });

    /* ---------- entorno ---------- */
    var PX = 122, PZ = 122, ground = new T.Mesh(new T.PlaneGeometry(1400, 1400), std(0x3b3f46, 0.95, 0, 0.4));
    ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
    var walk = new Batch(box, std(0x9b9a96, 0.9), 0, 1), lawn = new Batch(box, std(0x4b6238, 1, 0, 0.3), 0, 1), mark = new Batch(box, new T.MeshStandardMaterial({ color: 0xd9d9d4, roughness: 0.9 }), 0, 1);
    var cityPos = [], cityNor = [], cityUv = [], cityIdx = [], tr = [];
    function cityBox(x, z, w, h, d) {
      var g = new T.BoxGeometry(w, h, d), p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, base = cityPos.length / 3, ox = Math.floor(R() * 8) / 8, oy = Math.floor(R() * 8) / 8;
      for (var i = 0; i < p.count; i++) {
        cityPos.push(p.getX(i) + x, p.getY(i) + h / 2, p.getZ(i) + z); cityNor.push(n.getX(i), n.getY(i), n.getZ(i));
        if (Math.abs(n.getY(i)) > 0.5) cityUv.push(0.002, 0.002);
        else { var W = Math.abs(n.getX(i)) > 0.5 ? d : w; cityUv.push(ox + u.getX(i) * Math.round(W / 3) / 8, oy + u.getY(i) * Math.round(h / 3.2) / 8); }
      }
      var ix = g.index.array; for (i = 0; i < ix.length; i++) cityIdx.push(ix[i] + base);
    }
    for (var bx = -4; bx <= 3; bx++) for (var bz = -5; bz <= 3; bz++) {
      var cx = bx * PX, cz = bz * PZ;
      walk.add(M(cx, 0.08, cz, PX - 16, 0.16, PZ - 16));
      if (!bx && !bz) continue;
      if (bx >= 1 || bz >= 1) {
        if (bx <= 2 && bz <= 2) {
          lawn.add(M(cx, 0.14, cz, PX - 24, 0.2, PZ - 24));
          for (i = 0; i < 20; i++) tr.push([cx + (R() - 0.5) * (PX - 26), cz + (R() - 0.5) * (PZ - 26), 0.75 + R() * 0.55]);
        }
        continue;
      }
      for (var lx = 0; lx < 4; lx++) for (var lz = 0; lz < 3; lz++) {
        if (R() < 0.42) { for (i = 0; i < 4; i++) tr.push([cx + (lx - 1.5) * 25 + (R() - 0.5) * 18, cz + (lz - 1) * 30 + (R() - 0.5) * 20, 0.9 + R() * 0.7]); continue; }
        var ww = 15 + R() * 4, dd = 15 + R() * 4, far = Math.max(-bx, -bz);
        cityBox(cx + (lx - 1.5) * 25, cz + (lz - 1) * 30, ww, (far > 1 ? 7 + R() * 15 : 5 + R() * 7), dd);
      }
    }
    var cg = new T.BufferGeometry();
    cg.setAttribute('position', new T.Float32BufferAttribute(cityPos, 3)); cg.setAttribute('normal', new T.Float32BufferAttribute(cityNor, 3)); cg.setAttribute('uv', new T.Float32BufferAttribute(cityUv, 2)); cg.setIndex(cityIdx);
    function cityTex(em) {
      var c = document.createElement('canvas'); c.width = c.height = 512; var g = c.getContext('2d'), s = 64; seed = 99;
      g.fillStyle = em ? '#000' : '#b9b6b0'; g.fillRect(0, 0, 512, 512);
      for (var x = 0; x < 8; x++) for (var y = 0; y < 8; y++) {
        var r = R(), r2 = R();
        if (em) { if (r < 0.3) { g.fillStyle = r2 < 0.7 ? '#ffbe73' : '#ffe6bd'; g.globalAlpha = 0.35 + r2 * 0.6; g.fillRect(x * s + 16, y * s + 14, 32, 34); g.globalAlpha = 1; } }
        else { g.fillStyle = r < 0.5 ? '#55606c' : '#6b7683'; g.fillRect(x * s + 16, y * s + 14, 32, 34); g.fillStyle = 'rgba(0,0,0,.13)'; g.fillRect(x * s, y * s + 58, 64, 5); }
      }
      var t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 4; return t;
    }
    var cityMat = new T.MeshStandardMaterial({ map: cityTex(false), emissiveMap: cityTex(true), emissive: 0xffffff, emissiveIntensity: 0, roughness: 0.9, envMapIntensity: 0.6 });
    cityMat.userData.e = 0.6; mats.push(cityMat); var city = new T.Mesh(cg, cityMat); city.receiveShadow = true; scene.add(city);
    seed = 41;
    [-1, 1].forEach(function (s) {
      for (var k = -24; k <= 24; k++) { mark.add(M(k * 7, 0.03, s * PZ / 2, 3, 0.02, 0.16)); mark.add(M(s * PX / 2, 0.03, k * 7, 0.16, 0.02, 3)); }
      for (k = 0; k < 9; k++) { mark.add(M(PX / 2 - 10.5, 0.03, s * PZ / 2 - 5.4 + k * 1.35, 3, 0.02, 0.6)); mark.add(M(PX / 2 - 5.4 + k * 1.35, 0.03, s * (PZ / 2 - 10.5), 0.6, 0.02, 3)); }
    });
    walk.build(); lawn.build(); mark.build();

    /* arboles */
    var blob = new T.IcosahedronGeometry(1, 4), bp = blob.attributes.position;
    for (i = 0; i < bp.count; i++) { var a1 = bp.getX(i), a2 = bp.getY(i), a3 = bp.getZ(i), f = 1 + 0.13 * Math.sin(a1 * 7 + a2 * 5) + 0.11 * Math.sin(a3 * 9 - a2 * 6); bp.setXYZ(i, a1 * f, a2 * f, a3 * f); }
    var bn = blob.attributes.normal; for (i = 0; i < bp.count; i++) { var nv = new T.Vector3(bp.getX(i), bp.getY(i) + 0.15, bp.getZ(i)).normalize(); bn.setXYZ(i, nv.x, nv.y, nv.z); }
    function trees(list, parent) {
      var lv = new Batch(blob, std(0xffffff, 1, 0, 0.12), 1, 1), tk = new Batch(box, std(0x4a3a2c, 1), 1, 0), colr = [];
      list.forEach(function (t) {
        var y = t[3] || 0.1, s = t[2]; tk.add(M(t[0], y + 1.6 * s, t[1], 0.28 * s, 3.4 * s, 0.28 * s));
        for (var k = 0; k < 4; k++) { var r = (1.5 + R() * 0.8) * s; lv.add(M(t[0] + (R() - 0.5) * 2.4 * s, y + (3.9 + R() * 2.3) * s, t[1] + (R() - 0.5) * 2.4 * s, r, r * 0.86, r, R() * 6)); colr.push(new T.Color().setHSL(0.25 + R() * 0.07, 0.3 + R() * 0.12, 0.17 + R() * 0.1)); }
      });
      lv.build(parent); tk.build(parent); colr.forEach(function (c, i) { lv.mesh.setColorAt(i, c); });
    }
    for (i = -5; i <= -1; i++) { tr.push([i * 10 + 4, 49.5, 0.7 + R() * 0.2]); tr.push([49.5, i * 10 + 2, 0.7 + R() * 0.2]); }
    trees(tr);
    var garden = new T.Group(); scene.add(garden); var gl = [];
    [[8, 38], [20, 39], [38, 20], [39, 7], [-14, 32], [-26, 32], [33, -14], [33, -28]].forEach(function (c) { gl.push([c[0], c[1], 0.42 + R() * 0.14, 0.2]); });
    [[14, 38.5, 24, 5], [38.5, 14, 5, 24], [-22, 32, 34, 5]].forEach(function (c) { var o = new T.Mesh(box, std(0x55703f, 1, 0, 0.3)); o.position.set(c[0], 0.28, c[1]); o.scale.set(c[2], 0.3, c[3]); o.receiveShadow = true; garden.add(o); });
    trees(gl, garden);

    /* acceso vehicular y autos estacionados */
    var asph = std(0x55585e, 0.95, 0, 0.3);
    [[-4, 44.2, 100, 5.6], [44.2, -4, 5.6, 100]].forEach(function (c) { var o = new T.Mesh(box, asph); o.position.set(c[0], 0.17, c[1]); o.scale.set(c[2], 0.06, c[3]); o.receiveShadow = true; garden.add(o); });
    [[36, -2, 0xe8e9ea], [36, -8, 0x2a2f38], [36, -20, 0xb9bdc2], [36, -36, 0x7c1f1c], [-34, 38, 0xdfe2e4], [-40, 38, 0x3b4653]].forEach(function (c) {
      var z = c[0] < 0; solid(M(c[0], 0.85, c[1], z ? 4.3 : 1.85, 0.8, z ? 1.85 : 4.3), std(c[2], 0.35, 0.4, 1), garden); solid(M(c[0], 1.45, c[1], z ? 2.3 : 1.6, 0.55, z ? 1.6 : 2.3), dark, garden);
    });

    /* cerco de obra */
    var fence = new T.Group(); scene.add(fence); var navy = std(0x15356f, 0.7), fw = 98, fd = 98;
    solid(M(0, 1.2, fd / 2, fw, 2.2, 0.12), navy, fence); solid(M(fw / 2, 1.2, 0, 0.12, 2.2, fd), navy, fence); solid(M(-fw / 2, 1.2, 0, 0.12, 2.2, fd), navy, fence);
    solid(M(0, 2.35, fd / 2, fw, 0.14, 0.18), yel, fence); solid(M(fw / 2, 2.35, 0, 0.18, 0.14, fd), yel, fence);
    [[-34, 38, 9, 2.6, 3], [-34, 38, 9, 2.6, 3, 2.7]].forEach(function (b, k) { solid(M(b[0], 1.5 + (b[5] || 0), b[1], b[2], b[3], b[4]), k ? pale : navy, fence); });
    for (i = 0; i < 4; i++) solid(M(36 + i * 1.3, 0.6, -14, 0.9, 0.8, 8), i % 2 ? steel : concrete, fence);

    /* luminarias y autos */
    function glowTex() {
      var c = document.createElement('canvas'); c.width = c.height = 64; var g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.2, 'rgba(255,255,255,.45)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c);
    }
    var gt = glowTex(), poles = new Batch(box, dark, 0, 0), lp = [], pools = new Batch(plane, new T.MeshBasicMaterial({ map: gt, color: 0xffb765, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false }), 0, 0);
    function pool(x, z, s) { O.position.set(x, 0.22, z); O.rotation.set(-Math.PI / 2, 0, 0); O.scale.set(s, s, 1); O.updateMatrix(); pools.add(O.matrix.clone()); O.rotation.set(0, 0, 0); }
    function lamp(x, z) { poles.add(M(x, 3.6, z, 0.14, 7.2, 0.14)); lp.push(x, 7.2, z); pool(x, z, 17); }
    for (i = -2; i <= 2; i++) { lamp(i * 17 + 5, PZ / 2 - 8.6); lamp(i * 17 - 4, PZ / 2 + 8.6); lamp(PX / 2 - 8.6, i * 13 + 3); lamp(PX / 2 + 8.6, i * 13 - 4); }
    poles.build(); pools.build(); pools.mesh.renderOrder = 2;
    function pts(arr, col, size) { var g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(arr, 3)); var p = new T.Points(g, new T.PointsMaterial({ map: gt, color: col, size: size, transparent: true, blending: T.AdditiveBlending, depthWrite: false, fog: false })); p.frustumCulled = false; p.renderOrder = 3; scene.add(p); return p; }
    var lampGlow = pts(lp, 0xffc987, 4.2);
    var NC = 9, carB = new T.InstancedMesh(box, std(0xffffff, 0.35, 0.5, 1), NC), carC = new T.InstancedMesh(box, std(0x161b22, 0.2, 0.6, 1), NC), cars = [];
    var hd = pts(new Array(NC * 6).fill(0), 0xfff0d0, 2.4), tl = pts(new Array(NC * 6).fill(0), 0xff3322, 1.8);
    [0xd8dce0, 0x23303f, 0xa62b25, 0xeceae4, 0x5b6670, 0x1d1f24, 0xc9ced2, 0x2f4d7a, 0x8d9297].forEach(function (c, i) { carB.setColorAt(i, new T.Color(c)); cars.push({ ax: i % 2, dir: i % 4 < 2 ? 1 : -1, o: R() * 260, v: 7 + R() * 4 }); });
    carB.castShadow = false; carB.frustumCulled = carC.frustumCulled = false; scene.add(carB, carC);
    function moveCars(t) {
      var H = hd.geometry.attributes.position, L = tl.geometry.attributes.position;
      cars.forEach(function (c, i) {
        var s = (((c.o + t * c.v) % 260) - 130) * c.dir, lane = (c.ax ? PX : PZ) / 2 + (c.ax ? c.dir * 2.6 : -c.dir * -2.6);
        var x = c.ax ? lane : s, z = c.ax ? s : lane, w = c.ax ? 1.8 : 4.3, d = c.ax ? 4.3 : 1.8;
        carB.setMatrixAt(i, M(x, 0.72, z, w, 0.75, d)); carC.setMatrixAt(i, M(x, 1.28, z, c.ax ? 1.6 : 2.3, 0.55, c.ax ? 2.3 : 1.6));
        for (var k = 0; k < 2; k++) { var e = k ? 0.65 : -0.65, f = c.dir * 2.25; H.setXYZ(i * 2 + k, x + (c.ax ? e : f), 0.75, z + (c.ax ? f : e)); L.setXYZ(i * 2 + k, x + (c.ax ? e : -f), 0.8, z + (c.ax ? -f : e)); }
      });
      carB.instanceMatrix.needsUpdate = carC.instanceMatrix.needsUpdate = H.needsUpdate = L.needsUpdate = true;
    }

    /* ---------- estado ---------- */
    var p = -1, target = null, yaw = 0.62, pitch = 0.035, vyaw = 0, W = 0, Hh = 0;
    function setP(v) {
      p = v;
      var s = clamp(p / 0.5, 0, 1) * N, f = clamp((p - 0.33) / 0.5, 0, 1) * N, l = clamp((p - 0.8) / 0.19, 0, 1), d = smooth(0.42, 0.94, p);
      cols.show(s); cores.show(Math.floor(s + 0.6)); slabs.show(Math.floor(s + 0.25));
      [panes, fins, sills, pil].forEach(function (b) { b.show(f); }); louv.show(clamp((p - 0.5) / 0.34, 0, 1) * N); bands.show(Math.floor(f + 0.1));
      lits.forEach(function (b) { b.mesh.count = Math.round(b.l.length * l); b.mesh.visible = l > 0; });
      roof.visible = f >= N - 0.05; garden.visible = p > 0.86; garden.scale.setScalar(1);
      var cur = Math.floor(s + 0.25), Y = cur > 0 ? floors[cur - 1].y + floors[cur - 1].h : 0.2, on = p < 0.52;
      temp[0].visible = on; temp[0].position.y = Y;
      crane.visible = p < 0.9; crane.position.y = -60 * smooth(0.84, 0.9, p); fence.visible = p < 0.86;
      skyU.d.value = d;
      scene.fog.color.setRGB(Math.pow(mix(0.79, 0.27, d), 2.2), Math.pow(mix(0.86, 0.31, d), 2.2), Math.pow(mix(0.90, 0.44, d), 2.2));
      scene.fog.far = mix(520, 430, d);
      mats.forEach(function (m) { m.envMapIntensity = m.userData.e * mix(0.8, m === glass ? 0.9 : 0.42, d); }); hemi.intensity = mix(0.55, 0.42, d); hemi.color.setHex(0xbfd4ea).lerp(new T.Color(0x86a4d8), d);
      sun.intensity = mix(2.9, 0.8, d); sun.color.setHex(0xfff0dc).lerp(new T.Color(0xffc096), d);
      cityMat.emissiveIntensity = d * 0.85; lampGlow.material.opacity = d; pools.mat.opacity = d * 0.3; hd.material.opacity = d * 0.9; tl.material.opacity = d * 0.9;
      renderer.toneMappingExposure = mix(0.95, 1.15, d);
      renderer.shadowMap.needsUpdate = true;
      if (opts.onProgress) opts.onProgress(p);
    }
    function resize() {
      var r = canvas.parentNode, w = r.clientWidth, h = r.clientHeight;
      if (!w || !h || (w === W && h === Hh)) return;
      W = w; Hh = h; renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75)); renderer.setSize(w, h, false);
      camera.aspect = w / h; var wide = w > 900;
      camera.setViewOffset(w, h, wide ? -w * 0.205 : 0, wide ? h * 0.02 : h * 0.17, w, h); camera.updateProjectionMatrix();
    }
    function draw(t) {
      var dist = W > 900 ? 122 : 122 * clamp(1.05 / camera.aspect, 1, 1.9);
      camera.position.set(Math.sin(yaw) * Math.cos(pitch) * dist, 11 + Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist);
      camera.lookAt(4, 13, 4); sky.position.copy(camera.position);
      jib.rotation.y = 0.15 + Math.sin(t * 0.18) * 0.55; hook.position.x = 24 + Math.sin(t * 0.31) * 7;
      moveCars(t); renderer.render(scene, camera);
    }
    var mq = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false }, seen = true, raf = 0, last = 0, clock = 0, drag = null, idle = 0, dead = false;
    function loop(now) {
      raf = 0; if (dead) return;
      var dt = Math.min(0.05, (now - (last || now)) / 1000); last = now; resize();
      if (!mq.matches) { clock += dt; if (!drag) { idle += dt; if (idle > 2) yaw = yaw + (0.6 + Math.sin(clock * 0.09) * 0.16 - yaw) * dt * 0.35; } }
      if (!drag) { yaw = clamp(yaw + vyaw, -0.35, 1.5); vyaw *= 0.92; }
      if (target != null) { var st = dt * target.v; if (Math.abs(target.to - p) <= st) { setP(target.to); target = null; } else setP(p + Math.sign(target.to - p) * st); }
      if (W) draw(clock);
      if (seen && (!mq.matches || target || drag || Math.abs(vyaw) > 1e-4)) kick();
    }
    function kick() { if (!raf && !dead) raf = requestAnimationFrame(loop); }
    function down(e) { drag = { x: e.clientX, y: e.clientY }; vyaw = 0; try { canvas.setPointerCapture(e.pointerId); } catch (x) {} kick(); }
    function move(e) { if (!drag) return; var s = 3.2 / (W || 1000), dx = (e.clientX - drag.x) * s; yaw = clamp(yaw - dx, -0.35, 1.5); vyaw = -dx * 0.6; if (e.pointerType === 'mouse') pitch = clamp(pitch + (e.clientY - drag.y) * 0.0022, -0.05, 0.55); drag = { x: e.clientX, y: e.clientY }; }
    function up() { drag = null; idle = 0; kick(); }
    canvas.addEventListener('pointerdown', down); canvas.addEventListener('pointermove', move); canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
    var ro = window.ResizeObserver ? new ResizeObserver(function () { kick(); }) : null; if (ro) ro.observe(canvas.parentNode);
    var io = window.IntersectionObserver ? new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; last = 0; if (seen) kick(); }) : null; if (io) io.observe(canvas);
    if (mq.addEventListener) mq.addEventListener('change', kick);

    var api = {
      set: function (v) { target = null; setP(clamp(v, 0, 1)); kick(); },
      go: function (v, secs) { if (mq.matches) return api.set(v); target = { to: v, v: Math.max(0.02, Math.abs(v - p) / (secs || 3)) }; kick(); },
      still: function (v, t, y) { target = null; setP(v); if (y != null) yaw = y; resize(); draw(t || 0); },
      dispose: function () { dead = true; cancelAnimationFrame(raf); if (ro) ro.disconnect(); if (io) io.disconnect(); renderer.dispose(); }
    };
    resize();
    if (mq.matches || opts.intro === false) setP(1); else { setP(0.1); target = { to: 1, v: 0.9 / 10 }; }
    kick();
    return api;
  }
