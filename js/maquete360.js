/* Bruce Containers · projeto em 3D com giro 360° na abertura */
(function () {
  const cv = document.getElementById("maquete");
  if (!cv || !window.THREE) return;
  const T = THREE;
  let ren;
  try { ren = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: false, powerPreference: "high-performance" }); }
  catch (e) { cv.parentElement.style.background = "url(img/projeto-01-casa-40hc.jpg) center/cover"; return; }
  ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  ren.outputEncoding = T.sRGBEncoding; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05;
  ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap;
  const cena = new T.Scene();
  const ceu = (() => { const c = document.createElement("canvas"); c.width = 2; c.height = 256; const g = c.getContext("2d"); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#5f86b5"); gr.addColorStop(.55, "#c9d6e4"); gr.addColorStop(.75, "#f3d2a8"); gr.addColorStop(1, "#e7b68a"); g.fillStyle = gr; g.fillRect(0, 0, 2, 256); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; })();
  cena.background = ceu; cena.fog = new T.Fog(0xd8c9b6, 40, 95);
  const cam = new T.PerspectiveCamera(36, 1, 0.1, 400);

  cena.add(new T.HemisphereLight(0xdfe9f5, 0x3a4a2a, 0.75));
  const sol = new T.DirectionalLight(0xffe2bd, 1.55); sol.position.set(-16, 14, 12); sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -16, right: 16, top: 16, bottom: -16, near: 1, far: 60 }); sol.shadow.bias = -0.0004;
  cena.add(sol);

  function texOndulada(cor, pitch) {
    const c = document.createElement("canvas"); c.width = 256; c.height = 8; const g = c.getContext("2d");
    for (let x = 0; x < 256; x++) { const v = Math.sin(x / 256 * Math.PI * 2 * pitch); const k = 0.82 + v * 0.18; g.fillStyle = `rgb(${cor[0] * k | 0},${cor[1] * k | 0},${cor[2] * k | 0})`; g.fillRect(x, 0, 1, 8); }
    const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.encoding = T.sRGBEncoding; t.anisotropy = 8; return t;
  }
  const M = {
    casco: new T.MeshStandardMaterial({ map: texOndulada([36, 52, 74], 8), metalness: .55, roughness: .45 }),
    moldura: new T.MeshStandardMaterial({ color: 0x1a2433, metalness: .6, roughness: .4 }),
    vidro: new T.MeshStandardMaterial({ color: 0x0b0f14, metalness: .9, roughness: .06, emissive: 0xffa24a, emissiveIntensity: .32 }),
    alu: new T.MeshStandardMaterial({ color: 0x15181c, metalness: .7, roughness: .3 }),
    madeira: new T.MeshStandardMaterial({ color: 0x9a5a2c, roughness: .6 }),
    deck: new T.MeshStandardMaterial({ color: 0x7a4422, roughness: .7 }),
    conc: new T.MeshStandardMaterial({ color: 0xb9b4ac, roughness: .9 }),
    grama: new T.MeshStandardMaterial({ color: 0x4f6e2c, roughness: 1 }),
    folha: new T.MeshStandardMaterial({ color: 0x2f5a25, roughness: .9, flatShading: true }),
    tronco: new T.MeshStandardMaterial({ color: 0x4a3426, roughness: 1 }),
    laranja: new T.MeshStandardMaterial({ color: 0xF28A1E, roughness: .4, metalness: .2 })
  };
  const G = new T.Group(); cena.add(G);
  function cx(w, h, d, x, y, z, m, sombra = true) { const o = new T.Mesh(new T.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = sombra; o.receiveShadow = true; G.add(o); return o; }

  const Z = 0.35, L = 12.19, W = 2.44, H = 2.9;
  // casco 40' HC (eixo longo em X, fachada principal voltada para +Z)
  const corpo = cx(L - .3, H - .3, W - .06, 0, Z + H / 2, 0, M.casco); M.casco.map.repeat.set(1, 1);
  [[-1, -1], [-1, 1], [1, -1], [1, 1]].forEach(([sx, sz]) => cx(.16, H, .16, sx * (L / 2 - .08), Z + H / 2, sz * (W / 2 - .08), M.moldura));
  [Z + .08, Z + H - .07].forEach(y => { cx(L, .16, .14, 0, y, W / 2 - .07, M.moldura); cx(L, .16, .14, 0, y, -W / 2 + .07, M.moldura); cx(.14, .16, W, L / 2 - .07, y, 0, M.moldura); cx(.14, .16, W, -L / 2 + .07, y, 0, M.moldura); });
  // vidros da fachada
  function janela(x, w, y0, h, z) { cx(w + .12, h + .12, .08, x, Z + y0 + h / 2, z, M.alu); cx(w, h, .09, x, Z + y0 + h / 2, z + Math.sign(z) * .004, M.vidro); const n = Math.max(1, Math.round(w / 1.2)); for (let i = 1; i < n; i++) cx(.05, h, .1, x - w / 2 + i * w / n, Z + y0 + h / 2, z + Math.sign(z) * .006, M.alu); }
  janela(-4.2, 3.2, .25, 2.25, W / 2 + .005); janela(.2, 3.2, .25, 2.25, W / 2 + .005); janela(-1, 1.6, 1.4, .8, -W / 2 - .005);
  // ripado
  for (let i = 0; i < 37; i++) cx(.05, 2.5, .05, 2.3 + i * .09, Z + 1.45, W / 2 + .06, M.madeira);
  // porta na cabeceira
  cx(.09, 2.2, 1.0, L / 2 + .03, Z + 1.2, 0, M.alu);
  // deck e base
  cx(10.5, Z - .05, 3.3, -.6, (Z - .05) / 2, 2.95, M.conc);
  for (let i = 0; i < 22; i++) cx(10.6, .04, .14, -.6, Z - .02, 1.3 + i * .15, M.deck);
  // pergolado
  [-5.6, -.6, 4.4].forEach(x => cx(.12, 2.6, .12, x, Z + 1.3, 4.45, M.moldura));
  cx(10.6, .2, .15, -.6, Z + 2.68, 4.45, M.moldura);
  for (let i = 0; i < 22; i++) cx(.06, .18, 3.3, -5.8 + i * .5, Z + 2.88, 2.9, M.madeira);
  // terreno, calçada e passeio
  const chao = new T.Mesh(new T.CircleGeometry(60, 64), M.grama); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; G.add(chao);
  cx(1.4, .06, 7, 7.6, .03, 3, M.conc, false);
  for (let i = 0; i < 6; i++) cx(.9, .05, .5, -8.4 + i * 1.1, .025, 8.6 - i * .9, M.conc, false);
  // árvores no terreno (fora de construções)
  function arvore(x, z, h, r, sem) {
    let s = sem; const rnd = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    const t = new T.Mesh(new T.CylinderGeometry(.1, .16, h * .6, 8), M.tronco); t.position.set(x, h * .3, z); t.castShadow = true; G.add(t);
    for (let k = 0; k < 9; k++) { const rr = r * (.45 + rnd() * .35); const f = new T.Mesh(new T.IcosahedronGeometry(rr, 1), M.folha); f.position.set(x + (rnd() - .5) * r * 1.2, h * .62 + rnd() * h * .35, z + (rnd() - .5) * r * 1.2); f.castShadow = true; G.add(f); }
  }
  [[0.3, 5.4, 3], [1.2, 5, 7], [2.1, 4.6, 11], [2.9, 5.4, 5], [3.7, 5.8, 13], [4.6, 5.2, 17], [5.5, 4.9, 19]].forEach(([a, h, sd]) => arvore(Math.cos(a) * 31, Math.sin(a) * 31, h * 1.3, 2.4, sd));
  [[-6.4, 5.4], [-6, 5.6], [5.8, 1.1], [6.3, 1.0], [7.1, 1.3]].forEach(([x, z]) => { const b = new T.Mesh(new T.IcosahedronGeometry(.45, 1), M.folha); b.position.set(x, .3, z); b.scale.y = .7; b.castShadow = true; G.add(b); });
  // totem Bruce Containers com assinatura
  (function totem() {
    const c = document.createElement("canvas"); c.width = 512; c.height = 1024; const g = c.getContext("2d");
    g.fillStyle = "#0D192A"; g.fillRect(0, 0, 512, 1024);
    g.fillStyle = "#fff"; g.font = "800 150px 'Barlow Condensed', Arial Narrow, Arial"; g.textAlign = "center"; g.fillText("BRUCE", 256, 250);
    g.fillStyle = "#F28A1E"; g.font = "600 58px 'Barlow Condensed', Arial Narrow, Arial"; g.fillText("C O N T A I N E R S", 256, 330);
    g.fillRect(0, 380, 512, 14);
    g.fillStyle = "#E9EEF3"; g.font = "600 42px 'Barlow Condensed', Arial"; g.fillText("Eng. Bruce Flôres", 256, 900);
    const tex = new T.CanvasTexture(c); tex.encoding = T.sRGBEncoding;
    const im = new Image(); im.onload = () => { g.drawImage(im, 40, 470, 432, 244); tex.needsUpdate = true; }; im.src = "img/assinatura-branca.png";
    const mats = [M.moldura, M.moldura, M.moldura, M.moldura, new T.MeshStandardMaterial({ map: tex, roughness: .5 }), M.moldura];
    const o = new T.Mesh(new T.BoxGeometry(1.1, 2.2, .22), mats); o.position.set(8.8, 1.1, 6.4); o.rotation.y = -0.45; o.castShadow = true; G.add(o);
  })();

  // câmera em órbita 360°
  let ang = -0.6, alvoAng = ang, arrastando = false, ux = 0, auto = true, tAuto;
  const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function tamanho() { const r = cv.getBoundingClientRect(); ren.setSize(r.width, r.height, false); cam.aspect = r.width / r.height; cam.updateProjectionMatrix(); }
  addEventListener("resize", tamanho); tamanho();
  cv.addEventListener("pointerdown", e => { arrastando = true; ux = e.clientX; auto = false; clearTimeout(tAuto); cv.setPointerCapture(e.pointerId); });
  cv.addEventListener("pointermove", e => { if (!arrastando) return; alvoAng -= (e.clientX - ux) * 0.008; ux = e.clientX; });
  const solta = () => { arrastando = false; tAuto = setTimeout(() => auto = true, 3500); };
  cv.addEventListener("pointerup", solta); cv.addEventListener("pointercancel", solta);
  let visivel = true;
  new IntersectionObserver(es => { visivel = es[0].isIntersecting; }, { threshold: 0.05 }).observe(cv);
  let ult = performance.now();
  function quadro(t) {
    requestAnimationFrame(quadro);
    const dt = Math.min(0.05, (t - ult) / 1000); ult = t;
    if (!visivel || document.hidden) return;
    if (auto && !reduzir) alvoAng += dt * 0.16;
    ang += (alvoAng - ang) * 0.08;
    const R = cam.aspect < 1 ? 26 : 21;
    cam.position.set(Math.sin(ang) * R + 0.5, 6.2 + Math.sin(ang * .5) * .8, Math.cos(ang) * R + 1.5);
    cam.lookAt(0, 1.6, 1.4);
    ren.render(cena, cam);
  }
  requestAnimationFrame(quadro);
})();
