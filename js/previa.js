/* Bruce Containers · prévia conceitual instantânea em folha A1 */
(function () {
  "use strict";
  const form = document.getElementById("form-previa"); if (!form || !window.THREE) return;
  const T = THREE, C = window.BC_CONFIG;
  const $ = s => document.querySelector(s);
  const n2 = (v, d = 2) => Number(v).toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const brl = n => "R$ " + Math.round(n).toLocaleString("pt-BR");
  const CORES = { grafite: [36, 52, 74], preto: [24, 26, 30], branco: [222, 226, 230], musgo: [62, 78, 58], corten: [120, 62, 34] };

  /* ---------- texturas procedurais ---------- */
  function texOnda(rgb) {
    const c = document.createElement("canvas"); c.width = 512; c.height = 8; const g = c.getContext("2d");
    for (let x = 0; x < 512; x++) { const v = Math.sin(x / 512 * Math.PI * 2 * 16); const k = .8 + v * .2; g.fillStyle = `rgb(${rgb[0] * k | 0},${rgb[1] * k | 0},${rgb[2] * k | 0})`; g.fillRect(x, 0, 1, 8); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 16; return t;
  }
  function texRuido(base, var_, w = 512, linhas) {
    const c = document.createElement("canvas"); c.width = c.height = w; const g = c.getContext("2d"); const im = g.createImageData(w, w);
    for (let i = 0; i < w * w; i++) { const y = (i / w) | 0; let r = (Math.random() - .5) * var_; if (linhas) r += Math.sin(y / w * Math.PI * 2 * linhas + Math.sin(i % w / 37) * 1.5) * var_ * .6; im.data[i * 4] = base[0] + r; im.data[i * 4 + 1] = base[1] + r; im.data[i * 4 + 2] = base[2] + r * .8; im.data[i * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 16; return t;
  }

  /* ---------- cena ---------- */
  function montar(o) {
    const cena = new T.Scene();
    const Lm = o.modelo === "20HC" ? 6.058 : 12.192, W = 2.438, H = 2.896, Z = 0.35;
    const M = {
      casco: new T.MeshStandardMaterial({ map: texOnda(CORES[o.cor] || CORES.grafite), metalness: .45, roughness: .42 }),
      mold: new T.MeshStandardMaterial({ color: o.cor === "branco" ? 0xc9ced4 : 0x161d28, metalness: .6, roughness: .38 }),
      vidro: new T.MeshPhysicalMaterial({ color: 0x020304, metalness: o.noite ? 0 : .55, roughness: .04, clearcoat: 1, clearcoatRoughness: .02, emissive: 0xffa04a, emissiveIntensity: o.noite ? .95 : .08, reflectivity: .9, envMapIntensity: .55 }),
      alu: new T.MeshStandardMaterial({ color: 0x14171b, metalness: .75, roughness: .28 }),
      mad: new T.MeshStandardMaterial({ color: 0x8a5430, roughness: .55 }),
      deck: new T.MeshStandardMaterial({ map: texRuido([112, 64, 36], 34, 256, 5), roughness: .65 }),
      conc: new T.MeshStandardMaterial({ map: texRuido([182, 178, 170], 26), roughness: .92 }),
      grama: new T.MeshStandardMaterial({ map: texRuido([56, 88, 36], 20, 512), roughness: 1 }),
      folha: new T.MeshStandardMaterial({ color: 0x21451b, roughness: .9 }),
      folha2: new T.MeshStandardMaterial({ color: 0x2e5726, roughness: .9 }),
      mata: new T.MeshStandardMaterial({ color: 0x1d3a1a, roughness: 1 }),
      tronco: new T.MeshStandardMaterial({ color: 0x4a3426, roughness: 1 }),
      agua: new T.MeshPhysicalMaterial({ color: 0x1a8aa0, roughness: .05, metalness: .1, clearcoat: 1, transparent: true, opacity: .9 }),
      lar: new T.MeshStandardMaterial({ color: 0xF28A1E, roughness: .4 })
    };
    M.grama.map.repeat.set(70, 70);
    const objs = [];
    const cx = (w, h, d, x, y, z, m, ry = 0, sombra = true) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.rotation.y = ry; b.castShadow = sombra; b.receiveShadow = true; cena.add(b); objs.push(b); return b; };
    // módulo container local: eixo longo em X; face frontal em +Z
    function modulo(x, y, z, ry, frente) {
      const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; cena.add(g);
      const add = (w, h, d, px, py, pz, m) => { const b = new T.Mesh(new T.BoxGeometry(w, h, d), m); b.position.set(px, py, pz); b.castShadow = b.receiveShadow = true; g.add(b); };
      add(Lm - .3, H - .3, W - .06, 0, H / 2, 0, M.casco);
      [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz]) => add(.16, H, .16, sx * (Lm / 2 - .08), H / 2, sz * (W / 2 - .08), M.mold));
      [.08, H - .07].forEach(py => { add(Lm, .16, .14, 0, py, W / 2 - .07, M.mold); add(Lm, .16, .14, 0, py, -W / 2 + .07, M.mold); add(.14, .16, W, Lm / 2 - .07, py, 0, M.mold); add(.14, .16, W, -Lm / 2 + .07, py, 0, M.mold); });
      if (frente) {
        const zf = W / 2 + .005;
        const vaos = Lm > 7 ? [[-3.6, 3.6], [1.2, 2.8]] : [[-0.9, 3.4]];
        vaos.forEach(([vx, vw]) => { add(vw + .12, 2.37, .08, vx, 1.38, zf, M.alu); add(vw, 2.25, .09, vx, 1.38, zf + .004, M.vidro); const nm = Math.max(1, Math.round(vw / 1.2)); for (let i = 1; i < nm; i++) add(.05, 2.25, .1, vx - vw / 2 + i * vw / nm, 1.38, zf + .006, M.alu); });
        if (o.ripado) { const x0 = Lm > 7 ? 3.4 : 2.0, n = Lm > 7 ? 30 : 10; for (let i = 0; i < n; i++) add(.05, 2.5, .05, x0 + i * .09 - (n * .09) / 2 + .045 + (Lm > 7 ? 1.25 : 0), 1.45, W / 2 + .06, M.mad); }
      }
      return g;
    }
    // arranjos
    const mods = [];
    const A = o.arranjo;
    if (A === "1") mods.push([0, Z, 0, 0, 1]);
    if (A === "2") { mods.push([0, Z, W / 2, 0, 1]); mods.push([0, Z, -W / 2, 0, 0]); }
    if (A === "3") { mods.push([0, Z, W, 0, 1]); mods.push([0, Z, 0, 0, 0]); mods.push([0, Z, -W, 0, 0]); }
    if (A === "L") { mods.push([0, Z, 0, 0, 1]); mods.push([Lm / 2 - W / 2, Z, -(W / 2 + Lm / 2), Math.PI / 2, 0]); }
    if (A === "sobrado") { mods.push([0, Z, 0, 0, 1]); mods.push([0, Z + H, 0, 0, 1]); }
    if (A === "balanco") { mods.push([0, Z, 0, 0, 1]); mods.push([Lm > 7 ? 3.2 : 1.6, Z + H, -0.3, 0, 1]); }
    mods.forEach(m => modulo(m[0], m[1], m[2], m[3], m[4]));
    const frenteZ = Math.max(...mods.filter(m => m[3] === 0).map(m => m[2])) + W / 2;
    const larg = Lm + (A === "balanco" ? (Lm > 7 ? 3.2 : 1.6) : 0);
    const xMin = -Lm / 2, xMax = Lm / 2 + (A === "balanco" ? (Lm > 7 ? 3.2 : 1.6) : 0);
    // base, deck e pergolado
    const zMin = A === "L" ? -(W / 2 + Lm) : Math.min(...mods.map(m => m[2])) - W / 2;
    cx(Lm + .2, Z - .02, frenteZ - zMin + .2, 0, (Z - .02) / 2, (frenteZ + zMin) / 2, M.conc, 0, false);
    if (o.deck) {
      const dd = 3.2; cx(Lm - .2, Z - .06, dd, -.1, (Z - .06) / 2, frenteZ + dd / 2, M.conc, 0, false);
      for (let i = 0; i < Math.floor(dd / .15); i++) cx(Lm - .1, .04, .14, -.1, Z - .02, frenteZ + .08 + i * .15, M.deck, 0, false);
      if (o.pergolado) {
        [xMin + .4, 0, xMax - (A === "balanco" ? (Lm > 7 ? 3.6 : 2) : .4)].forEach(x => cx(.12, 2.6, .12, x, Z + 1.3, frenteZ + dd - .15, M.mold));
        cx(Lm - .2, .2, .15, -.1, Z + 2.68, frenteZ + dd - .15, M.mold);
        for (let i = 0; i < Math.floor((Lm - .4) / .5); i++) cx(.06, .18, dd + .1, xMin + .3 + i * .5, Z + 2.88, frenteZ + dd / 2, M.mad);
      }
    }
    if (o.cobertura) {
      const topo = Math.max(...mods.map(m => m[1])) + H + .45;
      const sobre = mods.filter(m => m[1] + H + .45 >= topo - .01);
      sobre.forEach(m => { const isRot = m[3] !== 0; const gw = isRot ? W + .8 : Lm + .8, gd = isRot ? Lm + .8 : W + .8; cx(gw, .1, gd, m[0], topo, m[2], M.mold); });
    }
    if (o.piscina) {
      const px = xMax + 2.2, pz = frenteZ + 1.2;
      cx(.8, 1.2, 6.2, px, .6, pz, M.casco); const ag = cx(2.25, .05, 5.8, px + 0, 1.17, pz, M.agua); ag.castShadow = false;
      cx(2.6, 1.15, .14, px, .58, pz - 3.05, M.casco); cx(2.6, 1.15, .14, px, .58, pz + 3.05, M.casco);
      cx(.14, 1.15, 6.2, px - 1.22, .58, pz, M.casco); cx(.14, 1.15, 6.2, px + 1.22, .58, pz, M.casco);
      cx(2.9, .06, 6.5, px, 1.22, pz, M.conc).material = M.conc; // borda
      objs[objs.length - 1].scale.set(1, 1, 1);
      const furo = cx(2.25, .07, 5.8, px, 1.23, pz, M.agua); furo.castShadow = false;
    }
    // terreno, calçada e paisagismo (fora de construções)
    const chao = new T.Mesh(new T.CircleGeometry(90, 64), M.grama); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; cena.add(chao);
    cx(2.0, .05, 16, xMin - 3.2, .025, frenteZ + 2, M.conc, 0, false);
    function arvore(x, z, h, r, s) {
      const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
      const t = new T.Mesh(new T.CylinderGeometry(.1, .17, h * .62, 10), M.tronco); t.position.set(x, h * .31, z); t.castShadow = true; cena.add(t);
      for (let k = 0; k < 16; k++) { const rr = r * (.3 + rnd() * .3); const f = new T.Mesh(new T.IcosahedronGeometry(rr, 2), k % 3 ? M.folha : M.folha2); f.position.set(x + (rnd() - .5) * r * 1.4, h * .6 + rnd() * h * .4, z + (rnd() - .5) * r * 1.4); f.scale.y = .85; f.castShadow = true; cena.add(f); }
    }
    for (let k = 0; k < 70; k++) { const a = k / 70 * Math.PI * 2, R = 46 + (k * 37 % 9); const b = new T.Mesh(new T.IcosahedronGeometry(3 + (k * 13 % 5) * .5, 1), M.mata); b.position.set(Math.cos(a) * R, 2.4 + (k * 7 % 4) * .6, Math.sin(a) * R); b.scale.y = 1.2; cena.add(b); }
    arvore(xMin - 5.5, zMin - 3, 5.6, 1.9, 3); arvore(xMax + 6, zMin - 4, 6, 2.1, 7); arvore(xMin - 7, frenteZ + 9, 4.8, 1.6, 11);
    for (let k = 0; k < 7; k++) { const b = new T.Mesh(new T.IcosahedronGeometry(.42, 2), k % 2 ? M.folha : M.folha2); b.position.set(xMin + .6 + k * .45, .3, frenteZ + (o.deck ? 3.6 : .5)); b.scale.y = .7; b.castShadow = true; cena.add(b); }
    // totem com assinatura
    (function () {
      const c = document.createElement("canvas"); c.width = 512; c.height = 1024; const g = c.getContext("2d");
      g.fillStyle = "#0D192A"; g.fillRect(0, 0, 512, 1024); g.fillStyle = "#fff"; g.font = "800 150px 'Barlow Condensed', Arial"; g.textAlign = "center"; g.fillText("BRUCE", 256, 250);
      g.fillStyle = "#F28A1E"; g.font = "600 56px 'Barlow Condensed', Arial"; g.fillText("C O N T A I N E R S", 256, 330); g.fillRect(0, 380, 512, 14);
      if (window.BC_SIG_IMG) g.drawImage(window.BC_SIG_IMG, 40, 470, 432, 244);
      g.fillStyle = "#E9EEF3"; g.font = "600 42px 'Barlow Condensed', Arial"; g.fillText("Eng. Bruce Flôres", 256, 900);
      const tx = new T.CanvasTexture(c); tx.encoding = T.sRGBEncoding;
      const b = new T.Mesh(new T.BoxGeometry(1.1, 2.2, .22), [M.mold, M.mold, M.mold, M.mold, new T.MeshStandardMaterial({ map: tx, roughness: .5 }), M.mold]);
      b.position.set(xMax + (o.piscina ? 5.2 : 3.2), 1.1, frenteZ + 5); b.rotation.y = -.5; b.castShadow = true; cena.add(b);
    })();
    // céu, luz e reflexos
    const cs = document.createElement("canvas"); cs.width = 4; cs.height = 512; const gc = cs.getContext("2d"); const gr = gc.createLinearGradient(0, 0, 0, 512);
    if (o.noite) { gr.addColorStop(0, "#14233d"); gr.addColorStop(.6, "#4a5d80"); gr.addColorStop(.8, "#d98a5a"); gr.addColorStop(1, "#3a3a40"); }
    else { gr.addColorStop(0, "#4f7fb8"); gr.addColorStop(.55, "#b9cde2"); gr.addColorStop(.78, "#f4d7b0"); gr.addColorStop(1, "#a8b39a"); }
    gc.fillStyle = gr; gc.fillRect(0, 0, 4, 512); const ceu = new T.CanvasTexture(cs); ceu.encoding = T.sRGBEncoding; ceu.mapping = T.EquirectangularReflectionMapping;
    cena.background = ceu; cena.fog = new T.Fog(o.noite ? 0x2b3448 : 0xc9d2d6, 75, 170);
    cena.add(new T.HemisphereLight(o.noite ? 0x7d8fb5 : 0xdfe9f5, 0x3a4a2a, o.noite ? .45 : .7));
    const sol = new T.DirectionalLight(o.noite ? 0xffb070 : 0xffe4c2, o.noite ? .55 : 1.7);
    sol.position.set(-18, o.noite ? 6 : 16, 16); sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096);
    Object.assign(sol.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 1, far: 80 }); sol.shadow.bias = -.0003; sol.shadow.radius = 3; cena.add(sol);
    if (o.noite) [xMin + 2, 0, xMax - 2].forEach(x => { const l = new T.PointLight(0xffa860, 1.4, 9, 2); l.position.set(x, Z + 2.5, frenteZ + 1.2); cena.add(l); });
    return { cena, box: { xMin, xMax, zMin, zMax: frenteZ + (o.deck ? 3.2 : 0), alt: Math.max(...mods.map(m => m[1])) + H }, Lm, W, H, mods };
  }

  function renderizar(o, largura, altura) {
    const cv = document.createElement("canvas"); cv.width = largura; cv.height = altura;
    const ren = new T.WebGLRenderer({ canvas: cv, antialias: true, preserveDrawingBuffer: true });
    ren.setPixelRatio(1); ren.setSize(largura, altura, false);
    ren.outputEncoding = T.sRGBEncoding; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = o.noite ? 1.15 : 1.05;
    ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.physicallyCorrectLights = false;
    const m = montar(o);
    const pm = new T.PMREMGenerator(ren); const env = pm.fromEquirectangular(m.cena.background).texture; m.cena.traverse(x => { const ms = Array.isArray(x.material) ? x.material : [x.material]; ms.forEach(mt => { if (mt && mt.isMeshPhysicalMaterial) { mt.envMap = env; mt.needsUpdate = true; } }); });
    const cam = new T.PerspectiveCamera(35, largura / altura, .1, 400);
    const cxm = (m.box.xMin + m.box.xMax) / 2, czm = (m.box.zMin + m.box.zMax) / 2, span = Math.max(m.box.xMax - m.box.xMin, m.box.zMax - m.box.zMin, 8);
    const d = span * 1.18 + 5;
    cam.position.set(cxm - d * .55, 1.6 + m.box.alt * .28, m.box.zMax + d * .8); cam.lookAt(cxm - 1.2, m.box.alt * .55, czm + .4);
    ren.render(m.cena, cam);
    const out = document.createElement("canvas"); out.width = largura; out.height = altura; out.getContext("2d").drawImage(cv, 0, 0);
    ren.dispose(); pm.dispose();
    return { img: out, m };
  }

  /* ---------- folha A1 (841 × 594 mm, NBR 16752) ---------- */
  function folhaA1(o, r) {
    const K = 4, Wp = 841 * K, Hp = 594 * K;
    const c = document.createElement("canvas"); c.width = Wp; c.height = Hp; const g = c.getContext("2d");
    const mm = v => v * K, F = (w, s, f) => `${w} ${mm(s)}px ${f || "'Barlow Condensed', 'Arial Narrow', Arial, sans-serif"}`;
    g.fillStyle = "#fff"; g.fillRect(0, 0, Wp, Hp);
    // quadro: margem esquerda 20 mm, demais 10 mm, linha 1,0 mm (A1)
    const X0 = mm(20), Y0 = mm(10), X1 = Wp - mm(10), Y1 = Hp - mm(10);
    g.lineWidth = mm(1); g.strokeStyle = "#0E1828"; g.strokeRect(X0, Y0, X1 - X0, Y1 - Y0);
    // faixa de título
    const fx = X0 + mm(2), fy = Y0 + mm(2), fw = X1 - X0 - mm(4), fh = mm(58);
    const grd = g.createLinearGradient(fx, 0, fx + fw, 0); grd.addColorStop(0, "#0D192A"); grd.addColorStop(1, "#122134");
    g.fillStyle = grd; g.fillRect(fx, fy, fw, fh); g.fillStyle = "#F28A1E"; g.fillRect(fx, fy + fh - mm(2.2), fw, mm(2.2));
    if (window.BC_EMB_IMG) g.drawImage(window.BC_EMB_IMG, fx + mm(8), fy + mm(9), mm(52), mm(38));
    g.fillStyle = "#fff"; g.font = F("800", 30); g.textBaseline = "alphabetic"; g.fillText("BRUCE", fx + mm(66), fy + mm(33));
    g.fillStyle = "#F28A1E"; g.font = F("600", 9.5); g.fillText("C O N T A I N E R S", fx + mm(66.5), fy + mm(45));
    g.textAlign = "right"; g.fillStyle = "#fff"; g.font = F("800", 21); g.fillText("PRÉVIA CONCEITUAL DO SEU PROJETO", fx + fw - mm(10), fy + mm(26));
    g.fillStyle = "#C9D3DF"; g.font = F("600", 9); g.fillText(`${(o.nome || "Seu projeto").toUpperCase()}${o.cidade ? " · " + o.cidade.toUpperCase() : ""} · ${o.titulo.toUpperCase()}`, fx + fw - mm(10), fy + mm(41));
    g.textAlign = "left";
    // render principal
    const rx = fx, ry = fy + fh + mm(6), rw = mm(548), NOTAS = mm(74), rh = Y1 - mm(2) - ry - NOTAS - mm(6);
    g.save(); g.beginPath(); g.rect(rx, ry, rw, rh); g.clip(); { const ar = r.img.width / r.img.height, dw = Math.max(rw, rh * ar), dh = dw / ar; g.drawImage(r.img, rx + (rw - dw) / 2, ry + (rh - dh) / 2, dw, dh); } g.restore();
    g.lineWidth = mm(.5); g.strokeStyle = "#0E1828"; g.strokeRect(rx, ry, rw, rh);
    g.fillStyle = "rgba(13,25,42,.82)"; g.fillRect(rx + mm(8), ry + rh - mm(24), mm(150), mm(16)); g.fillStyle = "#F28A1E"; g.fillRect(rx + mm(8), ry + rh - mm(24), mm(1.6), mm(16));
    g.fillStyle = "#fff"; g.font = F("700", 7); g.fillText("PERSPECTIVA 3D · " + o.titulo.toUpperCase(), rx + mm(14), ry + rh - mm(13.5));
    // coluna da direita
    const cxr = rx + rw + mm(8), cwr = X1 - mm(2) - cxr;
    // planta esquemática
    const ph = mm(205);
    g.fillStyle = "#F5F6F8"; g.fillRect(cxr, ry, cwr, ph); g.strokeStyle = "#0E1828"; g.lineWidth = mm(.35); g.strokeRect(cxr, ry, cwr, ph);
    g.fillStyle = "#56657a"; g.font = F("700", 5.2); g.fillText("PLANTA ESQUEMÁTICA · IMPLANTAÇÃO DOS MÓDULOS", cxr + mm(5), ry + mm(9));
    const B = r.m.box, spanX = B.xMax - B.xMin + 4, spanZ = B.zMax - B.zMin + 4;
    const esc = Math.min((cwr - mm(20)) / spanX, (ph - mm(30)) / spanZ);
    const ox = cxr + cwr / 2 - ((B.xMin + B.xMax) / 2) * esc, oy = ry + mm(16) + (ph - mm(26)) / 2 - ((B.zMin + B.zMax) / 2) * esc;
    const P = (x, z) => [ox + x * esc, oy + z * esc];
    if (o.deck) { const [a, b] = P(-r.m.Lm / 2 + .1, B.zMax - 3.2); g.fillStyle = "#e7c9a7"; g.fillRect(a, b, (r.m.Lm - .2) * esc, 3.2 * esc); g.fillStyle = "#7A4A22"; g.font = F("600", 4.2); g.fillText("DECK", a + mm(3), b + 3.2 * esc - mm(3)); }
    r.m.mods.forEach((md, i) => {
      const rot = md[3] !== 0, w = rot ? r.m.W : r.m.Lm, d = rot ? r.m.Lm : r.m.W; const [a, b] = P(md[0] - w / 2, md[2] - d / 2);
      const sup = md[1] > 1; g.fillStyle = sup ? "rgba(242,138,30,.18)" : "#24344A"; g.fillRect(a, b, w * esc, d * esc);
      g.strokeStyle = sup ? "#D9601A" : "#0E1828"; g.lineWidth = mm(sup ? .5 : .35); if (sup) g.setLineDash([mm(2), mm(1.4)]); g.strokeRect(a, b, w * esc, d * esc); g.setLineDash([]);
      g.fillStyle = sup ? "#D9601A" : "#fff"; g.font = F("700", 4.6); g.textAlign = "center"; g.fillText((sup ? "SUPERIOR · " : "") + (o.modelo === "20HC" ? "20' HC" : "40' HC"), a + w * esc / 2, b + d * esc / 2 + mm(1.6)); g.textAlign = "left";
    });
    // cotas
    g.strokeStyle = "#D9601A"; g.fillStyle = "#0E1828"; g.lineWidth = mm(.25); g.font = F("600", 4.4);
    const [ca] = P(-r.m.Lm / 2, 0), [cb] = P(r.m.Lm / 2, 0), [, cy] = P(0, B.zMin); const yy = cy - mm(5);
    g.beginPath(); g.moveTo(ca, yy); g.lineTo(cb, yy); g.stroke(); [ca, cb].forEach(x => { g.beginPath(); g.moveTo(x - mm(1.2), yy + mm(1.2)); g.lineTo(x + mm(1.2), yy - mm(1.2)); g.stroke(); });
    g.textAlign = "center"; g.fillText(n2(r.m.Lm, 2) + " m", (ca + cb) / 2, yy - mm(1.6)); g.textAlign = "left";
    // norte
    g.save(); g.translate(cxr + cwr - mm(12), ry + mm(18)); g.fillStyle = "#0E1828"; g.beginPath(); g.moveTo(0, -mm(6)); g.lineTo(mm(3), mm(4)); g.lineTo(0, mm(2)); g.lineTo(-mm(3), mm(4)); g.closePath(); g.fill(); g.font = F("700", 4.4); g.textAlign = "center"; g.fillText("N", 0, -mm(7.5)); g.restore(); g.textAlign = "left";
    // quadro de áreas e especificações
    const qy = ry + ph + mm(6); let ly = qy + mm(10);
    g.fillStyle = "#0D192A"; g.fillRect(cxr, qy, cwr, mm(12)); g.fillStyle = "#fff"; g.font = F("700", 5.6); g.fillText("QUADRO DE ÁREAS E ESPECIFICAÇÕES", cxr + mm(5), qy + mm(8.2));
    ly = qy + mm(22); g.font = F("500", 5, "Barlow, Arial, sans-serif"); g.fillStyle = "#0E1828";
    const lin = (a, b) => { g.fillStyle = "#56657a"; g.fillText(a, cxr + mm(5), ly); g.fillStyle = "#0E1828"; g.textAlign = "right"; g.fillText(b, cxr + cwr - mm(5), ly); g.textAlign = "left"; g.strokeStyle = "#e3e8ef"; g.lineWidth = mm(.25); g.beginPath(); g.moveTo(cxr + mm(5), ly + mm(2.6)); g.lineTo(cxr + cwr - mm(5), ly + mm(2.6)); g.stroke(); ly += mm(9.2); };
    lin("Módulos", `${o.qtd} × ${o.modelo === "20HC" ? "20' High Cube" : "40' High Cube"}`);
    lin("Área construída", n2(o.area, 1) + " m²"); lin("Área útil acabada", "≈ " + n2(o.util, 1) + " m²");
    lin("Pé-direito livre", "≈ 2,60 m"); if (o.deck) lin("Deck", "≈ " + n2((r.m.Lm - .2) * 3.2, 1) + " m²");
    lin("Fachada", o.corNome + (o.ripado ? " + ripado em madeira" : "")); lin("Vedação interna", "Drywall + lã mineral 50 mm");
    lin("Cobertura", o.cobertura ? "Independente termoacústica" : "Teto do container tratado");
    lin("Estimativa de execução", brl(o.est[0]) + " a " + brl(o.est[1]));
    ly += mm(6); g.fillStyle = "#0D192A"; g.fillRect(cxr, ly, cwr, mm(12)); g.fillStyle = "#fff"; g.font = F("700", 5.6); g.fillText("NO PROJETO EXCLUSIVO VOCÊ RECEBE", cxr + mm(5), ly + mm(8.2)); ly += mm(21);
    ["Plantas humanizadas, cortes e fachadas", "Maquete 3D interativa para passear pela casa", "Filme de apresentação e imagens fotorrealistas", "Projeto legal para a prefeitura e executivo", "Quantitativos e orçamento otimizado", "ART e responsabilidade técnica do engenheiro"].forEach(t => { g.fillStyle = "#F28A1E"; g.fillRect(cxr + mm(6), ly - mm(3), mm(2.6), mm(2.6)); g.fillStyle = "#0E1828"; g.font = F("500", 4.8, "Barlow, Arial, sans-serif"); g.fillText(t, cxr + mm(12), ly); ly += mm(8.4); });
    // notas
    const ny = ry + rh + mm(6), nw = X1 - mm(2) - mm(186) - rx;
    g.fillStyle = "#FFF4E8"; g.fillRect(rx, ny, nw, Y1 - mm(2) - ny); g.fillStyle = "#F28A1E"; g.fillRect(rx, ny, mm(1.8), Y1 - mm(2) - ny);
    g.fillStyle = "#0E1828"; g.font = F("800", 9); g.fillText("SEU PROJETO EXCLUSIVO COMEÇA AQUI", rx + mm(8), ny + mm(13));
    g.font = F("500", 4.6, "Barlow, Arial, sans-serif"); g.fillStyle = "#36445a";
    const notas = ["Prévia conceitual instantânea, montada a partir das opções que você escolheu. Imagem ilustrativa.",
      "No projeto exclusivo, o Eng. Bruce Flôres desenvolve tudo sobre o seu croqui e o seu terreno: plantas, cortes,",
      "fachadas, maquete 3D interativa, filme de apresentação, imagens fotorrealistas, engenharia completa e ART.",
      "Estimativa de referência de mercado; o valor fechado sai da análise do croqui. Normas: NBR 15575 · 8800 · 6122 · 16752."];
    notas.forEach((t, i) => g.fillText(t, rx + mm(8), ny + mm(24 + i * 7.4)));
    g.fillStyle = "#D9601A"; g.font = F("800", 7.6); g.fillText("www.brucecontainers.com.br  ·  " + C.email, rx + mm(8), ny + mm(62));
    // legenda (carimbo) 180 mm no canto inferior direito
    const lw = mm(180), lx = X1 - mm(2) - lw, lh = Y1 - mm(2) - ny, lyy = ny;
    g.lineWidth = mm(.5); g.strokeStyle = "#0E1828"; g.strokeRect(lx, lyy, lw, lh);
    g.fillStyle = "#0D192A"; g.fillRect(lx, lyy, lw, mm(14)); if (window.BC_EMB_IMG) g.drawImage(window.BC_EMB_IMG, lx + mm(3), lyy + mm(1.6), mm(15), mm(11));
    g.fillStyle = "#fff"; g.font = F("800", 7.2); g.fillText("BRUCE", lx + mm(21), lyy + mm(8.6)); g.fillStyle = "#F28A1E"; g.font = F("600", 3.6); g.fillText("C O N T A I N E R S", lx + mm(21.3), lyy + mm(12.4));
    g.fillStyle = "#C9D3DF"; g.font = F("600", 3.4); g.textAlign = "right"; g.fillText("ENGENHARIA ESTRUTURAL E ARQUITETURA MODULAR EM AÇO CORTEN", lx + lw - mm(3), lyy + mm(8.6)); g.textAlign = "left";
    if (window.BC_SIG_AZUL) g.drawImage(window.BC_SIG_AZUL, lx + mm(4), lyy + mm(16), mm(58), mm(33));
    g.fillStyle = "#0E1828"; g.font = F("700", 4.6); g.fillText("Eng. Bruce Flôres", lx + mm(6), lyy + mm(55)); g.font = F("500", 3.4, "Barlow, Arial, sans-serif"); g.fillText("Engenheiro Civil", lx + mm(6), lyy + mm(60)); g.fillText(C.crea, lx + mm(6), lyy + mm(65));
    const campo = (t, v, x, y) => { g.fillStyle = "#56657a"; g.font = F("700", 2.8); g.fillText(t, x, y); g.fillStyle = "#0E1828"; g.font = F("600", 4.2, "Barlow, Arial, sans-serif"); g.fillText(v, x, y + mm(5)); };
    const hoje = new Date().toLocaleDateString("pt-BR");
    campo("CONTEÚDO", "Prévia conceitual 3D", lx + mm(70), lyy + mm(21)); campo("CLIENTE", (o.nome || "—").slice(0, 26), lx + mm(70), lyy + mm(33));
    campo("ESCALA", "Sem escala", lx + mm(70), lyy + mm(45)); campo("DATA", hoje, lx + mm(110), lyy + mm(45));
    campo("FOLHA", "PV-01 · A1", lx + mm(140), lyy + mm(45)); campo("REVISÃO", "R00", lx + mm(140), lyy + mm(21));
    g.lineWidth = mm(.25); g.beginPath(); g.moveTo(lx + mm(66), lyy + mm(14)); g.lineTo(lx + mm(66), lyy + lh); g.stroke();
    return c;
  }

  /* ---------- formulário ---------- */
  const NOMES = { "1": "1 módulo", "2": "2 módulos lado a lado", "3": "3 módulos lado a lado", "L": "Planta em L", "sobrado": "Sobrado empilhado", "balanco": "Sobrado em balanço" };
  const NCOR = { grafite: "Grafite", preto: "Preto fosco", branco: "Branco", musgo: "Verde-musgo", corten: "Corten" };
  function carregarImg(src) { return new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }
  let ultimo = null;
  form.addEventListener("submit", async e => {
    e.preventDefault();
    const st = $("#previa-status"), bt = form.querySelector("button[type=submit]");
    const v = n => form.elements[n];
    const arranjo = v("arranjo").value, modelo = v("pmodelo").value;
    const qtd = { "1": 1, "2": 2, "3": 3, "L": 2, "sobrado": 2, "balanco": 2 }[arranjo];
    const f = window.BC_DADOS.fichas.find(x => x.id === modelo);
    const area = qtd * f.areaExt, util = qtd * f.util.area, P = C.precos.execucaoM2.conforto;
    const o = { arranjo, modelo, qtd, area, util, cor: v("pcor").value, corNome: NCOR[v("pcor").value], ripado: v("pripado").checked, deck: v("pdeck").checked, pergolado: v("ppergolado").checked && v("pdeck").checked, piscina: v("ppiscina").checked, cobertura: v("pcobertura").checked, noite: v("pnoite").checked, nome: v("pnome").value.trim().slice(0, 40), cidade: v("pcidade").value.trim().slice(0, 40), titulo: NOMES[arranjo] };
    o.est = [area * C.precos.execucaoM2.essencial[0], area * C.precos.execucaoM2.premium[1]];
    bt.disabled = true; st.textContent = "Montando a sua prévia em alta resolução…";
    await new Promise(r => setTimeout(r, 60));
    try {
      if (!window.BC_EMB_IMG) window.BC_EMB_IMG = await carregarImg("img/emblema.svg");
      if (!window.BC_SIG_IMG) window.BC_SIG_IMG = await carregarImg(window.BC_SIG || "img/assinatura-branca.png");
      if (!window.BC_SIG_AZUL) window.BC_SIG_AZUL = await carregarImg("img/assinatura.png");
      if (document.fonts && document.fonts.ready) await document.fonts.ready;
      const r = renderizar(o, 2560, 2000);
      const folha = folhaA1(o, r);
      const blob = await new Promise(res => folha.toBlob(res, "image/jpeg", .9));
      ultimo = { blob, nome: `Previa-A1-Bruce-Containers-${(o.nome || "projeto").replace(/[^A-Za-zÀ-ú0-9]+/g, "-")}.jpg`, o };
      const url = URL.createObjectURL(blob);
      $("#previa-img").src = url; $("#previa-resultado").hidden = false;
      $("#previa-baixar").href = url; $("#previa-baixar").download = ultimo.nome;
      st.textContent = "Pronto! Esta é a prévia do seu projeto em folha A1.";
      window.BC_avisar && window.BC_avisar("Previa A1 gerada - Bruce Containers", `${o.nome || "Visitante"} ${o.cidade ? "· " + o.cidade : ""}\n${o.titulo} · ${o.qtd} x ${o.modelo} · ${n2(o.area, 1)} m2`);
      $("#previa-resultado").scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (err) { st.textContent = "Não foi possível gerar a prévia neste aparelho. Tente em outro navegador ou envie o seu croqui."; }
    bt.disabled = false;
  });
  $("#previa-whats").addEventListener("click", async () => {
    if (!ultimo) return;
    const arq = new File([ultimo.blob], ultimo.nome, { type: "image/jpeg" });
    const texto = `Prévia do meu projeto em container · Bruce Containers (${ultimo.o.titulo}). www.brucecontainers.com.br`;
    if (navigator.canShare && navigator.canShare({ files: [arq] })) { try { await navigator.share({ files: [arq], title: "Prévia A1 · Bruce Containers", text: texto }); return; } catch (e) { if (e && e.name === "AbortError") return; } }
    const a = document.createElement("a"); a.href = URL.createObjectURL(ultimo.blob); a.download = ultimo.nome; document.body.appendChild(a); a.click(); a.remove();
    $("#previa-status").textContent = "A folha foi baixada no seu aparelho. Abra o WhatsApp e anexe o arquivo baixado para guardar ou compartilhar.";
  });
  $("#previa-fechar").addEventListener("click", e => { e.preventDefault(); window.BC_chat && window.BC_chat.perguntar("Quero fechar"); });
})();
