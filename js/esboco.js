/* Bruce Containers · Esboço do meu projeto (planta, maquete 3D editável e cortes) */
(function () {
  "use strict";
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const n2 = (v, d = 2) => Number(v).toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const W = 2.438, Z0 = 0.30, PA = 0.19, EP = 0.104;

  /* ================= BIBLIOTECA ================= */
  const TIPOS = {
    "10DC": { n: "10' Dry", L: 2.991, H: 2.591, iL: 2.802, iH: 2.385, tara: 1300, hc: 0 },
    "20DC": { n: "20' Dry", L: 6.058, H: 2.591, iL: 5.898, iH: 2.393, tara: 2230, hc: 0 },
    "20HC": { n: "20' High Cube", L: 6.058, H: 2.896, iL: 5.898, iH: 2.698, tara: 2400, hc: 1 },
    "40DC": { n: "40' Dry", L: 12.192, H: 2.591, iL: 12.032, iH: 2.393, tara: 3750, hc: 0 },
    "40HC": { n: "40' High Cube", L: 12.192, H: 2.896, iL: 12.032, iH: 2.698, tara: 3900, hc: 1 }
  };
  const AB = {
    porta90: { n: "Porta de abrir 0,90 × 2,10", w: .9, h: 2.1, p: 0, porta: 1 },
    porta80: { n: "Porta de abrir 0,80 × 2,10", w: .8, h: 2.1, p: 0, porta: 1 },
    correr200: { n: "Porta de correr de vidro 2,00 × 2,20", w: 2, h: 2.2, p: 0, porta: 1, vidro: 1, correr: 1 },
    pano300: { n: "Pano de vidro 3,00 × 2,30 (correr + fixo)", w: 3, h: 2.3, p: 0, porta: 1, vidro: 1, correr: 1 },
    jan120: { n: "Janela de correr 1,20 × 1,00", w: 1.2, h: 1, p: 1.1, vidro: 1 },
    jan150: { n: "Janela de correr 1,50 × 1,20", w: 1.5, h: 1.2, p: .9, vidro: 1 },
    jan200: { n: "Janela panorâmica 2,00 × 1,20", w: 2, h: 1.2, p: .9, vidro: 1 },
    maxim60: { n: "Maxim-ar 0,60 × 0,60 (banheiro)", w: .6, h: .6, p: 1.6, vidro: 1 },
    portaorig: { n: "Portas originais do container", w: 2.2, h: 2.3, p: 0, orig: 1 }
  };
  const IT = {
    cama_casal: { n: "Cama de casal", a: 1.9, d: 1.4, h: .55 }, cama_solt: { n: "Cama de solteiro", a: 1.9, d: .9, h: .55 },
    roupeiro: { n: "Guarda-roupa", a: 1.2, d: .58, h: 2.1 }, criado: { n: "Criado-mudo", a: .45, d: .4, h: .55 },
    sofa: { n: "Sofá", a: 2, d: .85, h: .8 }, poltrona: { n: "Poltrona", a: .8, d: .8, h: .8 }, rack: { n: "Rack com TV", a: 1.6, d: .4, h: .55 },
    mesa: { n: "Mesa de jantar", a: 1.5, d: .8, h: .75 }, bancada: { n: "Bancada com pia e cooktop", a: 2.2, d: .6, h: .9, hid: { af: 1, aq: 1, esg: 1 } },
    geladeira: { n: "Geladeira", a: .72, d: .72, h: 1.8, tue: 1 }, vaso: { n: "Vaso sanitário", a: .42, d: .68, h: .4, hid: { af: 1, esg: 1 } },
    lavatorio: { n: "Lavatório", a: .55, d: .45, h: .85, hid: { af: 1, aq: 1, esg: 1 } }, box: { n: "Box com chuveiro", a: .95, d: .9, h: 2, hid: { af: 1, aq: 1, esg: 1 }, tue: 1 },
    tanque: { n: "Tanque", a: .6, d: .55, h: .9, hid: { af: 1, esg: 1 } }, maquina: { n: "Máquina de lavar", a: .62, d: .62, h: .9, hid: { af: 1, esg: 1 }, tue: 1 },
    escrivaninha: { n: "Mesa de trabalho", a: 1.2, d: .6, h: .75 }, estante: { n: "Estante", a: .9, d: .35, h: 1.8 },
    balcao: { n: "Balcão de atendimento", a: 1.6, d: .6, h: 1 }, prateleira: { n: "Prateleira", a: 1.2, d: .4, h: 1.9 }, planta: { n: "Vaso com planta", a: .45, d: .45, h: 1.1 }
  };
  const AMB = {
    livre: { n: "Livre", it: [] },
    sala: { n: "Sala de estar", it: ["sofa", "rack", "poltrona", "planta"] },
    sala_coz: { n: "Sala e cozinha integradas", it: ["bancada", "geladeira", "sofa", "rack"] },
    cozinha: { n: "Cozinha", it: ["bancada", "geladeira", "mesa"] },
    q_casal: { n: "Quarto de casal", it: ["cama_casal", "roupeiro", "criado"] },
    q_solt: { n: "Quarto de solteiro", it: ["cama_solt", "roupeiro", "criado"] },
    banheiro: { n: "Banheiro", it: ["box", "vaso", "lavatorio"] },
    lavabo: { n: "Lavabo", it: ["vaso", "lavatorio"] },
    lavanderia: { n: "Lavanderia", it: ["tanque", "maquina"] },
    escritorio: { n: "Escritório / home office", it: ["escrivaninha", "estante", "poltrona"] },
    loja: { n: "Loja / atendimento", it: ["balcao", "prateleira", "prateleira"] },
    deposito: { n: "Depósito", it: ["prateleira"] },
    varanda: { n: "Varanda / estar externo", it: ["poltrona", "planta"] }
  };
  const PISOS = { spc_claro: "Vinílico SPC carvalho claro", spc_escuro: "Vinílico SPC nogueira", porc_cinza: "Porcelanato cinza 60 × 60", porc_branco: "Porcelanato branco 60 × 60", cimento: "Cimento queimado", ceramica: "Cerâmica antiderrapante" };
  const PAREDES = { branco: "Drywall pintado branco", gelo: "Drywall pintado cinza-gelo", salvia: "Drywall pintado verde-sálvia", ripado: "Ripado de madeira", revest: "Revestimento cerâmico" };
  const VED = { dw_lv: "Drywall ST + lã de vidro 50 mm (padrão)", dw_lr: "Drywall ST + lã de rocha 50 mm", pu_dw: "PU projetado 30 mm + drywall", osb: "Painel OSB + lã de vidro 50 mm", nenhum: "Sem revestimento interno (depósito)" };
  const FORROS = { dw: "Forro drywall + lã de vidro", pvc: "Forro PVC branco", madeira: "Forro de madeira", nenhum: "Sem forro" };
  const DIV = { dw: "Drywall ST 73/48 + lã", ru: "Drywall RU (área molhada)", ac: "Drywall acústico duplo" };
  const PDIV = { abrir80: "Porta de abrir 0,80", abrir70: "Porta de abrir 0,70", correr80: "Porta de correr 0,80", vao: "Vão livre 0,90", nenhuma: "Sem porta" };
  const CORES = { grafite: ["Grafite", "#2c3c52"], noite: ["Azul-noite", "#14233a"], preto: ["Preto fosco", "#1c1f24"], branco: ["Branco", "#dfe3e7"], areia: ["Areia", "#c9b79a"], musgo: ["Verde-musgo", "#4a5d43"], corten: ["Corten", "#8a4a26"] };
  const UFS = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ");

  /* ================= ESTADO ================= */
  let S = null, uid = 1;
  const novo = () => ({ v: 1, cliente: {}, mods: [], abs: [], parts: [], comps: {}, integ: {}, cfg: { cor: "grafite", ripado: true, cobertura: true, deck: 3, pergolado: false, ved: "dw_lv", forro: "dw", escada: "E" }, obs: "", ficha: {} });
  const hist = [], fut = [];
  function marcar() { hist.push(JSON.stringify(S)); if (hist.length > 60) hist.shift(); fut.length = 0; }
  function desfazer() { if (!hist.length) return; fut.push(JSON.stringify(S)); S = JSON.parse(hist.pop()); tudo(); }
  function refazer() { if (!fut.length) return; hist.push(JSON.stringify(S)); S = JSON.parse(fut.pop()); tudo(); }
  const gid = p => p + (uid++) + Math.random().toString(36).slice(2, 5);
  function salvar() { try { localStorage.setItem("bc_esboco", JSON.stringify(S)); } catch (e) { } }

  /* ================= GEOMETRIA ================= */
  const T = m => TIPOS[m.tipo];
  const eL = m => (T(m).L - (T(m).iL - .122)) / 2;
  const pd = m => +(T(m).iH - .03 - (S.cfg.forro === "nenhum" ? 0 : .061)).toFixed(2);
  const pe = m => m.rot ? [W, T(m).L] : [T(m).L, W];
  function plano(m, u, v) { return m.rot ? [m.x + W - v, m.y + u] : [m.x + u, m.y + v]; }
  function local(m, x, y) { return m.rot ? [y - m.y, m.x + W - x] : [x - m.x, y - m.y]; }
  const base = m => Z0 + (m.nv ? (sob(m) || 0) : 0);
  function sob(m) { let h = 0; S.mods.forEach(o => { if (!o.nv && cobre(o, m)) h = Math.max(h, T(o).H); }); return h || 2.896; }
  function caixa(m) { const [w, d] = pe(m); return { x0: m.x, y0: m.y, x1: m.x + w, y1: m.y + d }; }
  function cobre(a, b) { const A = caixa(a), B = caixa(b); return A.x0 < B.x1 - .01 && B.x0 < A.x1 - .01 && A.y0 < B.y1 - .01 && B.y0 < A.y1 - .01; }
  const comprFace = (m, f) => (f === "T" || f === "F") ? T(m).L : W;
  function faceSeg(m, f) { const L = T(m).L; const p = { T: [[0, 0], [L, 0]], F: [[0, W], [L, W]], E: [[0, 0], [0, W]], D: [[L, 0], [L, W]] }[f]; return [plano(m, ...p[0]), plano(m, ...p[1])]; }
  function contatos(m) {
    const r = [];
    S.mods.forEach(o => {
      if (o === m || o.nv !== m.nv) return;
      ["T", "F", "E", "D"].forEach(f => ["T", "F", "E", "D"].forEach(g => {
        const [a1, a2] = faceSeg(m, f), [b1, b2] = faceSeg(o, g);
        const hor = Math.abs(a1[1] - a2[1]) < .001, horB = Math.abs(b1[1] - b2[1]) < .001; if (hor !== horB) return;
        if (hor ? Math.abs(a1[1] - b1[1]) > .03 : Math.abs(a1[0] - b1[0]) > .03) return;
        const k = hor ? 0 : 1, lo = Math.max(Math.min(a1[k], a2[k]), Math.min(b1[k], b2[k])), hi = Math.min(Math.max(a1[k], a2[k]), Math.max(b1[k], b2[k]));
        if (hi - lo < .5) return;
        const c = [a1, a2].map(p => p[k]), sgn = c[1] >= c[0] ? 1 : -1, s0 = (lo - c[0]) * sgn, s1 = (hi - c[0]) * sgn;
        r.push({ f, o, g, s0: Math.min(s0, s1), s1: Math.max(s0, s1), integ: !!S.integ[[m.id, o.id].sort().join("|")] });
      }));
    });
    return r;
  }
  function comps(m) {
    const ps = S.parts.filter(p => p.mod === m.id).sort((a, b) => a.u - b.u), e = eL(m), L = T(m).L;
    const lim = [e, ...ps.map(p => p.u), L - e], out = [];
    for (let i = 0; i < lim.length - 1; i++) {
      const u0 = lim[i], u1 = lim[i + 1], um = (u0 + u1) / 2;
      const lst = S.comps[m.id] || []; let st = lst.find(c => c.um > u0 && c.um < u1);
      if (!st) st = { um, a: "livre", piso: "spc_claro", par: "branco", it: null };
      out.push({ m, i, u0, u1, pe: i > 0 ? ps[i - 1] : null, pd: i < ps.length ? ps[i] : null, st });
    }
    return out;
  }
  function setComp(c, ch) {
    marcar(); const lst = (S.comps[c.m.id] = (S.comps[c.m.id] || []).filter(x => !(x.um > c.u0 && x.um < c.u1)));
    const st = Object.assign({}, c.st, ch, { um: (c.u0 + c.u1) / 2 });
    if (ch.a) { st.it = null; st.piso = ["banheiro", "lavabo", "lavanderia"].includes(ch.a) ? "ceramica" : ch.a === "cozinha" ? "porc_cinza" : st.piso === "ceramica" ? "spc_claro" : st.piso; st.par = ["banheiro", "lavabo"].includes(ch.a) ? "revest" : st.par === "revest" ? "branco" : st.par; }
    lst.push(st); tudo();
  }
  const itensDe = c => c.st.it || AMB[c.st.a].it;

  /* ---------- arranjo automático dos móveis ---------- */
  function layout(c) {
    const m = c.m, Wi = W - 2 * EP, ua = c.u0 + (c.pe ? .05 : 0), ub = c.u1 - (c.pd ? .05 : 0), bloq = [], pos = [], fora = [];
    const lado = c.st.a === "banheiro" || c.st.a === "lavabo" ? .6 : .7;
    S.abs.filter(a => a.mod === m.id && (a.face === "T" || a.face === "F") && AB[a.t].porta).forEach(a => { const w = AB[a.t].w; if (a.pos + w / 2 > ua && a.pos - w / 2 < ub) bloq.push({ u0: a.pos - w / 2 - .1, u1: a.pos + w / 2 + .1, v0: a.face === "T" ? 0 : Wi - .95, v1: a.face === "T" ? .95 : Wi }); });
    [[c.pe, ua, 1], [c.pd, ub, -1]].forEach(([p, ue, s]) => { if (p && p.porta !== "nenhuma") { const v = clamp(p.pv - EP, .45, Wi - .45); bloq.push({ u0: s > 0 ? ue : ue - .95, u1: s > 0 ? ue + .95 : ue, v0: v - .5, v1: v + .5 }); } });
    S.abs.filter(a => a.mod === m.id && (a.face === "E" || a.face === "D") && AB[a.t].porta).forEach(a => { const ue = a.face === "E" ? ua : ub; if (Math.abs(ue - (a.face === "E" ? eL(m) : T(m).L - eL(m))) < .02) { const v = a.pos - EP; bloq.push({ u0: a.face === "E" ? ue : ue - .95, u1: a.face === "E" ? ue + .95 : ue, v0: v - AB[a.t].w / 2, v1: v + AB[a.t].w / 2 }); } });
    const sobre = (r, q) => r.u0 < q.u1 - .001 && q.u0 < r.u1 - .001 && r.v0 < q.v1 - .001 && q.v0 < r.v1 - .001;
    const prefF = { rack: 1, mesa: 1, geladeira: 1, roupeiro: 1, maquina: 0, estante: 1, prateleira: 0, lavatorio: 1 };
    itensDe(c).forEach(id => {
      const I = IT[id]; let a = I.a, d = I.d || Wi;
      if (id === "bancada") a = clamp(ub - ua - 1.0, 1.2, 2.6);
      const ordem = prefF[id] ? ["F", "T"] : ["T", "F"]; let ok = null;
      for (const ld of ordem) {
        const cands = [];
        for (const dir of [1, -1]) for (let k = 0; ; k++) {
          const u0 = dir > 0 ? ua + k * .05 : ub - a - k * .05; if (u0 < ua - .001 || u0 + a > ub + .001) break;
          const r = { u0, u1: u0 + a, v0: ld === "T" ? 0 : Wi - d, v1: ld === "T" ? d : Wi };
          if (bloq.some(q => sobre(r, q)) || pos.some(q => sobre(r, q))) continue;
          const opp = pos.filter(q => q.ld !== ld && q.u0 < r.u1 && r.u0 < q.u1); if (opp.some(q => Wi - d - (q.v1 - q.v0) < lado) && d < Wi) continue;
          if (d >= Wi && pos.some(q => q.u0 < r.u1 && r.u0 < q.u1)) continue;
          cands.push({ r, dist: Math.min(u0 - ua, ub - u0 - a) }); break;
        }
        if (cands.length) { cands.sort((x, y) => x.dist - y.dist); ok = Object.assign(cands[0].r, { id, ld, a, d }); break; }
      }
      if (ok) pos.push(ok); else fora.push(id);
    });
    return { pos, fora, Wi };
  }

  /* ---------- limites técnicos ---------- */
  function validar() {
    const er = [], av = [];
    if (!S.mods.length) er.push("Adicione pelo menos um container.");
    S.mods.forEach((m, i) => S.mods.forEach((o, j) => { if (j > i && m.nv === o.nv && cobre(m, o)) er.push(`Containers ${m.nome} e ${o.nome} estão sobrepostos.`); }));
    S.mods.filter(m => m.nv).forEach(m => {
      const B = caixa(m), ax = m.rot ? 1 : 0, lo = ax ? B.y0 : B.x0, hi = ax ? B.y1 : B.x1; let ap = [];
      S.mods.filter(o => !o.nv).forEach(o => { const C = caixa(o); const tl = ax ? (C.x0 <= B.x0 + .05 && C.x1 >= B.x1 - .05) : (C.y0 <= B.y0 + .05 && C.y1 >= B.y1 - .05); if (tl) ap.push([Math.max(lo, ax ? C.y0 : C.x0), Math.min(hi, ax ? C.y1 : C.x1)]); });
      ap = ap.filter(s => s[1] > s[0]); const tot = ap.reduce((s, x) => s + x[1] - x[0], 0), L = hi - lo;
      if (!ap.length) er.push(`${m.nome} (superior) precisa apoiar inteiro, na largura, sobre um container do térreo.`);
      else { const bal = Math.max(Math.min(...ap.map(s => s[0])) - lo, hi - Math.max(...ap.map(s => s[1]))); if (tot < L * .55) er.push(`${m.nome}: apoio de só ${n2(tot / L * 100, 0)}% do comprimento (mínimo 55%).`); else if (bal > 3.2) er.push(`${m.nome}: balanço de ${n2(bal)} m (máximo 3,20 m).`); else if (bal > .3) av.push(`${m.nome}: balanço de ${n2(bal)} m, exige reforço das longarinas (calculado no projeto).`); }
    });
    S.mods.forEach(m => {
      const cts = contatos(m);
      ["T", "F", "E", "D"].forEach(f => {
        const ls = S.abs.filter(a => a.mod === m.id && a.face === f).sort((a, b) => a.pos - b.pos), Lf = comprFace(m, f);
        let soma = 0; ls.forEach((a, k) => {
          const w = AB[a.t].w; soma += w;
          if (a.pos - w / 2 < .3 || a.pos + w / 2 > Lf - .3) er.push(`${AB[a.t].n} muito perto do canto em ${m.nome}.`);
          if (k && ls[k - 1].pos + AB[ls[k - 1].t].w / 2 + .2 > a.pos - w / 2) er.push(`Aberturas encostadas em ${m.nome} (mínimo 0,20 m entre elas).`);
          if (cts.some(c => c.f === f && a.pos + w / 2 > c.s0 && a.pos - w / 2 < c.s1)) er.push(`${AB[a.t].n} em parede encostada em outro container (${m.nome}).`);
        });
        if ((f === "T" || f === "F") && soma > Lf * .65) er.push(`${m.nome}: aberturas somam ${n2(soma / Lf * 100, 0)}% da parede (máximo 65% sem viga de reforço).`);
      });
      comps(m).forEach(c => {
        const L = c.u1 - c.u0, a = c.st.a;
        if (!T(m).hc && ["sala", "sala_coz", "q_casal", "q_solt", "cozinha", "escritorio"].includes(a)) av.push(`${AMB[a].n} em ${m.nome}: container Dry tem pé-direito ≈ ${n2(pd(m))} m; muitos códigos de obras pedem 2,50 m. Prefira High Cube.`);
        if (a === "banheiro" && L < 1.6) av.push(`Banheiro de ${n2(L)} m em ${m.nome}: recomendado 1,60 m ou mais.`);
        if ((a === "q_casal" && L < 2.8) || (a === "q_solt" && L < 2.2)) av.push(`${AMB[a].n} curto (${n2(L)} m) em ${m.nome}.`);
        const ly = layout(c); if (ly.fora.length) av.push(`${AMB[a].n} em ${m.nome}: não couberam ${ly.fora.map(x => IT[x].n.toLowerCase()).join(", ")}.`);
      });
    });
    if (S.mods.length && !S.abs.some(a => AB[a.t].porta && S.mods.find(m => m.id === a.mod && !m.nv))) er.push("Coloque pelo menos uma porta de entrada no térreo.");
    const G_ = escGeo();
    if (G_) {
      S.mods.filter(m => !m.nv).forEach(o => { const C = caixa(o); if (G_.els.some(q => q.x0 < C.x1 - .02 && q.x1 > C.x0 + .02 && q.y0 < C.y1 - .02 && q.y1 > C.y0 + .02)) er.push(`A escada bate no container ${o.nome}. Mude o lado, a posição ou o modelo na aba Escada.`); });
      if (!S.abs.some(a => a.mod === G_.m.id && a.face === G_.f && AB[a.t].porta && Math.abs(a.pos - G_.s) <= AB[a.t].w / 2 + .6)) av.push(`Coloque uma porta em ${G_.m.nome} na chegada da escada (aba Escada › "Colocar porta na chegada").`);
      if (G_.blondel < .63 || G_.blondel > .65) av.push(`Escada: fórmula de Blondel 2e + p = ${n2(G_.blondel)} m (ideal entre 0,63 e 0,65).`);
      if (S.cliente.loteF && S.cliente.loteP) { const L = lote(); if (G_.els.some(q => q.x0 < L.x0 || q.x1 > L.x1 || q.y0 < L.y0 || q.y1 > L.y1)) av.push("A escada sai dos limites do lote."); }
    }
    return { er: [...new Set(er)], av: [...new Set(av)] };
  }

  /* ================= TEXTURAS DA PLANTA ================= */
  const TX = {};
  function pat(g, nome, esc) {
    const k = nome + "|" + Math.round(esc * 10); if (TX[k]) return TX[k];
    const c = document.createElement("canvas"), x = c.getContext("2d"); let s;
    if (nome.startsWith("spc") || nome === "deck" || nome === "ripado") {
      const cl = { spc_claro: ["#d9bc93", "#cfae82", "#e3c9a2"], spc_escuro: ["#8a5d3b", "#7b5031", "#966944"], deck: ["#a8754a", "#956540", "#b5825a"], ripado: ["#b98552", "#a8743f", "#c99563"] }[nome];
      const tb = (nome === "deck" ? .14 : .19) * esc, tl = 1.22 * esc; s = Math.max(8, Math.round(tb * 6)); c.width = Math.max(8, Math.round(tl * 2)); c.height = s;
      for (let i = 0; i < 6; i++) { const y = i * tb, off = (i % 2) * tl * .5 + (i % 3) * tl * .21; x.fillStyle = cl[i % 3]; x.fillRect(0, y, c.width, tb); x.strokeStyle = "rgba(60,35,15,.28)"; x.lineWidth = Math.max(.6, esc * .006); x.beginPath(); x.moveTo(0, y); x.lineTo(c.width, y); for (let j = -1; j < 3; j++) { const xx = (off + j * tl) % c.width; x.moveTo(xx, y); x.lineTo(xx, y + tb); } x.stroke(); x.strokeStyle = "rgba(255,255,255,.08)"; for (let j = 0; j < 4; j++) { x.beginPath(); x.moveTo(0, y + tb * (.2 + j * .2)); x.bezierCurveTo(c.width * .3, y + tb * (.25 + j * .2), c.width * .6, y + tb * (.15 + j * .2), c.width, y + tb * (.2 + j * .2)); x.stroke(); } }
    } else if (nome.startsWith("porc") || nome === "ceramica") {
      const t = (nome === "ceramica" ? .3 : .6) * esc; s = Math.max(6, Math.round(t)); c.width = c.height = s;
      x.fillStyle = { porc_cinza: "#c7c9cb", porc_branco: "#eeedea", ceramica: "#dfe2e1" }[nome]; x.fillRect(0, 0, s, s);
      for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(${Math.random() > .5 ? "255,255,255" : "90,90,90"},.05)`; x.fillRect(Math.random() * s, Math.random() * s, s * .3, s * .02); }
      x.strokeStyle = "rgba(90,95,100,.45)"; x.lineWidth = Math.max(.6, esc * .004); x.strokeRect(0, 0, s, s);
    } else if (nome === "cimento") {
      s = 128; c.width = c.height = s; x.fillStyle = "#b9b6b0"; x.fillRect(0, 0, s, s); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${Math.random() > .5 ? 255 : 40},${Math.random() > .5 ? 255 : 40},${Math.random() > .5 ? 255 : 40},.04)`; x.beginPath(); x.arc(Math.random() * s, Math.random() * s, Math.random() * 6, 0, 7); x.fill(); }
    } else if (nome === "grama") {
      s = 96; c.width = c.height = s; x.fillStyle = "#8fb46a"; x.fillRect(0, 0, s, s); for (let i = 0; i < 700; i++) { x.strokeStyle = ["#7ea55a", "#9cc078", "#6f9a4e", "#a9c886"][i % 4]; x.lineWidth = 1; const px = Math.random() * s, py = Math.random() * s; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.random() * 2 - 1, py - 2 - Math.random() * 3); x.stroke(); }
    } else if (nome === "piso_ext") {
      const t = .5 * esc; s = Math.max(6, Math.round(t)); c.width = c.height = s; x.fillStyle = "#d8d3c8"; x.fillRect(0, 0, s, s); x.strokeStyle = "rgba(120,110,95,.5)"; x.lineWidth = 1; x.strokeRect(0, 0, s, s);
    }
    return (TX[k] = g.createPattern(c, "repeat"));
  }

  /* ================= PLANTA ================= */
  function bbox(nv, semLote) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    S.mods.forEach(m => { const B = caixa(m); x0 = Math.min(x0, B.x0); y0 = Math.min(y0, B.y0); x1 = Math.max(x1, B.x1); y1 = Math.max(y1, B.y1); });
    if (!S.mods.length) { x0 = 0; y0 = 0; x1 = 12; y1 = 8; }
    const ext = { x0, y0, x1, y1 };
    if (S.cfg.deck) ext.y1 += S.cfg.deck;
    const G_ = escGeo(); if (G_) G_.els.forEach(q => { ext.x0 = Math.min(ext.x0, q.x0 - .3); ext.x1 = Math.max(ext.x1, q.x1 + .3); ext.y0 = Math.min(ext.y0, q.y0 - .3); ext.y1 = Math.max(ext.y1, q.y1 + .6); });
    const F = +S.cliente.loteF, P = +S.cliente.loteP; if (F && P) { ext.lote = lote(); if (semLote) return ext; ext.x0 = Math.min(ext.x0, ext.lote.x0); ext.y0 = Math.min(ext.y0, ext.lote.y0); ext.x1 = Math.max(ext.x1, ext.lote.x1); ext.y1 = Math.max(ext.y1, ext.lote.y1); }
    return ext;
  }
  function lote() { const F = +S.cliente.loteF, P = +S.cliente.loteP; let x0 = 0, y0 = 0, x1 = 12, y1 = 3; S.mods.forEach((m, i) => { const B = caixa(m); if (!i) { x0 = B.x0; y0 = B.y0; x1 = B.x1; y1 = B.y1; } x0 = Math.min(x0, B.x0); y0 = Math.min(y0, B.y0); x1 = Math.max(x1, B.x1); y1 = Math.max(y1, B.y1); }); const cx = (x0 + x1) / 2, yf = y1 + (S.cfg.deck || 0) + 4; return { x0: cx - F / 2, x1: cx + F / 2, y0: yf - P, y1: yf }; }

  function desenharPlanta(g, Wpx, Hpx, o) {
    o = o || {}; const nv = o.nv || 0, hum = !!o.hum, mm = o.mm || 1;
    const B = o.bb || bbox(nv), mg = o.margem != null ? o.margem : 46 * mm;
    const esc = o.esc || Math.min((Wpx - 2 * mg) / (B.x1 - B.x0 + 1.6), (Hpx - 2 * mg) / (B.y1 - B.y0 + 1.6));
    const ox = o.ox != null ? o.ox : Wpx / 2 - (B.x0 + B.x1) / 2 * esc, oy = o.oy != null ? o.oy : Hpx / 2 - (B.y0 + B.y1) / 2 * esc;
    const P = (x, y) => [ox + x * esc, oy + y * esc], px = v => v * esc;
    const view = { esc, ox, oy, toM: (X, Y) => [(X - ox) / esc, (Y - oy) / esc] };
    if (!o.semFundo) { g.fillStyle = hum ? "#eef1ea" : "#f7f8fa"; g.fillRect(0, 0, Wpx, Hpx); }
    if (hum && o.papel) { g.fillStyle = "#fff"; g.fillRect(0, 0, Wpx, Hpx); const R0 = B.lote || { x0: B.x0 - 2.5, y0: B.y0 - 2.5, x1: B.x1 + 2.5, y1: B.y1 + 2.5 }; const [a, b] = P(R0.x0, R0.y0); g.save(); rr(g, a, b, px(R0.x1 - R0.x0), px(R0.y1 - R0.y0), 14 * mm); g.clip(); g.fillStyle = pat(g, "grama", esc); g.fillRect(0, 0, Wpx, Hpx); g.restore(); }
    else if (hum && !o.semFundo) { g.fillStyle = pat(g, "grama", esc); g.save(); g.globalAlpha = .9; g.fillRect(0, 0, Wpx, Hpx); g.restore(); }
    else if (!o.semFundo) { g.strokeStyle = "#e6eaf0"; g.lineWidth = 1; const st = esc; for (let x = ox % st; x < Wpx; x += st) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, Hpx); g.stroke(); } for (let y = oy % st; y < Hpx; y += st) { g.beginPath(); g.moveTo(0, y); g.lineTo(Wpx, y); g.stroke(); } }
    const fnt = (w, s, f) => `${w} ${s * mm}px ${f || "'Barlow Condensed','Arial Narrow',Arial,sans-serif"}`;
    // lote
    if (B.lote) { const L = B.lote, [a, b] = P(L.x0, L.y0); g.setLineDash([10 * mm, 5 * mm, 2 * mm, 5 * mm]); g.strokeStyle = "#b5502a"; g.lineWidth = 1.6 * mm; g.strokeRect(a, b, px(L.x1 - L.x0), px(L.y1 - L.y0)); g.setLineDash([]); g.fillStyle = "#b5502a"; g.font = fnt("700", 11); g.fillText(`LOTE ${n2(+S.cliente.loteF)} × ${n2(+S.cliente.loteP)} m`, a + 6 * mm, b + 16 * mm); g.textAlign = "center"; g.fillText("FRENTE DO LOTE · RUA", a + px(L.x1 - L.x0) / 2, b + px(L.y1 - L.y0) + 16 * mm); g.textAlign = "left"; }
    const mods = S.mods.filter(m => m.nv === nv), abaixo = nv ? S.mods.filter(m => !m.nv) : [];
    // deck, escada, pergolado (térreo)
    if (!nv && S.cfg.deck && S.mods.length) { const t = S.mods.filter(m => !m.nv); if (t.length) { let x0 = 1e9, x1 = -1e9, y1 = -1e9; t.forEach(m => { const C = caixa(m); x0 = Math.min(x0, C.x0); x1 = Math.max(x1, C.x1); y1 = Math.max(y1, C.y1); }); const [a, b] = P(x0, y1); g.fillStyle = hum ? pat(g, "deck", esc) : "#ead8c2"; g.fillRect(a, b, px(x1 - x0), px(S.cfg.deck)); g.strokeStyle = "#7a4a22"; g.lineWidth = 1 * mm; g.strokeRect(a, b, px(x1 - x0), px(S.cfg.deck)); if (S.cfg.pergolado) { g.strokeStyle = "rgba(90,55,25,.55)"; g.lineWidth = 2.2 * mm; for (let x = x0 + .3; x < x1; x += .5) { const [q] = P(x, 0); g.beginPath(); g.moveTo(q, b); g.lineTo(q, b + px(S.cfg.deck)); g.stroke(); } } g.fillStyle = "#5b3516"; g.font = fnt("700", 11); g.fillText(`DECK ${n2((x1 - x0) * S.cfg.deck, 1)} m²${S.cfg.pergolado ? " · PERGOLADO" : ""}`, a + 8 * mm, b + px(S.cfg.deck) - 8 * mm); } }
    escPlanta(g, P, px, nv, mm, fnt);
    // projeção do térreo no superior
    abaixo.forEach(m => { const C = caixa(m), [a, b] = P(C.x0, C.y0); g.setLineDash([6 * mm, 4 * mm]); g.strokeStyle = "rgba(60,80,104,.55)"; g.lineWidth = 1 * mm; g.strokeRect(a, b, px(C.x1 - C.x0), px(C.y1 - C.y0)); g.setLineDash([]); });
    // sombra
    if (hum) { g.save(); g.shadowColor = "rgba(20,30,40,.45)"; g.shadowBlur = 18 * mm; g.shadowOffsetX = 8 * mm; g.shadowOffsetY = 10 * mm; g.fillStyle = "#555"; mods.forEach(m => { const C = caixa(m), [a, b] = P(C.x0, C.y0); g.fillRect(a, b, px(C.x1 - C.x0), px(C.y1 - C.y0)); }); g.restore(); }
    const tf = (m, fn) => { g.save(); const [a, b] = P(m.x, m.y); g.translate(a, b); if (m.rot) { g.translate(px(W), 0); g.rotate(Math.PI / 2); } g.scale(esc, esc); fn(); g.restore(); };
    const salas = [];
    mods.forEach(m => {
      const L = T(m).L, e = eL(m);
      tf(m, () => {
        // pisos e móveis
        comps(m).forEach(c => {
          const lw = 1 / esc;
          g.fillStyle = hum ? pat(g, c.st.piso, esc) : ({ ceramica: "#e6eef0", porc_cinza: "#e3e5e7", porc_branco: "#f4f4f2", cimento: "#dedcd8", spc_escuro: "#dcc7b5", spc_claro: "#f1e6d6" }[c.st.piso]);
          if (hum) { g.save(); g.scale(1 / esc, 1 / esc); g.fillRect(c.u0 * esc, EP * esc, (c.u1 - c.u0) * esc, (W - 2 * EP) * esc); g.restore(); } else g.fillRect(c.u0, EP, c.u1 - c.u0, W - 2 * EP);
          if (o.selC && o.selC.m === m && o.selC.i === c.i) { g.fillStyle = "rgba(242,138,30,.18)"; g.fillRect(c.u0, EP, c.u1 - c.u0, W - 2 * EP); }
          const ly = layout(c); ly.pos.forEach(p => movel(g, p, c, lw, hum));
          salas.push({ m, c, mid: plano(m, (c.u0 + c.u1) / 2, W / 2) });
        });
        // paredes do casco
        const cts = contatos(m);
        ["T", "F", "E", "D"].forEach(f => {
          const Lf = comprFace(m, f), th = f === "T" || f === "F" ? EP : e;
          let gaps = S.abs.filter(a => a.mod === m.id && a.face === f).map(a => [a.pos - AB[a.t].w / 2, a.pos + AB[a.t].w / 2, a]);
          cts.filter(c => c.f === f && c.integ).forEach(c => gaps.push([c.s0 + .15, c.s1 - .15, null]));
          gaps.sort((a, b) => a[0] - b[0]); let s = 0; const segs = [];
          gaps.forEach(gp => { if (gp[0] > s) segs.push([s, gp[0]]); s = Math.max(s, gp[1]); }); if (s < Lf) segs.push([s, Lf]);
          const rect = (s0, s1) => f === "T" ? [s0, 0, s1 - s0, th] : f === "F" ? [s0, W - th, s1 - s0, th] : f === "E" ? [0, s0, th, s1 - s0] : [L - th, s0, th, s1 - s0];
          segs.forEach(([s0, s1]) => { const r = rect(s0, s1); g.fillStyle = "#1b2a3e"; g.fillRect(...r); g.fillStyle = CORES[S.cfg.cor][1]; const k = .022; if (f === "T") g.fillRect(r[0], 0, r[2], k); if (f === "F") g.fillRect(r[0], W - k, r[2], k); if (f === "E") g.fillRect(0, r[1], k, r[3]); if (f === "D") g.fillRect(L - k, r[1], k, r[3]); });
          gaps.forEach(([s0, s1, a]) => { if (!a) { g.strokeStyle = "#D9601A"; g.lineWidth = 1.6 / esc; g.setLineDash([.25, .12]); const r = rect(s0, s1); g.beginPath(); if (f === "T" || f === "F") { g.moveTo(r[0], r[1] + th / 2); g.lineTo(r[0] + r[2], r[1] + th / 2); } else { g.moveTo(r[0] + th / 2, r[1]); g.lineTo(r[0] + th / 2, r[1] + r[3]); } g.stroke(); g.setLineDash([]); return; } abertura(g, a, f, th, L, esc, m); });
          if (S.cfg.ripado && f === "F" && !m.nv) { g.fillStyle = hum ? pat(g, "ripado", esc) : "#b98552"; const x0 = L * .62, x1 = L - .4; if (hum) { g.save(); g.scale(1 / esc, 1 / esc); g.fillRect(x0 * esc, W * esc, (x1 - x0) * esc, .05 * esc); g.restore(); } else g.fillRect(x0, W, x1 - x0, .05); }
        });
        // divisórias
        S.parts.filter(p => p.mod === m.id).forEach(p => {
          const t = .1, wd = { abrir80: .8, abrir70: .7, correr80: .8, vao: .9, nenhuma: 0 }[p.porta];
          const v0 = clamp(p.pv - wd / 2, EP, W - EP - wd), v1 = v0 + wd;
          g.fillStyle = p.t === "ru" ? "#3b6f8f" : p.t === "ac" ? "#5a4b7a" : "#45566c";
          if (wd) { g.fillRect(p.u - t / 2, EP, t, v0 - EP); g.fillRect(p.u - t / 2, v1, t, W - EP - v1); } else g.fillRect(p.u - t / 2, EP, t, W - 2 * EP);
          if (p === o.selP) { g.strokeStyle = "#F28A1E"; g.lineWidth = 3 / esc; g.strokeRect(p.u - .09, EP, .18, W - 2 * EP); }
          if (p.porta.startsWith("abrir")) { const sw = p.lado || 1; g.strokeStyle = "#1b2a3e"; g.lineWidth = 1.1 / esc; g.beginPath(); g.moveTo(p.u, v0); g.lineTo(p.u + sw * wd, v0); g.stroke(); g.strokeStyle = "rgba(27,42,62,.55)"; g.setLineDash([.06, .05]); g.beginPath(); g.arc(p.u, v0, wd, sw > 0 ? 0 : Math.PI, Math.PI / 2, sw < 0); g.stroke(); g.setLineDash([]); }
          if (p.porta === "correr80") { g.fillStyle = "#8a9bb0"; g.fillRect(p.u + .06, v0 - .05, .03, wd + .1); }
        });
        if (o.selM === m) { g.strokeStyle = "#F28A1E"; g.lineWidth = 3 / esc; g.setLineDash([.3, .15]); g.strokeRect(-.06, -.06, L + .12, W + .12); g.setLineDash([]); }
      });
    });
    // nomes, áreas
    salas.forEach(({ m, c, mid }) => {
      const [a, b] = P(...mid), area = (c.u1 - c.u0) * (W - 2 * EP), sz = clamp(px(.34), 9 * mm, 17 * mm);
      const nm = AMB[c.st.a].n.toUpperCase(), ver = m.rot && (c.u1 - c.u0) < 3.2;
      g.save(); g.translate(a, b); if (ver) g.rotate(-Math.PI / 2);
      const linhas = nm.length > 16 && px(c.u1 - c.u0) < 130 * mm ? nm.split(" ").reduce((r, w) => { const l = r[r.length - 1]; if (l && (l + " " + w).length <= 14) r[r.length - 1] = l + " " + w; else r.push(w); return r; }, []) : [nm];
      g.textAlign = "center"; g.font = fnt("800", sz / mm); const tw = Math.max(...linhas.map(l => g.measureText(l).width)) + 14 * mm, th = (linhas.length + 1) * sz * 1.1 + 6 * mm;
      g.fillStyle = "rgba(255,255,255,.82)"; rr(g, -tw / 2, -th / 2, tw, th, 5 * mm); g.fill();
      g.fillStyle = "#0E1828"; linhas.forEach((l, i) => g.fillText(l, 0, -th / 2 + 3 * mm + sz * (i + 1) * 1.05));
      g.fillStyle = "#D9601A"; g.font = fnt("700", sz / mm * .85); g.fillText(`A = ${n2(area)} m²`, 0, th / 2 - 5 * mm);
      g.restore();
    });
    // nomes dos containers e cotas
    mods.forEach(m => { const C = caixa(m), G_ = escGeo(), ocupa = G_ && G_.els.some(q => q.x0 < C.x0 - .2 && q.x1 > C.x0 - .9 && q.y0 < (C.y0 + C.y1) / 2 + .3 && q.y1 > (C.y0 + C.y1) / 2 - .3), lx = ocupa ? C.x1 + .5 : C.x0 - .5, [a, b] = P(lx, (C.y0 + C.y1) / 2); g.fillStyle = "#0D192A"; g.beginPath(); g.arc(a, b, 11 * mm, 0, 7); g.fill(); g.strokeStyle = "#F28A1E"; g.lineWidth = 2 * mm; g.stroke(); g.fillStyle = "#fff"; g.font = fnt("800", 11); g.textAlign = "center"; g.fillText(m.nome, a, b + 4 * mm); g.textAlign = "left"; });
    if (mods.length) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; mods.forEach(m => { const C = caixa(m); x0 = Math.min(x0, C.x0); y0 = Math.min(y0, C.y0); x1 = Math.max(x1, C.x1); y1 = Math.max(y1, C.y1); });
      cota(g, P, x0, y0, x1, y0, -.75, mm, esc); cota(g, P, x1, y0, x1, y1, .75, mm, esc);
      mods.forEach(m => { const cs = comps(m); if (cs.length < 2 || m.rot) return; const C = caixa(m), livreT = !mods.some(o => o !== m && Math.abs(caixa(o).y1 - C.y0) < .05 && caixa(o).x0 < C.x1 && caixa(o).x1 > C.x0); if (!livreT) return; cs.forEach(c => { const [p0] = plano(m, c.u0, 0), [p1] = plano(m, c.u1, 0); cota(g, P, p0, C.y0, p1, C.y0, -.35, mm * .85, esc); }); }); }
    if (o.corte) { const k = o.corte; g.strokeStyle = "#D9601A"; g.lineWidth = 2 * mm; g.setLineDash([16 * mm, 5 * mm, 3 * mm, 5 * mm]); const [a1, b1] = P(k.x0, k.y0), [a2, b2] = P(k.x1, k.y1); g.beginPath(); g.moveTo(a1, b1); g.lineTo(a2, b2); g.stroke(); g.setLineDash([]); g.fillStyle = "#D9601A"; g.font = fnt("800", 14); [[a1, b1], [a2, b2]].forEach(([a, b]) => { g.beginPath(); g.arc(a, b, 9 * mm, 0, 7); g.fill(); g.fillStyle = "#fff"; g.textAlign = "center"; g.fillText(k.l, a, b + 5 * mm); g.fillStyle = "#D9601A"; }); g.textAlign = "left"; }
    // norte e escala
    if (!o.semNorte) { g.save(); g.translate(Wpx - 34 * mm, 40 * mm); g.fillStyle = "#0E1828"; g.beginPath(); g.moveTo(0, -18 * mm); g.lineTo(9 * mm, 12 * mm); g.lineTo(0, 6 * mm); g.closePath(); g.fill(); g.fillStyle = "#F28A1E"; g.beginPath(); g.moveTo(0, -18 * mm); g.lineTo(-9 * mm, 12 * mm); g.lineTo(0, 6 * mm); g.closePath(); g.fill(); g.fillStyle = "#0E1828"; g.font = fnt("800", 13); g.textAlign = "center"; g.fillText("N", 0, -22 * mm); g.restore(); g.textAlign = "left";
      const em = esc > 60 ? 1 : esc > 25 ? 2 : 5, x0 = 18 * mm, y0 = Hpx - 18 * mm; for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#fff" : "#0E1828"; g.fillRect(x0 + px(em) * i, y0, px(em), 5 * mm); } g.strokeStyle = "#0E1828"; g.lineWidth = 1; g.strokeRect(x0, y0, px(em * 4), 5 * mm); g.fillStyle = "#0E1828"; g.font = fnt("700", 10); for (let i = 0; i <= 4; i++) g.fillText(String(i * em), x0 + px(em) * i - 3 * mm, y0 - 3 * mm); g.fillText("m", x0 + px(em * 4) + 5 * mm, y0 + 5 * mm); }
    return view;
  }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function cota(g, P, x0, y0, x1, y1, off, mm, esc) {
    const hor = Math.abs(y0 - y1) < .001, L = hor ? x1 - x0 : y1 - y0; const [a, b] = P(hor ? x0 : x0 + off, hor ? y0 + off : y0), [c, d] = P(hor ? x1 : x0 + off, hor ? y0 + off : y1);
    g.strokeStyle = "#D9601A"; g.lineWidth = 1 * mm; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke();
    [[a, b], [c, d]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x - 4 * mm, y + 4 * mm); g.lineTo(x + 4 * mm, y - 4 * mm); g.stroke(); });
    g.fillStyle = "#0E1828"; g.font = `700 ${10.5 * mm}px 'Barlow Condensed',Arial,sans-serif`; g.save(); g.translate((a + c) / 2, (b + d) / 2); if (!hor) g.rotate(-Math.PI / 2); g.textAlign = "center"; g.fillText(n2(L) + " m", 0, -4 * mm); g.restore();
  }
  function abertura(g, a, f, th, L, esc, m) {
    const A = AB[a.t], w = A.w, s0 = a.pos - w / 2, lw = 1 / esc;
    g.save(); if (f === "F") { g.translate(0, W); g.scale(1, -1); } if (f === "E" || f === "D") { if (f === "D") { g.translate(L, 0); g.scale(-1, 1); } g.transform(0, 1, 1, 0, 0, 0); }
    // agora: parede ao longo de x, de 0 até th em y, interior em +y
    g.fillStyle = "#fff"; g.fillRect(s0, 0, w, th);
    if (A.vidro && !A.porta) { g.strokeStyle = "#2d7fb8"; g.lineWidth = 1.2 * lw; g.strokeRect(s0, th * .3, w, th * .4); g.beginPath(); g.moveTo(s0, th * .5); g.lineTo(s0 + w, th * .5); g.stroke(); g.strokeStyle = "#1b2a3e"; g.strokeRect(s0, 0, w, th); }
    else if (A.correr) { g.fillStyle = "rgba(45,127,184,.35)"; g.fillRect(s0, th * .25, w * .55, th * .2); g.fillRect(s0 + w * .45, th * .55, w * .55, th * .2); g.strokeStyle = "#1b2a3e"; g.lineWidth = 1 * lw; g.strokeRect(s0, 0, w, th); }
    else if (A.orig) { g.strokeStyle = "#1b2a3e"; g.lineWidth = 1.2 * lw; g.beginPath(); g.moveTo(s0, 0); g.lineTo(s0 - .05, -w / 2); g.moveTo(s0 + w, 0); g.lineTo(s0 + w + .05, -w / 2); g.stroke(); }
    else if (A.porta) { const sw = a.lado || 1, hx = sw > 0 ? s0 : s0 + w; g.strokeStyle = "#1b2a3e"; g.lineWidth = 1.4 * lw; g.beginPath(); g.moveTo(hx, th); g.lineTo(hx, th + w); g.stroke(); g.strokeStyle = "rgba(27,42,62,.6)"; g.lineWidth = lw; g.setLineDash([.06, .05]); g.beginPath(); if (sw > 0) g.arc(s0, th, w, 0, Math.PI / 2); else g.arc(s0 + w, th, w, Math.PI / 2, Math.PI); g.stroke(); g.setLineDash([]); }
    g.restore();
  }
  function movel(g, p, c, lw, hum) {
    g.save(); g.translate(p.u0, EP + p.v0); let a = p.a, d = p.v1 - p.v0;
    if (p.ld === "F") { g.translate(a, d); g.rotate(Math.PI); }
    const sh = (fn) => { if (hum) { g.save(); g.shadowColor = "rgba(0,0,0,.28)"; g.shadowBlur = 6; g.shadowOffsetY = 2; fn(); g.restore(); } fn(); };
    const box = (x, y, w, h, f, s) => { g.fillStyle = f; g.fillRect(x, y, w, h); if (s) { g.strokeStyle = s; g.lineWidth = lw; g.strokeRect(x, y, w, h); } };
    const ell = (x, y, rx, ry, f, s) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fillStyle = f; g.fill(); if (s) { g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } };
    const K = "#3d4b5e";
    switch (p.id) {
      case "cama_casal": case "cama_solt": sh(() => box(0, 0, a, d, "#f3efe8", K)); box(.04, .05, .42, d - .1, "#e7e1d6", K); [[.1, .08], [.1, d / 2 + .02]].forEach(([x, y]) => { if (p.id === "cama_solt" && y > .3) return; box(x, y, .3, p.id === "cama_solt" ? d - .16 : d / 2 - .1, "#fff", K); }); box(a * .55, 0, a * .45, d, "#2b4a6e", null); box(a * .55, 0, .05, d, "#F28A1E", null); break;
      case "roupeiro": sh(() => box(0, 0, a, d, "#d9c3a4", K)); g.strokeStyle = K; g.lineWidth = lw; g.beginPath(); g.moveTo(0, d); g.lineTo(a, 0); g.moveTo(a / 2, 0); g.lineTo(a / 2, d); g.stroke(); break;
      case "criado": case "rack": case "estante": case "prateleira": sh(() => box(0, 0, a, d, "#c9a77e", K)); if (p.id === "rack") box(a * .15, d * .55, a * .7, .05, "#111", null); break;
      case "sofa": sh(() => box(0, 0, a, d, "#7b8794", K)); box(0, 0, a, .2, "#66717d", null); box(0, 0, .18, d, "#66717d", null); box(a - .18, 0, .18, d, "#66717d", null); box(.18, .2, (a - .36) / 2 - .01, d - .22, "#8b97a3", K); box(a / 2 + .01, .2, (a - .36) / 2 - .01, d - .22, "#8b97a3", K); break;
      case "poltrona": sh(() => box(.05, .05, a - .1, d - .1, "#b06a3c", K)); box(.05, .05, a - .1, .16, "#93552f", null); break;
      case "mesa": [[.14, d / 2], [a - .14, d / 2], [a / 2 - .2, d - .1], [a / 2 + .2, d - .1]].forEach(([x, y]) => ell(x, y, .17, .15, "#cfc3b3", K)); sh(() => box(.3, .05, a - .6, d - .25, "#a77a4c", K)); break;
      case "bancada": sh(() => box(0, 0, a, d, "#ececea", K)); box(a * .18, .08, .55, .42, "#c8ced4", K); ell(a * .18 + .275, .29, .2, .14, "#aeb6bf", K); [[.72, .18], [.9, .18], [.72, .4], [.9, .4]].forEach(([x, y]) => { g.beginPath(); g.arc(a * .5 + x - .5, y, .07, 0, 7); g.strokeStyle = "#222"; g.lineWidth = lw * 1.5; g.stroke(); }); break;
      case "geladeira": sh(() => box(0, 0, a, d, "#dfe3e8", K)); g.fillStyle = K; g.font = `700 ${.15}px Arial`; g.fillText("GEL", a * .22, d * .6); break;
      case "vaso": sh(() => box(.03, 0, a - .06, .18, "#fff", K)); ell(a / 2, .42, .18, .24, "#fff", K); ell(a / 2, .44, .11, .15, "#dfe8ee", null); break;
      case "lavatorio": sh(() => box(0, 0, a, d, "#f2f2f2", K)); ell(a / 2, d * .55, a * .32, d * .3, "#dfe8ee", K); break;
      case "box": box(0, 0, a, d, "#d8e6ec", K); g.strokeStyle = "rgba(60,100,130,.35)"; g.lineWidth = lw; for (let i = -d; i < a; i += .12) { g.beginPath(); g.moveTo(Math.max(0, i), Math.max(0, -i)); g.lineTo(Math.min(a, i + d), Math.min(d, a - i)); g.stroke(); } g.strokeStyle = "#2d7fb8"; g.lineWidth = 2 * lw; g.beginPath(); g.moveTo(a, 0); g.lineTo(a, d); g.stroke(); ell(a / 2, d / 2, .05, .05, "#5d6b7c", null); break;
      case "tanque": sh(() => box(0, 0, a, d, "#f0f0ee", K)); box(.08, .1, a - .16, d - .2, "#d7dde2", K); break;
      case "maquina": sh(() => box(0, 0, a, d, "#f4f5f6", K)); g.beginPath(); g.arc(a / 2, d / 2 + .03, .2, 0, 7); g.strokeStyle = K; g.lineWidth = lw * 1.5; g.stroke(); break;
      case "escrivaninha": case "balcao": sh(() => box(0, 0, a, d, p.id === "balcao" ? "#2c3c52" : "#b48a5f", K)); if (p.id === "escrivaninha") ell(a / 2, d + .25, .22, .2, "#55606d", K); if (p.id === "balcao") box(0, 0, a, .05, "#F28A1E", null); break;
      case "planta": g.save(); for (let i = 0; i < 9; i++) { const an = i / 9 * Math.PI * 2; ell(a / 2 + Math.cos(an) * .12, d / 2 + Math.sin(an) * .12, .13, .07, i % 2 ? "#3f7a3a" : "#5c9a4f", null); } ell(a / 2, d / 2, .08, .08, "#2f5f2c", null); g.restore(); break;
      default: box(0, 0, a, d, "#ddd", K);
    }
    g.restore();
  }
  /* ================= ESCADA (modelos escolhidos pelo cliente) ================= */
  const ESC_MOD = { reta_front: "Reta frontal", reta_lat: "Reta paralela à parede", L: "Em L com patamar", U: "Em U com patamar", caracol: "Caracol (helicoidal)" };
  const ESC_MAT = { metal: "Metálica · degraus em chapa xadrez", madeira: "Degraus de madeira + estrutura metálica", concreto: "Concreto armado" };
  const ESC_GUA = { vidro: "Guarda-corpo de vidro laminado", metal: "Guarda-corpo metálico", cabo: "Guarda-corpo com cabos de aço" };
  function escUp() { const e = S.cfg.esc || {}; return S.mods.find(x => x.nv && x.id === e.mod) || S.mods.find(x => x.nv) || null; }
  function escCfg() { if (!S.cfg.esc) S.cfg.esc = { modelo: "L", mod: null, face: "E", pos: 1.2, sent: 1, mat: "metal", guarda: "vidro", larg: .9 }; return S.cfg.esc; }
  function escColide(G) { return !!G && S.mods.filter(m => !m.nv).some(o => { const C = caixa(o); return G.els.some(q => q.x0 < C.x1 - .02 && q.x1 > C.x0 + .02 && q.y0 < C.y1 - .02 && q.y1 > C.y0 + .02); }); }
  function escAuto() { const e = escCfg(), keep = JSON.stringify(e); for (const mo of [e.modelo, "L", "reta_lat", "U", "caracol", "reta_front"]) for (const f of ["E", "D", "F", "T"]) for (const sg of [1, -1]) { e.face = f; e.modelo = mo; e.sent = sg; e.pos = null; const G = escGeo(); if (G && !escColide(G)) return true; } Object.assign(e, JSON.parse(keep)); return false; }
  function escGeo() {
    const m = escUp(); if (!m) return null; const e = Object.assign({ modelo: "L", face: "E", pos: null, sent: 1, mat: "metal", guarda: "vidro", larg: .9 }, S.cfg.esc || {});
    const f = e.face, Lf = comprFace(m, f), s = clamp(e.pos == null ? Lf / 2 : e.pos, .45, Lf - .45), [P0, P1] = faceSeg(m, f), ln = Math.hypot(P1[0] - P0[0], P1[1] - P0[1]) || 1;
    const d = [(P1[0] - P0[0]) / ln, (P1[1] - P0[1]) / ln], lo = { T: [0, -1], F: [0, 1], E: [-1, 0], D: [1, 0] }[f], n = m.rot ? [-lo[1], lo[0]] : lo, sg = e.sent < 0 ? -1 : 1, w = e.larg || .9;
    const A = [P0[0] + d[0] * s, P0[1] + d[1] * s], h = base(m) + PA, nD = Math.max(2, Math.ceil(h / .18)), ee = h / nD, p = .28;
    const pt = (o, ...vs) => vs.reduce((q, [v, t]) => [q[0] + v[0] * t, q[1] + v[1] * t], o);
    const neg = v => [-v[0], -v[1]], sd = [d[0] * sg, d[1] * sg];
    const R = (c, along, across, u, tipo, z0, z1, k) => { const hx = Math.abs(u[0]) > .5 ? along / 2 : across / 2, hy = Math.abs(u[0]) > .5 ? across / 2 : along / 2; return { x0: c[0] - hx, x1: c[0] + hx, y0: c[1] - hy, y1: c[1] + hy, cx: c[0], cy: c[1], u, tipo, z0, z1, k, w: across, comp: along }; };
    const els = []; let circ = null;
    if (e.modelo === "reta_lat") { const T = pt(A, [n, w / 2 + .05]), k = nD - 1, Lr = k * p; els.push(R(T, 1, w, sd, "patamar", h, h, 0)); els.push(R(pt(T, [sd, -(.5 + Lr / 2)]), Lr, w, sd, "lance", 0, h, k)); }
    else if (e.modelo === "reta_front") { const k = nD - 1, Lr = k * p; els.push(R(pt(A, [n, .55]), 1, w, neg(n), "patamar", h, h, 0)); els.push(R(pt(A, [n, 1.05 + Lr / 2]), Lr, w, neg(n), "lance", 0, h, k)); }
    else if (e.modelo === "L" || e.modelo === "U") {
      const k2 = Math.floor((nD - 2) / 2), k1 = nD - 2 - k2, zm = (k1 + 1) * ee;
      els.push(R(pt(A, [n, .55]), 1, w, neg(n), "patamar", h, h, 0));
      els.push(R(pt(A, [n, 1.05 + k2 * p / 2]), k2 * p, w, neg(n), "lance", zm, h, k2));
      if (e.modelo === "L") { const M = pt(A, [n, 1.05 + k2 * p + w / 2]); els.push(R(M, w, w, sd, "patamar", zm, zm, 0)); els.push(R(pt(M, [sd, -(w / 2 + k1 * p / 2)]), k1 * p, w, sd, "lance", 0, zm, k1)); }
      else { const M = pt(A, [n, 1.05 + k2 * p + w / 2], [sd, w / 2 + .05]); els.push(R(M, w, 2 * w + .1, n, "patamar", zm, zm, 0)); els.push(R(pt(A, [sd, w + .1], [n, 1.05 + k2 * p - k1 * p / 2]), k1 * p, w, n, "lance", 0, zm, k1)); }
    } else { const C = pt(A, [n, .9]); circ = { cx: C[0], cy: C[1], r: .8, k: nD, h, ang: Math.atan2(-n[1], -n[0]), sg }; els.push({ x0: C[0] - .8, x1: C[0] + .8, y0: C[1] - .8, y1: C[1] + .8, tipo: "circ" }); }
    return { m, e, f, s, A, n, d, els, circ, h, nD, ee, p, w, blondel: 2 * ee + p };
  }
  function escPlanta(g, P, px, nv, mm, fnt) {
    const G = escGeo(); if (!G) return; const cor = { metal: "#e6eaef", madeira: "#e2c79f", concreto: "#d7d3cc" }[G.e.mat] || "#e6eaef";
    g.save(); if (nv) { g.globalAlpha = .55; g.setLineDash([6 * mm, 4 * mm]); }
    G.els.filter(q => q.tipo !== "circ").forEach(q => {
      const [a, b] = P(q.x0, q.y0), W_ = px(q.x1 - q.x0), H_ = px(q.y1 - q.y0); g.fillStyle = cor; g.fillRect(a, b, W_, H_); g.strokeStyle = "#2c3a4e"; g.lineWidth = 1.2 * mm; g.strokeRect(a, b, W_, H_);
      if (q.tipo === "lance") { g.lineWidth = .8 * mm; const ax = Math.abs(q.u[0]) > .5; for (let i = 1; i < q.k; i++) { g.beginPath(); if (ax) { const x = q.x0 + i * G.p; g.moveTo(...P(x, q.y0)); g.lineTo(...P(x, q.y1)); } else { const y = q.y0 + i * G.p; g.moveTo(...P(q.x0, y)); g.lineTo(...P(q.x1, y)); } g.stroke(); }
        if (!nv) { const s0 = [q.cx - q.u[0] * q.comp / 2 * .85, q.cy - q.u[1] * q.comp / 2 * .85], s1 = [q.cx + q.u[0] * q.comp / 2 * .85, q.cy + q.u[1] * q.comp / 2 * .85]; g.strokeStyle = "#D9601A"; g.lineWidth = 1.6 * mm; g.beginPath(); g.moveTo(...P(...s0)); g.lineTo(...P(...s1)); g.stroke(); const [ex, ey] = P(...s1), an = Math.atan2(q.u[1], q.u[0]); g.fillStyle = "#D9601A"; g.beginPath(); g.moveTo(ex, ey); g.lineTo(ex - 9 * mm * Math.cos(an - .45), ey - 9 * mm * Math.sin(an - .45)); g.lineTo(ex - 9 * mm * Math.cos(an + .45), ey - 9 * mm * Math.sin(an + .45)); g.closePath(); g.fill(); const [bx_, by_] = P(...s0); g.beginPath(); g.arc(bx_, by_, 3 * mm, 0, 7); g.fill(); } }
    });
    if (G.circ) { const c = G.circ, [cx, cy] = P(c.cx, c.cy), r = px(c.r); g.fillStyle = cor; g.beginPath(); g.arc(cx, cy, r, 0, 7); g.fill(); g.strokeStyle = "#2c3a4e"; g.lineWidth = 1.2 * mm; g.stroke(); g.lineWidth = .8 * mm; const st = .39; for (let i = 0; i < Math.min(c.k, 16); i++) { const an = c.ang - c.sg * i * st; g.beginPath(); g.moveTo(cx + Math.cos(an) * px(.1), cy + Math.sin(an) * px(.1)); g.lineTo(cx + Math.cos(an) * r, cy + Math.sin(an) * r); g.stroke(); } g.fillStyle = "#2c3a4e"; g.beginPath(); g.arc(cx, cy, px(.1), 0, 7); g.fill(); }
    g.restore();
    const bb = G.els.reduce((o, q) => ({ x0: Math.min(o.x0, q.x0), y0: Math.min(o.y0, q.y0), x1: Math.max(o.x1, q.x1), y1: Math.max(o.y1, q.y1) }), { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 });
    const [lx, ly] = P((bb.x0 + bb.x1) / 2, bb.y1 + .35); g.fillStyle = "#2c3a4e"; g.font = fnt("700", 9.5); g.textAlign = "center"; g.fillText(nv ? "CHEGADA DA ESCADA" : `ESCADA ${ESC_MOD[G.e.modelo].toUpperCase()} · ${G.nD} DEGRAUS`, lx, ly + 4 * mm); g.textAlign = "left";
  }
  function esc3D(G, add, bx, M, grp) {
    const mat = G.e.mat, mt = mat === "madeira" ? M.p_ripado : mat === "concreto" ? M.conc : MAT["#55606d"], est = mat === "concreto" ? M.conc : M.alu, gl = G.e.guarda;
    const tread = (cx, cz, sx, sz, z) => { if (mat === "concreto") bx(sx, z, sz, M.conc, cx, z / 2, cz); else bx(sx, .045, sz, mt, cx, z - .022, cz); };
    const rail = (x0, z0, y0, x1, z1, y1) => { const L = Math.hypot(x1 - x0, z1 - z0, y1 - y0); const g = new THREE.Group(); g.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); const ms = new THREE.Mesh(new THREE.BoxGeometry(L, .04, .04), M.alu); g.add(ms); g.lookAt(x1, y1, z1); ms.rotation.y = Math.PI / 2; grp.add(g); };
    const guarda = (x0, z0, y0, x1, z1, y1) => { // lateral: do ponto 0 ao ponto 1 (pisos), guarda-corpo 1,10 m
      rail(x0, z0, y0 + 1.1, x1, z1, y1 + 1.1);
      const n = Math.max(2, Math.round(Math.hypot(x1 - x0, z1 - z0) / (gl === "vidro" ? .9 : 1.1)));
      for (let i = 0; i <= n; i++) { const t = i / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, y = y0 + (y1 - y0) * t; bx(.04, 1.1, .04, M.alu, x, y + .55, z); }
      if (gl === "vidro") for (let i = 0; i < n; i++) { const t = (i + .5) / n, x = x0 + (x1 - x0) * t, z = z0 + (z1 - z0) * t, y = y0 + (y1 - y0) * t, Lh = Math.hypot(x1 - x0, z1 - z0) / n; const gg = new THREE.Mesh(new THREE.BoxGeometry(Lh * .96, .95, .015), MAT.vidro); gg.position.set(x, y + .55, z); gg.rotation.y = -Math.atan2(z1 - z0, x1 - x0); grp.add(gg); }
      if (gl === "cabo") [.3, .55, .8].forEach(hh => rail(x0, z0, y0 + hh, x1, z1, y1 + hh));
    };
    G.els.forEach(q => {
      if (q.tipo === "patamar") { if (mat === "concreto") bx(q.x1 - q.x0, q.z0, q.y1 - q.y0, M.conc, q.cx, q.z0 / 2, q.cy); else { bx(q.x1 - q.x0, .08, q.y1 - q.y0, mt, q.cx, q.z0 - .04, q.cy); [[q.x0 + .05, q.y0 + .05], [q.x1 - .05, q.y0 + .05], [q.x0 + .05, q.y1 - .05], [q.x1 - .05, q.y1 - .05]].forEach(([x, y]) => bx(.08, q.z0, .08, est, x, q.z0 / 2, y)); } return; }
      if (q.tipo !== "lance") return; const u = q.u, ax = Math.abs(u[0]) > .5, perp = ax ? [0, 1] : [1, 0];
      const st = [q.cx - u[0] * q.comp / 2, q.cy - u[1] * q.comp / 2], ee = (q.z1 - q.z0) / (q.k + 1);
      for (let i = 0; i < q.k; i++) { const c = [st[0] + u[0] * (i + .5) * G.p, st[1] + u[1] * (i + .5) * G.p], z = q.z0 + (i + 1) * ee; tread(c[0], c[1], ax ? G.p + .01 : q.w, ax ? q.w : G.p + .01, z); }
      if (mat !== "concreto") [-1, 1].forEach(sd => { const o = [perp[0] * sd * (q.w / 2 - .03), perp[1] * sd * (q.w / 2 - .03)]; rail(st[0] + o[0], st[1] + o[1], q.z0 + ee - .12, st[0] + u[0] * q.comp + o[0], st[1] + u[1] * q.comp + o[1], q.z1 - .12); });
      [-1, 1].forEach(sd => { const o = [perp[0] * sd * (q.w / 2 - .02), perp[1] * sd * (q.w / 2 - .02)]; guarda(st[0] + o[0], st[1] + o[1], q.z0 + ee, st[0] + u[0] * q.comp + o[0], st[1] + u[1] * q.comp + o[1], q.z1); });
    });
    if (G.circ) { const c = G.circ, st = .39; bx(.14, c.h + 1.1, .14, M.alu, c.cx, (c.h + 1.1) / 2, c.cy); for (let i = 0; i < c.k; i++) { const an = c.ang - c.sg * (c.k - 1 - i) * st, z = (i + 1) * (c.h / c.k); const gg = new THREE.Group(); gg.position.set(c.cx, z, c.cy); gg.rotation.y = -an; const ms = new THREE.Mesh(new THREE.BoxGeometry(c.r, .045, .32), mt); ms.position.x = c.r / 2; ms.castShadow = true; gg.add(ms); const pst = new THREE.Mesh(new THREE.BoxGeometry(.03, 1.0, .03), M.alu); pst.position.set(c.r - .03, .5, 0); gg.add(pst); grp.add(gg); } }
  }

  /* ================= CORTES ================= */
  function definirCorte() {
    const sel = selM || S.mods[0]; if (!sel) return null;
    const az = cam3 ? cam3.az : .8, horiz = Math.abs(Math.cos(az)) >= Math.abs(Math.sin(az));
    const C = caixa(sel), B = bbox(sel.nv), L = T(sel).L, long = horiz ? !sel.rot : !!sel.rot;
    const pos = long ? (horiz ? (C.y0 + C.y1) / 2 + .35 : (C.x0 + C.x1) / 2 + .35) : (horiz ? C.y0 + L * .32 : C.x0 + L * .32);
    const flip = horiz ? Math.cos(az) < 0 : Math.sin(az) > 0;
    const k = { long, flip, l: long ? "A" : "B", lbl: long ? "CORTE AA · LONGITUDINAL" : "CORTE BB · TRANSVERSAL" };
    return Object.assign(k, horiz ? { x0: B.x0 - .8, x1: B.x1 + .8, y0: pos, y1: pos } : { x0: pos, x1: pos, y0: B.y0 - .8, y1: B.y1 + .8 });
  }
  function desenharCorte(g, Wpx, Hpx, k, o) {
    o = o || {}; const mm = o.mm || 1; g.fillStyle = "#fff"; g.fillRect(0, 0, Wpx, Hpx); if (!k) return;
    // linha de corte: se y0==y1 é horizontal em planta (corta por y = const) ⇒ eixo horizontal do desenho = x
    const horiz = Math.abs(k.y0 - k.y1) < 1e-6, cc = horiz ? k.y0 : k.x0;
    const itens = [];
    S.mods.forEach(m => {
      const C = caixa(m), [lo, hi] = horiz ? [C.y0, C.y1] : [C.x0, C.x1]; if (cc <= lo || cc >= hi) return;
      const [h0, h1] = horiz ? [C.x0, C.x1] : [C.y0, C.y1]; itens.push({ m, h0, h1, z0: base(m), H: T(m).H });
    });
    let H0 = 1e9, H1 = -1e9, ZT = 0; itens.forEach(i => { H0 = Math.min(H0, i.h0); H1 = Math.max(H1, i.h1); ZT = Math.max(ZT, i.z0 + i.H); }); if (!itens.length) { g.fillStyle = "#56657a"; g.font = `600 ${14 * mm}px Barlow,Arial`; g.textAlign = "center"; g.fillText("A linha de corte não passa por nenhum container", Wpx / 2, Hpx / 2); g.textAlign = "left"; return; }
    if (S.cfg.cobertura) ZT += .9;
    const mg = 50 * mm, esc = Math.min((Wpx - 2 * mg - 150 * mm) / (H1 - H0 + 1), (Hpx - 2 * mg - 20 * mm) / (ZT + .9)), oxc = Wpx / 2 - 50 * mm * (k.flip ? -1 : 1) - (H0 + H1) / 2 * esc, gy = Hpx - mg - 10 * mm;
    const X = h => { const x = oxc + h * esc; return k.flip ? Wpx - x : x; }, Y = z => gy - z * esc, px = v => v * esc;
    const fnt = (w, s) => `${w} ${s * mm}px 'Barlow Condensed',Arial,sans-serif`;
    // céu / terreno
    const gr = g.createLinearGradient(0, 0, 0, gy); gr.addColorStop(0, "#eaf2f9"); gr.addColorStop(1, "#ffffff"); g.fillStyle = gr; g.fillRect(0, 0, Wpx, gy);
    g.fillStyle = "#cdbb9c"; g.fillRect(0, gy, Wpx, Hpx - gy); g.strokeStyle = "#8b7556"; g.lineWidth = 1 * mm; for (let x = -Hpx; x < Wpx; x += 9 * mm) { g.beginPath(); g.moveTo(x, Hpx); g.lineTo(x + (Hpx - gy), gy); g.stroke(); } g.strokeStyle = "#3d3326"; g.lineWidth = 2.2 * mm; g.beginPath(); g.moveTo(0, gy); g.lineTo(Wpx, gy); g.stroke();
    const hatch = (x, y, w, h) => { g.save(); g.beginPath(); g.rect(Math.min(x, x + w), y, Math.abs(w), h); g.clip(); g.fillStyle = "#1b2a3e"; g.fill(); g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = .8 * mm; for (let t = -h; t < Math.abs(w) + h; t += 4 * mm) { g.beginPath(); g.moveTo(Math.min(x, x + w) + t, y + h); g.lineTo(Math.min(x, x + w) + t + h, y); g.stroke(); } g.restore(); };
    const R = (h0, z0, h1, z1, f, s) => { const a = X(h0), b = X(h1); g.fillStyle = f; g.fillRect(Math.min(a, b), Y(z1), Math.abs(b - a), Y(z0) - Y(z1)); if (s) { g.strokeStyle = s; g.lineWidth = 1 * mm; g.strokeRect(Math.min(a, b), Y(z1), Math.abs(b - a), Y(z0) - Y(z1)); } };
    const niveis = [];
    itens.forEach(({ m, h0, h1, z0, H }) => {
      const L = T(m).L, along = horiz ? !m.rot : !!m.rot; // corte ao longo do comprimento do container?
      const [ucut, vcut] = local(m, horiz ? (h0 + h1) / 2 : cc, horiz ? cc : (h0 + h1) / 2);
      const toH = s => { // coordenada local ao longo do corte → h do desenho
        if (along) { const p = plano(m, s, vcut); return horiz ? p[0] : p[1]; } const p = plano(m, ucut, s); return horiz ? p[0] : p[1]; };
      const zP = z0 + PA, zF = zP + pd(m);
      // sapatas
      [h0, h1].forEach((h, i) => { R(h + (i ? -.6 : 0), -.6, h + (i ? 0 : .6), 0, "#b9b4aa", "#6b665d"); R(h + (i ? -.35 : .05), 0, h + (i ? -.05 : .35), z0, "#a7a199", "#6b665d"); });
      if (along && L > 7) R((h0 + h1) / 2 - .3, -.6, (h0 + h1) / 2 + .3, z0, "#b9b4aa", "#6b665d");
      // fundo (interior visto): parede ao fundo
      const ext = along ? L : W, e1 = along ? eL(m) : EP;
      R(toH(e1) < toH(ext - e1) ? toH(e1) : toH(ext - e1), zP, Math.max(toH(e1), toH(ext - e1)), zF, "#f4f2ee", null);
      // aberturas na parede ao fundo (elevação)
      const fundo = along ? (vcut > W / 2 ? "F" : "T") : (ucut > L / 2 ? "D" : "E");
      S.abs.filter(a => a.mod === m.id && a.face === fundo).forEach(a => { const A = AB[a.t], hh = A.orig ? pd(m) - .05 : A.h; R(toH(a.pos - A.w / 2), zP + A.p, toH(a.pos + A.w / 2), zP + A.p + hh, A.vidro ? "#cfe4f2" : "#d9c3a4", "#3d4b5e"); });
      // móveis vistos
      comps(m).forEach(c => { if (!along && !(ucut > c.u0 && ucut < c.u1)) return; layout(c).pos.forEach(p => { const I = IT[p.id], hh = I.h; if (along) R(toH(p.u0), zP, toH(p.u1), zP + Math.min(hh, pd(m) - .1), "rgba(160,140,115,.55)", "rgba(80,70,55,.6)"); else R(toH(EP + p.v0), zP, toH(EP + p.v1), zP + Math.min(hh, pd(m) - .1), "rgba(160,140,115,.55)", "rgba(80,70,55,.6)"); }); });
      // laje de piso, chassi e teto cortados
      R(toH(0), z0, toH(ext), z0 + .16, "#2e3c50", "#111"); R(toH(e1 * .5), z0 + .16, toH(ext - e1 * .5), zP, "#c8a37a", "#5c4330");
      if (S.cfg.forro !== "nenhum") R(toH(e1), zF, toH(ext - e1), zF + .061, "#e9ecef", "#555");
      R(toH(0), z0 + H - .04, toH(ext), z0 + H, "#2e3c50", "#111");
      // paredes cortadas nas extremidades
      const pc = (s0, s1, faceCortada) => {
        const ab = S.abs.filter(a => a.mod === m.id && a.face === faceCortada && Math.abs(a.pos - (along ? vcut : ucut)) < AB[a.t].w / 2);
        const segZ = ab.length ? [[z0 + .16, zP + AB[ab[0].t].p], [zP + AB[ab[0].t].p + (AB[ab[0].t].orig ? pd(m) : AB[ab[0].t].h), z0 + H - .04]] : [[z0 + .16, z0 + H - .04]];
        segZ.forEach(([za, zb]) => { if (zb - za > .01) { const a = X(toH(s0)), b = X(toH(s1)); hatch(a, Y(zb), b - a, Y(za) - Y(zb)); } });
        if (ab.length) { const A = AB[ab[0].t]; const a = X(toH(s0)), b = X(toH(s1)); g.fillStyle = A.vidro ? "rgba(45,127,184,.5)" : "rgba(160,120,80,.6)"; g.fillRect(Math.min(a, b), Y(zP + A.p + (A.orig ? pd(m) : A.h)), Math.abs(b - a), px(A.orig ? pd(m) : A.h)); }
      };
      if (along) { pc(0, e1, "E"); pc(L - e1, L, "D"); } else { const ct = contatos(m); pc(0, EP, "T"); pc(W - EP, W, "F"); }
      // divisórias cortadas
      if (along) S.parts.filter(p => p.mod === m.id).forEach(p => { const wd = { abrir80: .8, abrir70: .7, correr80: .8, vao: .9, nenhuma: 0 }[p.porta], v0 = clamp(p.pv - wd / 2, EP, W - EP - wd); const naPorta = wd && vcut > v0 && vcut < v0 + wd; const a = X(toH(p.u - .05)), b = X(toH(p.u + .05)); if (naPorta) { g.fillStyle = "#45566c"; g.fillRect(Math.min(a, b), Y(zF), Math.abs(b - a), px(zF - zP - 2.1)); } else { g.fillStyle = "#45566c"; g.fillRect(Math.min(a, b), Y(zF), Math.abs(b - a), px(pd(m))); } });
      niveis.push([zP, `PISO ACABADO +${n2(zP)}`], [zF, `FORRO +${n2(zF)}`]);
      const xm = Math.min(X(h0), X(h1)) - 22 * mm; g.strokeStyle = "#D9601A"; g.beginPath(); g.moveTo(xm, Y(zP)); g.lineTo(xm, Y(zF)); g.stroke(); g.font = fnt("700", 11); g.fillStyle = "#0E1828"; g.save(); g.translate(xm - 4 * mm, (Y(zP) + Y(zF)) / 2); g.rotate(-Math.PI / 2); g.textAlign = "center"; g.fillText(`PÉ-DIREITO ${n2(pd(m))} m`, 0, 0); g.restore();
    });
    { const xl = Math.max(X(H0), X(H1)) + 16 * mm; let ult = 1e9; const vis = {}; niveis.sort((a, b) => a[0] - b[0]).forEach(([z, t]) => { if (vis[t]) return; vis[t] = 1; let yy = Y(z); if (ult - yy < 13 * mm) yy = ult - 13 * mm; ult = yy; g.strokeStyle = "#D9601A"; g.lineWidth = 1 * mm; g.beginPath(); g.moveTo(xl - 10 * mm, Y(z)); g.lineTo(xl + 2 * mm, Y(z)); g.lineTo(xl + 6 * mm, yy); g.stroke(); g.beginPath(); g.moveTo(xl - 4 * mm, Y(z)); g.lineTo(xl, Y(z) - 5 * mm); g.lineTo(xl - 8 * mm, Y(z) - 5 * mm); g.closePath(); g.fillStyle = "#D9601A"; g.fill(); g.fillStyle = "#0E1828"; g.font = fnt("700", 11); g.fillText(t, xl + 9 * mm, yy + 4 * mm); }); }
    if (S.cfg.cobertura) { const zc = Math.max(...itens.map(i => i.z0 + i.H)) + .45; g.fillStyle = "#3c4c62"; g.beginPath(); g.moveTo(X(H0 - .5), Y(zc)); g.lineTo(X(H1 + .5), Y(zc + .25)); g.lineTo(X(H1 + .5), Y(zc + .32)); g.lineTo(X(H0 - .5), Y(zc + .07)); g.closePath(); g.fill(); [H0 - .25, H1 + .25].forEach(h => R(h - .05, 0, h + .05, zc + (h > H0 ? .22 : 0), "#5d6b7c", null)); g.fillStyle = "#0E1828"; g.font = fnt("600", 10); g.fillText("COBERTURA INDEPENDENTE TERMOACÚSTICA", X(H0) + (k.flip ? -230 * mm : 10 * mm), Y(zc + .5)); }
    g.fillStyle = "#0E1828"; g.font = fnt("800", 16); g.fillText(k.lbl, mg * .5, 30 * mm); g.font = fnt("600", 11); g.fillStyle = "#56657a"; g.fillText(`Escala gráfica · níveis em metros · terreno ±0,00 · base +${n2(Z0)}`, mg * .5, 46 * mm);
  }

  /* ================= 3D ================= */
  let ren, cena, camT, cam3 = { az: .75, el: .62, d: 26, alvo: [6, 1.5, 3] }, grupo, raios, mostrarTeto = false, mostrarCob = false, mostrarSup = true, pend3 = false;
  const MAT = {};
  function texOnda(hex) { const c = document.createElement("canvas"); c.width = 256; c.height = 4; const g = c.getContext("2d"), col = new THREE.Color(hex); for (let x = 0; x < 256; x++) { const k = .8 + Math.sin(x / 256 * Math.PI * 2 * 8) * .2; g.fillStyle = `rgb(${col.r * 255 * k | 0},${col.g * 255 * k | 0},${col.b * 255 * k | 0})`; g.fillRect(x, 0, 1, 4); } const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; return t; }
  function texDe(nome, rep) { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); g.fillStyle = pat(g, nome, nome.startsWith("spc") ? 110 : nome === "deck" ? 160 : 210); g.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.encoding = THREE.sRGBEncoding; t.repeat.set(rep, rep); t.anisotropy = 8; return t; }
  function mats() {
    const M = (k, p) => MAT[k] || (MAT[k] = new THREE.MeshStandardMaterial(p));
    const cor = CORES[S.cfg.cor][1];
    if (MAT._cor !== cor) { MAT.casco = new THREE.MeshStandardMaterial({ map: texOnda(cor), metalness: .4, roughness: .45 }); MAT.moldura = new THREE.MeshStandardMaterial({ color: new THREE.Color(cor).multiplyScalar(.7), metalness: .55, roughness: .4 }); MAT._cor = cor; }
    M("parede", { color: 0xf3f1ec, roughness: .95 }); M("gelo", { color: 0xe3e7ea, roughness: .95 }); M("salvia", { color: 0xb9c7b0, roughness: .95 }); M("revest", { color: 0xeef1f2, roughness: .5 });
    M("divisoria", { color: 0xf6f4ef, roughness: .95 }); M("alu", { color: 0x1d2228, metalness: .7, roughness: .3 }); M("chassi", { color: 0x222831, roughness: .8 });
    if (!MAT.vidro) MAT.vidro = new THREE.MeshPhysicalMaterial({ color: 0x9fc6dc, metalness: .1, roughness: .05, transparent: true, opacity: .35, clearcoat: 1 });
    M("porta", { color: 0x9a6a3e, roughness: .6 }); M("forro", { color: 0xfafafa, roughness: 1 });
    M("conc", { color: 0xb8b3aa, roughness: .95 }); M("laranja", { color: 0xF28A1E, roughness: .4 });
    ["spc_claro", "spc_escuro", "porc_cinza", "porc_branco", "cimento", "ceramica", "deck", "ripado", "grama"].forEach(k => { if (!MAT["p_" + k]) MAT["p_" + k] = new THREE.MeshStandardMaterial({ map: texDe(k, k === "grama" ? 40 : 1), roughness: k.startsWith("porc") ? .35 : .8 }); });
    const mv = { "#f3efe8": 0, x: 0 }; ["#f3efe8", "#2b4a6e", "#d9c3a4", "#c9a77e", "#7b8794", "#b06a3c", "#a77a4c", "#ececea", "#dfe3e8", "#ffffff", "#f2f2f2", "#d8e6ec", "#f4f5f6", "#b48a5f", "#2c3c52", "#3f7a3a", "#cfc3b3", "#55606d", "#111111"].forEach(c => { if (!MAT[c]) MAT[c] = new THREE.MeshStandardMaterial({ color: c, roughness: .7 }); });
    return MAT;
  }
  function iniciar3D() {
    const cx = $("#cx-3d");
    ren = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); ren.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    ren.outputEncoding = THREE.sRGBEncoding; ren.toneMapping = THREE.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05; ren.shadowMap.enabled = true; ren.shadowMap.type = THREE.PCFSoftShadowMap;
    cx.appendChild(ren.domElement);
    cena = new THREE.Scene(); cena.background = new THREE.Color(0xdfe9f2); cena.fog = new THREE.Fog(0xdfe9f2, 60, 140);
    camT = new THREE.PerspectiveCamera(40, 1, .1, 400);
    cena.add(new THREE.HemisphereLight(0xf4f8ff, 0x7a6a55, .75));
    const sol = new THREE.DirectionalLight(0xfff1dd, 1.05); sol.position.set(-14, 26, 18); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); const sc = sol.shadow.camera; sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.far = 90; sol.shadow.bias = -.0004; cena.add(sol); cena.add(sol.target); cena.userData.sol = sol;
    raios = new THREE.Raycaster();
    let arr = null, pts = new Map();
    const el = ren.domElement;
    el.addEventListener("pointerdown", e => { el.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); arr = { x: e.clientX, y: e.clientY, b: e.button, mov: 0, az: cam3.az, el: cam3.el, alvo: cam3.alvo.slice(), d: cam3.d, dist: pts.size === 2 ? dist2() : 0 }; });
    const dist2 = () => { const v = [...pts.values()]; return Math.hypot(v[0][0] - v[1][0], v[0][1] - v[1][1]); };
    el.addEventListener("pointermove", e => {
      if (!arr) return; pts.set(e.pointerId, [e.clientX, e.clientY]); const dx = e.clientX - arr.x, dy = e.clientY - arr.y; arr.mov = Math.max(arr.mov, Math.abs(dx) + Math.abs(dy));
      if (pts.size === 2) { const d = dist2(); if (arr.dist) cam3.d = clamp(arr.d * arr.dist / d, 5, 90); }
      else if (arr.b === 2 || e.shiftKey) { const k = cam3.d / 600; cam3.alvo[0] = arr.alvo[0] - (dx * Math.cos(cam3.az) + dy * Math.sin(cam3.az) * 0) * k; cam3.alvo[2] = arr.alvo[2] + dx * Math.sin(cam3.az) * k; cam3.alvo[1] = clamp(arr.alvo[1] + dy * k, 0, 8); }
      else { cam3.az = arr.az - dx * .008; cam3.el = clamp(arr.el + dy * .006, .08, 1.45); }
      posCam(); pedir3D(); desenharCorteTela();
    });
    const fim = e => { pts.delete(e.pointerId); if (arr && arr.mov < 6 && pts.size === 0) clique3D(e); if (!pts.size) arr = null; };
    el.addEventListener("pointerup", fim); el.addEventListener("pointercancel", fim); el.addEventListener("contextmenu", e => e.preventDefault());
    el.addEventListener("wheel", e => { e.preventDefault(); cam3.d = clamp(cam3.d * (1 + Math.sign(e.deltaY) * .1), 5, 90); posCam(); pedir3D(); }, { passive: false });
    new ResizeObserver(() => { const r = cx.getBoundingClientRect(); if (!r.width) return; ren.setSize(r.width, r.height, false); camT.aspect = r.width / r.height; camT.updateProjectionMatrix(); pedir3D(); }).observe(cx);
  }
  function posCam(c = camT, k = cam3) { const [x, y, z] = k.alvo; c.position.set(x + k.d * Math.cos(k.el) * Math.sin(k.az), y + k.d * Math.sin(k.el), z + k.d * Math.cos(k.el) * Math.cos(k.az)); c.lookAt(x, y, z); }
  function centralizar() { if (!S.mods.length) return; const B = bbox(0, true); cam3.alvo = [(B.x0 + B.x1) / 2, 1.4, (B.y0 + B.y1) / 2]; cam3.d = Math.max(14, Math.max(B.x1 - B.x0, B.y1 - B.y0) * 1.55); posCam(); }
  function pedir3D() { if (pend3 || !ren) return; pend3 = true; requestAnimationFrame(() => { pend3 = false; ren.render(cena, camT); }); }
  function montarCena(alvoCena, opc) {
    opc = opc || {}; const M = mats(), G = new THREE.Group(), add = (geo, m, x, y, z, ud, par) => { const ms = new THREE.Mesh(geo, m); ms.position.set(x, y, z); ms.castShadow = ms.receiveShadow = true; if (ud) ms.userData = ud; (par || G).add(ms); return ms; };
    const bx = (w, h, d, m, x, y, z, ud, par) => add(new THREE.BoxGeometry(Math.max(w, .001), Math.max(h, .001), Math.max(d, .001)), m, x, y, z, ud, par);
    const teto = opc.teto != null ? opc.teto : mostrarTeto, cob = opc.cob != null ? opc.cob : mostrarCob, sup = opc.sup != null ? opc.sup : mostrarSup;
    // terreno
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), M.p_grama); chao.rotation.x = -Math.PI / 2; chao.receiveShadow = true; G.add(chao);
    if (S.cliente.loteF && S.cliente.loteP) { const L = lote(), pts = [[L.x0, L.y0], [L.x1, L.y0], [L.x1, L.y1], [L.x0, L.y1], [L.x0, L.y0]].map(p => new THREE.Vector3(p[0], .02, p[1])); G.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineBasicMaterial({ color: 0xb5502a }))); bx(L.x1 - L.x0, .03, 1.6, M.conc, (L.x0 + L.x1) / 2, .015, L.y1 + .8); }
    S.mods.forEach(m => {
      if (m.nv && !sup) return;
      const g = new THREE.Group(), L = T(m).L, H = T(m).H, z0 = base(m), e = eL(m), zp = PA, zf = PA + pd(m);
      g.position.set(m.x + (m.rot ? W : 0), z0, m.y); g.rotation.y = m.rot ? -Math.PI / 2 : 0; G.add(g);
      // local: x=u, z=v, y=altura
      const ud = { mod: m.id };
      // chassi e piso
      bx(L, .16, W, M.chassi, L / 2, .08, W / 2, ud, g);
      if (!m.nv) { [[.3, .3], [L - .3, .3], [.3, W - .3], [L - .3, W - .3]].concat(L > 7 ? [[L / 2, .3], [L / 2, W - .3]] : []).forEach(([u, v]) => bx(.5, z0 + .05, .5, M.conc, u, -z0 / 2 + .02, v, null, g)); }
      comps(m).forEach(c => { bx(c.u1 - c.u0, .03, W - 2 * EP, M["p_" + c.st.piso], (c.u0 + c.u1) / 2, zp - .015, W / 2, Object.assign({ comp: c.i }, ud), g); });
      // paredes
      const cts = contatos(m);
      ["T", "F", "E", "D"].forEach(f => {
        const Lf = comprFace(m, f), th = f === "T" || f === "F" ? EP : e;
        let gaps = S.abs.filter(a => a.mod === m.id && a.face === f).map(a => ({ s0: a.pos - AB[a.t].w / 2, s1: a.pos + AB[a.t].w / 2, z0: zp + AB[a.t].p, z1: zp + AB[a.t].p + (AB[a.t].orig ? pd(m) : AB[a.t].h), a }));
        cts.filter(c => c.f === f && c.integ).forEach(c => gaps.push({ s0: c.s0 + .15, s1: c.s1 - .15, z0: .16, z1: zf, a: null }));
        gaps.sort((a, b) => a.s0 - b.s0);
        const peca = (s0, s1, y0, y1) => { if (s1 - s0 < .005 || y1 - y0 < .005) return; const cl = (s0 + s1) / 2, cy = (y0 + y1) / 2, l = s1 - s0, h = y1 - y0; const lado = PAREDES[ "x" ] ; const inner = M[comps(m)[0] ? "parede" : "parede"]; const ms = [M.casco, M.casco, M.moldura, M.moldura, M.casco, M.casco];
          let geo, x, z; if (f === "T") { geo = new THREE.BoxGeometry(l, h, th); x = cl; z = th / 2; ms[4] = M.parede; } else if (f === "F") { geo = new THREE.BoxGeometry(l, h, th); x = cl; z = W - th / 2; ms[5] = M.parede; } else if (f === "E") { geo = new THREE.BoxGeometry(th, h, l); x = th / 2; z = cl; ms[0] = M.parede; } else { geo = new THREE.BoxGeometry(th, h, l); x = L - th / 2; z = cl; ms[1] = M.parede; }
          if (S.cfg.ved === "nenhum") { const i = ms.indexOf(M.parede); if (i >= 0) ms[i] = M.casco; }
          add(geo, ms, x, cy, z, Object.assign({ face: f }, ud), g); };
        let s = 0; gaps.forEach(gp => { if (gp.s0 > s) peca(s, gp.s0, .16, H - .04); peca(gp.s0, gp.s1, .16, gp.z0); peca(gp.s0, gp.s1, gp.z1, H - .04); s = Math.max(s, gp.s1); }); if (s < Lf) peca(s, Lf, .16, H - .04);
        gaps.forEach(gp => { if (!gp.a) { bx(f === "E" || f === "D" ? th : gp.s1 - gp.s0, .25, f === "E" || f === "D" ? gp.s1 - gp.s0 : th, M.laranja, f === "E" ? th / 2 : f === "D" ? L - th / 2 : (gp.s0 + gp.s1) / 2, zf + .12, f === "T" ? th / 2 : f === "F" ? W - th / 2 : (gp.s0 + gp.s1) / 2, null, g); return; } esquadria(gp, f, th, L, g, bx, M, m); });
      });
      // divisórias
      S.parts.filter(p => p.mod === m.id).forEach(p => { const wd = { abrir80: .8, abrir70: .7, correr80: .8, vao: .9, nenhuma: 0 }[p.porta], v0 = clamp(p.pv - wd / 2, EP, W - EP - wd), v1 = v0 + wd; const h = pd(m), y = zp + h / 2;
        if (wd) { bx(.1, h, v0 - EP, M.divisoria, p.u, y, (EP + v0) / 2, ud, g); bx(.1, h, W - EP - v1, M.divisoria, p.u, y, (v1 + W - EP) / 2, ud, g); bx(.1, h - 2.1, wd, M.divisoria, p.u, zp + 2.1 + (h - 2.1) / 2, (v0 + v1) / 2, ud, g); if (p.porta !== "vao") { const fl = bx(.04, 2.08, wd - .02, M.porta, p.u, zp + 1.04, (v0 + v1) / 2, ud, g); if (p.porta.startsWith("abrir")) { fl.geometry.translate(0, 0, (wd - .02) / 2); fl.position.z = v0 + .01; fl.rotation.y = -(p.lado || 1) * .9; } } }
        else bx(.1, h, W - 2 * EP, M.divisoria, p.u, y, W / 2, ud, g); });
      // forro e teto
      if (teto) { if (S.cfg.forro !== "nenhum") bx(L - 2 * e, .06, W - 2 * EP, M.forro, L / 2, zf + .03, W / 2, ud, g); bx(L, .05, W, M.casco, L / 2, H - .025, W / 2, ud, g); }
      // molduras (postes e longarinas)
      [[0, 0], [L, 0], [0, W], [L, W]].forEach(([u, v]) => bx(.17, H, .17, M.moldura, clamp(u, .085, L - .085), H / 2, clamp(v, .085, W - .085), ud, g));
      [[.08], [H - .08]].forEach(([y]) => { bx(L, .15, .15, M.moldura, L / 2, y, .075, ud, g); bx(L, .15, .15, M.moldura, L / 2, y, W - .075, ud, g); bx(.15, .15, W, M.moldura, .075, y, W / 2, ud, g); bx(.15, .15, W, M.moldura, L - .075, y, W / 2, ud, g); });
      if (S.cfg.ripado && !m.nv) { const x0 = L * .62, x1 = L - .4; for (let x = x0; x < x1; x += .09) bx(.045, 2.4, .05, M.p_ripado, x, zp + 1.2, W + .04, null, g); }
      // móveis
      comps(m).forEach(c => layout(c).pos.forEach(p => movel3D(p, c, g, bx, M, m)));
      if (m.nv) { const gc = new THREE.Group(); bx(L, 1.1, .04, M.vidro, L / 2, H + .55, W - .02, null, g); bx(L, .05, .05, M.alu, L / 2, H + 1.1, W - .02, null, g); }
    });
    // deck
    const t = S.mods.filter(m => !m.nv);
    if (S.cfg.deck && t.length) { let x0 = 1e9, x1 = -1e9, y1 = -1e9; t.forEach(m => { const C = caixa(m); x0 = Math.min(x0, C.x0); x1 = Math.max(x1, C.x1); y1 = Math.max(y1, C.y1); }); bx(x1 - x0, .12, S.cfg.deck, M.p_deck, (x0 + x1) / 2, Z0 + .08, y1 + S.cfg.deck / 2); M.p_deck.map.repeat.set((x1 - x0) / 2, S.cfg.deck / 2);
      if (S.cfg.pergolado) { const hp = Z0 + 2.75; [[x0 + .1, y1 + S.cfg.deck - .1], [x1 - .1, y1 + S.cfg.deck - .1]].forEach(([x, z]) => bx(.12, hp, .12, M.p_ripado, x, hp / 2, z)); bx(x1 - x0, .15, .08, M.p_ripado, (x0 + x1) / 2, hp, y1 + S.cfg.deck - .1); for (let x = x0 + .2; x < x1; x += .45) bx(.05, .12, S.cfg.deck, M.p_ripado, x, hp + .12, y1 + S.cfg.deck / 2); } }
    // escada
    const G_ = escGeo(); if (G_ && sup) esc3D(G_, add, bx, M, G);
    // cobertura
    if (cob && S.mods.length) { const B = bbox(); let zt = 0; S.mods.forEach(m => zt = Math.max(zt, base(m) + T(m).H)); const xs = S.mods.map(caixa); const x0 = Math.min(...xs.map(c => c.x0)) - .5, x1 = Math.max(...xs.map(c => c.x1)) + .5, y0 = Math.min(...xs.map(c => c.y0)) - .5, y1 = Math.max(...xs.map(c => c.y1)) + .5; const r = bx(x1 - x0, .08, y1 - y0, M.moldura, (x0 + x1) / 2, zt + .5, (y0 + y1) / 2); r.rotation.x = .05; [[x0 + .2, y0 + .2], [x1 - .2, y0 + .2], [x0 + .2, y1 - .2], [x1 - .2, y1 - .2]].forEach(([x, z]) => bx(.1, zt + .5, .1, M.alu, x, (zt + .5) / 2, z)); }
    // totem da marca (padrão Bruce Containers: emblema, marca, slogan, assinatura grande)
    if (t.length) { const C = caixa(t[0]), tx = C.x0 - 1.2, tz = C.y1 + (S.cfg.deck || 0) + 1.1; totem3D(tx, tz, bx, M, G); }
    alvoCena.add(G); return G;
  }
  const IMG = {}; ["emblema.svg", "assinatura-branca.png"].forEach(n => { const i = new Image(); i.onload = () => { IMG[n] = i; TOT = null; if (cena) refazer3D(); }; i.src = "img/" + n; });
  let TOT = null;
  function texTotem() {
    if (TOT) return TOT; const c = document.createElement("canvas"); c.width = 512; c.height = 1280; const g = c.getContext("2d");
    const gr = g.createLinearGradient(0, 0, 0, 1280); gr.addColorStop(0, "#14243a"); gr.addColorStop(1, "#0a1422"); g.fillStyle = gr; g.fillRect(0, 0, 512, 1280);
    g.fillStyle = "#F28A1E"; g.fillRect(0, 0, 512, 14); g.fillRect(0, 1266, 512, 14); g.fillRect(36, 600, 440, 5);
    if (IMG["emblema.svg"]) g.drawImage(IMG["emblema.svg"], 76, 90, 360, 264);
    g.textAlign = "center"; g.fillStyle = "#fff"; g.font = "800 128px 'Barlow Condensed','Arial Narrow',Arial,sans-serif"; g.shadowColor = "rgba(0,0,0,.6)"; g.shadowBlur = 14; g.fillText("BRUCE", 256, 470); g.shadowBlur = 0;
    g.fillStyle = "#F28A1E"; g.font = "600 40px 'Barlow Condensed','Arial Narrow',Arial,sans-serif"; g.fillText("C O N T A I N E R S", 256, 530);
    g.fillStyle = "#C9D3DF"; g.font = "italic 500 36px 'Barlow',Arial,sans-serif"; g.fillText("Do aço ao seu lar.", 256, 575);
    if (IMG["assinatura-branca.png"]) { const im = IMG["assinatura-branca.png"], w = 440, h = w * im.height / im.width; g.drawImage(im, 36, 650 + (300 - h) / 2, w, h); }
    g.fillStyle = "#fff"; g.font = "700 50px 'Barlow Condensed','Arial Narrow',Arial,sans-serif"; g.fillText("Eng. Bruce Flôres", 256, 1030); g.fillStyle = "#C9D3DF"; g.font = "500 34px 'Barlow',Arial,sans-serif"; g.fillText("Engenheiro Civil", 256, 1080);
    g.fillStyle = "#F28A1E"; g.font = "700 30px 'Barlow Condensed','Arial Narrow',Arial,sans-serif"; g.fillText("www.brucecontainers.com.br", 256, 1180);
    const tx = new THREE.CanvasTexture(c); tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 8; TOT = new THREE.MeshStandardMaterial({ map: tx, roughness: .45, metalness: .1, emissive: 0xffffff, emissiveMap: tx, emissiveIntensity: .18 }); return TOT;
  }
  function totem3D(x, z, bx, M, G) {
    const H = 2.4, Wt = .96, D = .22, corpo = new THREE.MeshStandardMaterial({ color: 0x0d192a, metalness: .55, roughness: .35 });
    bx(Wt + .5, .12, D + .5, M.conc, x, .06, z); bx(Wt + .3, .1, D + .3, corpo, x, .17, z);
    const ms = [corpo, corpo, corpo, corpo, texTotem(), corpo]; const b = new THREE.Mesh(new THREE.BoxGeometry(Wt, H, D), ms); b.position.set(x, .22 + H / 2, z); b.castShadow = b.receiveShadow = true; G.add(b);
    [-1, 1].forEach(sd => bx(.035, H, D + .02, M.laranja, x + sd * (Wt / 2 + .012), .22 + H / 2, z));
    bx(Wt + .08, .05, D + .1, M.laranja, x, .22 + H + .025, z);
    const luz = new THREE.PointLight(0xffc98a, .5, 3.5); luz.position.set(x, .5, z + .7); G.add(luz);
  }
  function esquadria(gp, f, th, L, g, bx, M, m) {
    const A = AB[gp.a.t], l = gp.s1 - gp.s0, h = gp.z1 - gp.z0, cy = (gp.z0 + gp.z1) / 2, cl = (gp.s0 + gp.s1) / 2, lado = f === "E" || f === "D";
    const pos = d => lado ? [f === "E" ? d : L - d, cy, cl] : [cl, cy, f === "T" ? d : W - d];
    const dim = (a, b, c) => lado ? [c, b, a] : [a, b, c];
    const ud = { mod: m.id, face: f };
    // requadro
    [[l + .1, .05, .1, 0, h / 2 + .025], [l + .1, .05, .1, 0, -h / 2 - .025]].forEach(([a, b, c, _, dy]) => { const p = pos(th / 2); bx(...dim(a, b, c), M.alu, p[0], p[1] + dy, p[2], ud, g); });
    [-1, 1].forEach(s => { const p = pos(th / 2); const off = s * (l / 2 + .025); bx(...dim(.05, h, .1), M.alu, lado ? p[0] : p[0] + off, p[1], lado ? p[2] + off : p[2], ud, g); });
    if (A.vidro) { const p = pos(th / 2); bx(...dim(l, h, .02), MAT.vidro, ...p, ud, g); const nm = Math.max(1, Math.round(l / 1)); for (let i = 1; i < nm; i++) { const off = -l / 2 + i * l / nm; bx(...dim(.04, h, .05), M.alu, lado ? p[0] : p[0] + off, p[1], lado ? p[2] + off : p[2], ud, g); } }
    else if (A.orig) { const p = pos(.03); bx(...dim(l, h, .04), M.casco, ...p, ud, g); }
    else { const p = pos(th * .5); bx(...dim(l - .02, h - .02, .04), M.porta, ...p, ud, g); }
  }
  function movel3D(p, c, g, bx, M, m) {
    const I = IT[p.id], zp = PA, a = p.a, d = p.v1 - p.v0, cu = p.u0 + a / 2, cv = EP + (p.v0 + p.v1) / 2, h = Math.min(I.h, pd(m) - .1);
    const cor = { cama_casal: "#f3efe8", cama_solt: "#f3efe8", roupeiro: "#d9c3a4", criado: "#c9a77e", rack: "#c9a77e", estante: "#c9a77e", prateleira: "#c9a77e", sofa: "#7b8794", poltrona: "#b06a3c", mesa: "#a77a4c", bancada: "#ececea", geladeira: "#dfe3e8", vaso: "#ffffff", lavatorio: "#f2f2f2", box: "#d8e6ec", tanque: "#f2f2f2", maquina: "#f4f5f6", escrivaninha: "#b48a5f", balcao: "#2c3c52", planta: "#3f7a3a" }[p.id] || "#cfc3b3";
    if (p.id === "box") { bx(a, .04, d, MAT["#d8e6ec"], cu, zp + .02, cv, null, g); bx(.02, 1.95, d, MAT.vidro, p.ld === "T" ? p.u0 + a : p.u0, zp + 1, cv, null, g); return; }
    if (p.id === "mesa") { bx(a - .6, .05, d - .2, MAT["#a77a4c"], cu, zp + .74, cv, null, g); [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([s, t]) => bx(.05, .72, .05, MAT["#111111"], cu + s * (a / 2 - .38), zp + .36, cv + t * (d / 2 - .16), null, g)); [-1, 1].forEach(s => bx(.4, .45, .4, MAT["#cfc3b3"], cu + s * (a / 2 - .14), zp + .225, cv, null, g)); return; }
    if (p.id === "planta") { bx(.3, .35, .3, MAT["#55606d"], cu, zp + .17, cv, null, g); const s = new THREE.Mesh(new THREE.SphereGeometry(.32, 12, 10), MAT["#3f7a3a"]); s.position.set(cu, zp + .75, cv); s.castShadow = true; g.add(s); return; }
    if (p.id === "cama_casal" || p.id === "cama_solt") { bx(a, .35, d, MAT["#c9a77e"], cu, zp + .175, cv, null, g); bx(a - .05, .2, d - .05, MAT["#f3efe8"], cu, zp + .45, cv, null, g); bx(a * .45, .05, d - .04, MAT["#2b4a6e"], p.u0 + a * .76, zp + .57, cv, null, g); bx(.08, .9, d, MAT["#c9a77e"], p.u0 + .04, zp + .45, cv, null, g); return; }
    if (p.id === "sofa") { bx(a, .42, d, MAT["#7b8794"], cu, zp + .21, cv, null, g); const vb = p.ld === "T" ? EP + p.v0 + .1 : EP + p.v1 - .1; bx(a, .45, .2, MAT["#7b8794"], cu, zp + .62, vb, null, g); return; }
    bx(a, h, d, MAT[cor] || MAT["#cfc3b3"], cu, zp + h / 2, cv, null, g);
    if (p.id === "rack") bx(a * .7, .6, .04, MAT["#111111"], cu, zp + 1.15, p.ld === "T" ? EP + p.v0 + .03 : EP + p.v1 - .03, null, g);
  }
  function refazer3D() { if (!cena) return; if (grupo) { cena.remove(grupo); grupo.traverse(o => { if (o.geometry) o.geometry.dispose(); }); } grupo = montarCena(cena); const B = bbox(0); const sol = cena.userData.sol; sol.target.position.set((B.x0 + B.x1) / 2, 0, (B.y0 + B.y1) / 2); sol.position.set(sol.target.position.x - 14, 26, sol.target.position.z + 18); pedir3D(); }
  function clique3D(e) {
    const r = ren.domElement.getBoundingClientRect(), v = new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    raios.setFromCamera(v, camT); const hit = raios.intersectObjects(grupo.children, true).find(h => h.object.userData && h.object.userData.mod); if (!hit) return;
    const m = S.mods.find(x => x.id === hit.object.userData.mod); if (!m) return;
    const p = hit.point, [u, vv] = local(m, p.x, p.z);
    if (modo && hit.object.userData.face) { colocarAbertura(m, hit.object.userData.face, u, vv); return; }
    selM = m; selC = null; const c = comps(m).find(c => u > c.u0 && u < c.u1); if (c && aba === "amb") selC = { m, i: c.i }; tudoLeve();
  }

  /* ================= UI ================= */
  let selM = null, selC = null, selP = null, modo = null, aba = "cont", nvP = 0, vista = null, arrasto = null;
  const toast = t => { const el = $("#eb-toast"); el.textContent = t; el.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("on"), 2600); };
  function colocarAbertura(m, f, u, v) {
    const A = AB[modo]; if (!A) return; if (A.orig && (f === "T" || f === "F")) return toast("As portas originais ficam nas pontas do container.");
    const pos = f === "T" || f === "F" ? u : v, Lf = comprFace(m, f), p = clamp(pos, .3 + A.w / 2, Lf - .3 - A.w / 2);
    if (Lf < A.w + .6) return toast("Essa abertura não cabe nessa parede.");
    if (m.nv && A.porta && !A.vidro && false) return;
    marcar(); S.abs.push({ id: gid("A"), mod: m.id, face: f, pos: +p.toFixed(2), t: modo }); toast(A.n + " colocada."); tudo();
  }
  function arranjo(tp) {
    marcar(); const L = T({ tipo: "40HC" }).L; S.mods = []; S.abs = []; S.parts = []; S.comps = {}; S.integ = {};
    const add = (tipo, x, y, rot, nv) => { const m = { id: gid("M"), tipo, x, y, rot: rot || 0, nv: nv || 0 }; S.mods.push(m); return m; };
    const t = selTipo;
    if (tp === "1") add(t, 0, 0);
    if (tp === "2") { const a = add(t, 0, 0), b = add(t, 0, W); S.integ[[a.id, b.id].sort().join("|")] = true; }
    if (tp === "3") { const a = add(t, 0, 0), b = add(t, 0, W), c = add(t, 0, 2 * W); S.integ[[a.id, b.id].sort().join("|")] = true; S.integ[[b.id, c.id].sort().join("|")] = true; }
    if (tp === "L") { add(t, 0, 0); add(t, T({ tipo: t }).L - W, W, 1); }
    if (tp === "sob") { add(t, 0, 0); add(t, 0, 0, 0, 1); }
    if (tp === "sob2") { const a = add(t, 0, 0), b = add(t, 0, W); S.integ[[a.id, b.id].sort().join("|")] = true; add(t, 0, W / 2 + .0, 0, 1).y = 0; }
    nomes(); exemplo(); const up = S.mods.find(m => m.nv); S.cfg.esc = up ? { modelo: "L", mod: up.id, face: "E", pos: 1.2, sent: 1, mat: "metal", guarda: "vidro", larg: .9 } : null; selM = S.mods[0]; centralizar(); tudo();
  }
  function nomes() { S.mods.forEach((m, i) => m.nome = "C" + (i + 1)); }
  function livre(m, f) { const op = { T: "F", F: "T", E: "D", D: "E" }; const c = contatos(m); return c.some(x => x.f === f) ? op[f] : f; }
  function exemplo() {
    // sugestão inicial elegante (o cliente altera tudo)
    S.mods.forEach((m, i) => {
      const L = T(m).L;
      if (L > 7) {
        if (!m.nv && i === 0) { S.parts.push({ id: gid("P"), mod: m.id, u: 3.7, t: "dw", porta: "abrir80", pv: 1.75 }, { id: gid("P"), mod: m.id, u: 5.8, t: "ru", porta: "abrir70", pv: 1.75 }); S.comps[m.id] = [{ um: 1.8, a: "q_casal", piso: "spc_claro", par: "branco", it: null }, { um: 4.75, a: "banheiro", piso: "ceramica", par: "revest", it: null }, { um: 8.6, a: "sala_coz", piso: "spc_claro", par: "branco", it: null }]; S.abs.push({ id: gid("A"), mod: m.id, face: livre(m, "F"), pos: 8.8, t: "pano300" }, { id: gid("A"), mod: m.id, face: livre(m, "F"), pos: 1.8, t: "jan150" }, { id: gid("A"), mod: m.id, face: livre(m, "T"), pos: 4.75, t: "maxim60" }, { id: gid("A"), mod: m.id, face: livre(m, "F"), pos: 6.4, t: "porta90" }); }
        else { S.parts.push({ id: gid("P"), mod: m.id, u: 3.2, t: "dw", porta: "abrir80", pv: .7 }); S.comps[m.id] = [{ um: 1.6, a: "q_solt", piso: "spc_claro", par: "branco", it: null }, { um: 7, a: m.nv ? "escritorio" : "sala", piso: "spc_claro", par: "branco", it: null }]; S.abs.push({ id: gid("A"), mod: m.id, face: livre(m, m.nv ? "F" : "T"), pos: 1.6, t: "jan120" }); if (m.nv) S.abs.push({ id: gid("A"), mod: m.id, face: "F", pos: 7, t: "pano300" }, { id: gid("A"), mod: m.id, face: "E", pos: 1.2, t: "porta90" }); }
      } else { S.parts.push({ id: gid("P"), mod: m.id, u: 4.4, t: "ru", porta: "abrir70", pv: 1.6 }); S.comps[m.id] = [{ um: 2, a: i ? "q_casal" : "sala_coz", piso: "spc_claro", par: "branco", it: null }, { um: 5, a: "banheiro", piso: "ceramica", par: "revest", it: null }]; if (!m.nv) S.abs.push({ id: gid("A"), mod: m.id, face: livre(m, "F"), pos: 2.2, t: "correr200" }); S.abs.push({ id: gid("A"), mod: m.id, face: livre(m, "T"), pos: 5.1, t: "maxim60" }); }
    });
  }
  let selTipo = "40HC";
  const ico = { "1": "M4 12h32v10H4z", "2": "M4 8h32v9H4zM4 17h32v9H4z", "3": "M4 4h32v8H4zM4 12h32v8H4zM4 20h32v8H4z", "L": "M4 6h32v9H4zM27 15h9v16h-9z", "sob": "M4 16h32v10H4zM4 6h32v10H4z", "sob2": "M4 18h32v9H4zM4 9h32v9H4z" };
  function painel() {
    const p = $("#eb-painel"); let h = "";
    if (aba === "cont") {
      h += `<h3>Tipo de container</h3><div class="eb-gr">${Object.entries(TIPOS).map(([k, t]) => `<button type="button" class="eb-item ${selTipo === k ? "on" : ""}" data-tipo="${k}"><b>${t.n}</b><small>${n2(t.L)} × 2,44 m · pé-direito ≈ ${n2(t.iH - .091)} m</small></button>`).join("")}</div>`;
      h += `<h3>Montar arrastando</h3><p class="eb-p">Arraste um tipo de container até a planta. Para o sobrado, escolha <b>Superior</b> e solte por cima do térreo. No celular, toque no tipo e depois na planta.</p><div class="eb-linha"><button type="button" class="eb-bt ${nvP === 0 ? "eb-on" : ""}" data-nvp="0">Soltar no Térreo</button><button type="button" class="eb-bt ${nvP === 1 ? "eb-on" : ""}" data-nvp="1">Soltar no Superior</button></div>`;
      h += `<h3>Arranjos prontos</h3><div class="eb-gr3">${[["1", "1 container"], ["2", "2 lado a lado"], ["3", "3 lado a lado"], ["L", "Planta em L"], ["sob", "Sobrado"], ["sob2", "Sobrado amplo"]].map(([k, n]) => `<button type="button" class="eb-item" data-arr="${k}"><svg viewBox="0 0 40 32"><path d="${ico[k]}" fill="#24344A" stroke="#F28A1E" stroke-width="1.2"/></svg><small>${n}</small></button>`).join("")}</div>`;
      h += `<h3>Container selecionado</h3>`;
      if (selM) { h += `<p class="eb-p"><b>${selM.nome}</b> · ${T(selM).n} · ${selM.nv ? "pavimento superior" : "térreo"}</p>
        <label class="eb-lab">Trocar o tipo</label><select class="eb-sel" id="s-tipo">${Object.entries(TIPOS).map(([k, t]) => `<option value="${k}" ${selM.tipo === k ? "selected" : ""}>${t.n}</option>`).join("")}</select>
        <div class="eb-linha"><button type="button" class="eb-bt" data-mv="-1,0">◀</button><button type="button" class="eb-bt" data-mv="0,-1">▲</button><button type="button" class="eb-bt" data-mv="0,1">▼</button><button type="button" class="eb-bt" data-mv="1,0">▶</button></div>
        <div class="eb-linha"><button type="button" class="eb-bt" id="b-girar">Girar 90°</button><button type="button" class="eb-bt" id="b-nivel">${selM.nv ? "Descer ao térreo" : "Subir (sobrado)"}</button></div>
        <div class="eb-linha"><button type="button" class="eb-bt" id="b-dup">Duplicar</button><button type="button" class="eb-bt" id="b-rem">Remover</button></div>`;
        const cts = contatos(selM).filter(c => (c.f === "T" || c.f === "F") && (c.g === "T" || c.g === "F"));
        cts.forEach(c => { h += `<label class="eb-chk"><input type="checkbox" data-integ="${c.o.id}" ${c.integ ? "checked" : ""}> Integrar com ${c.o.nome} (abre a parede com viga de reforço)</label>`; });
      } else h += `<p class="eb-p">Toque em um container na planta ou na maquete.</p>`;
      h += `<button type="button" class="eb-bt eb-larg" id="b-add">+ Adicionar container (${S.mods.length}/4)</button>`;
    }
    if (aba === "esc") {
      const ups = S.mods.filter(m => m.nv);
      if (!ups.length) h += `<h3>Escada</h3><p class="eb-p">Primeiro monte o sobrado: na aba <b>Containers</b>, escolha <b>Soltar no Superior</b> e arraste um container para cima do térreo (ou use o arranjo pronto "Sobrado").</p>`;
      else { const e = escCfg(), G = escGeo();
        h += `<h3>Modelo da escada</h3><div class="eb-gr">${Object.entries(ESC_MOD).map(([k, nm]) => `<button type="button" class="eb-item ${e.modelo === k ? "on" : ""}" data-esm="${k}"><svg viewBox="0 0 40 30">${svgEsc(k)}</svg><b>${nm}</b></button>`).join("")}</div>`;
        if (ups.length > 1) h += `<label class="eb-lab">Container de chegada</label><select class="eb-sel" id="s-escmod">${ups.map(m => `<option value="${m.id}" ${G.m === m ? "selected" : ""}>${m.nome} · ${T(m).n}</option>`).join("")}</select>`;
        h += `<label class="eb-lab">Lado do container (${G.m.nome})</label><div class="eb-linha">${[["F", "Frente"], ["T", "Fundos"], ["E", "Esquerda"], ["D", "Direita"]].map(([k, nm]) => `<button type="button" class="eb-bt ${G.f === k ? "eb-on" : ""}" data-esf="${k}">${nm}</button>`).join("")}</div>
        <label class="eb-lab">Posição ao longo da parede</label><div class="eb-linha"><button type="button" class="eb-bt" data-esp="-0.5">◀◀</button><button type="button" class="eb-bt" data-esp="-0.1">◀</button><button type="button" class="eb-bt" data-esp="0.1">▶</button><button type="button" class="eb-bt" data-esp="0.5">▶▶</button></div>
        <div class="eb-linha"><button type="button" class="eb-bt" id="b-essent">Inverter o sentido</button><button type="button" class="eb-bt" id="b-esporta">Colocar porta na chegada</button></div><div class="eb-linha"><button type="button" class="eb-bt" id="b-esauto">Posicionar automaticamente (sem colisão)</button></div>
        <label class="eb-lab">Largura útil</label><div class="eb-linha">${[.8, .9, 1, 1.2].map(v => `<button type="button" class="eb-bt ${Math.abs((e.larg || .9) - v) < .01 ? "eb-on" : ""}" data-esl="${v}">${n2(v)} m</button>`).join("")}</div>
        <label class="eb-lab">Material</label><select class="eb-sel" id="s-esmat">${Object.entries(ESC_MAT).map(([k, nm]) => `<option value="${k}" ${e.mat === k ? "selected" : ""}>${nm}</option>`).join("")}</select>
        <label class="eb-lab">Guarda-corpo</label><select class="eb-sel" id="s-esgua">${Object.entries(ESC_GUA).map(([k, nm]) => `<option value="${k}" ${e.guarda === k ? "selected" : ""}>${nm}</option>`).join("")}</select>
        <div class="eb-info">Altura a vencer: <b>${n2(G.h)} m</b> · <b>${G.nD} degraus</b> · espelho <b>${n2(G.ee * 100, 1)} cm</b> · piso <b>28 cm</b> · Blondel 2e + p = <b>${n2(G.blondel)} m</b> (ideal 0,63 a 0,65). Guarda-corpo com 1,10 m (NBR 14718). A estrutura é detalhada no projeto definitivo.</div>`; }
    }
    if (aba === "aber") {
      h += `<h3>Biblioteca de portas e janelas</h3><p class="eb-p">Escolha e toque na parede, na planta ou na maquete 3D. Toque de novo no item para parar.</p><div class="eb-gr">${Object.entries(AB).map(([k, a]) => `<button type="button" class="eb-item ${modo === k ? "on" : ""}" data-ab="${k}"><svg viewBox="0 0 40 30">${svgAb(k)}</svg><b>${a.n.split(" ").slice(0, 3).join(" ")}</b><small>${a.n.split(" ").slice(3).join(" ")}</small></button>`).join("")}</div>`;
      const ls = S.abs.filter(a => selM && a.mod === selM.id);
      if (selM) { h += `<h3>Aberturas de ${selM.nome}</h3>`; h += ls.length ? ls.map(a => `<div class="eb-linha eb-lc"><small class="eb-f2">${AB[a.t].n} · parede ${({ T: "fundos", F: "frente", E: "esquerda", D: "direita" })[a.face]}</small><button type="button" class="eb-bt" data-amv="${a.id},-0.1">◀</button><button type="button" class="eb-bt" data-amv="${a.id},0.1">▶</button>${AB[a.t].porta && !AB[a.t].correr && !AB[a.t].orig ? `<button type="button" class="eb-bt" data-alado="${a.id}">⇆</button>` : ""}<button type="button" class="eb-bt" data-arem="${a.id}">✕</button></div>`).join("") : `<p class="eb-p">Nenhuma abertura neste container.</p>`; }
    }
    if (aba === "amb") {
      h += `<h3>Divisórias de drywall</h3>`;
      if (selM) { h += `<p class="eb-p">Container <b>${selM.nome}</b>. Toque em “Nova divisória” e depois no ponto da planta onde ela fica.</p><div class="eb-linha"><button type="button" class="eb-bt ${modo === "div" ? "eb-on" : ""}" id="b-div">+ Nova divisória</button></div>`;
        S.parts.filter(p => p.mod === selM.id).sort((a, b) => a.u - b.u).forEach(p => { h += `<div class="eb-bloco ${p === selP ? "eb-on" : ""}"><div class="eb-linha eb-lc"><small class="eb-f1">Divisória a ${n2(p.u - eL(selM))} m</small><button type="button" class="eb-bt" data-pmv="${p.id},-0.1">◀</button><button type="button" class="eb-bt" data-pmv="${p.id},0.1">▶</button><button type="button" class="eb-bt" data-prem="${p.id}">✕</button></div><select class="eb-sel" data-pt="${p.id}">${Object.entries(DIV).map(([k, n]) => `<option value="${k}" ${p.t === k ? "selected" : ""}>${n}</option>`).join("")}</select><select class="eb-sel" data-pp="${p.id}">${Object.entries(PDIV).map(([k, n]) => `<option value="${k}" ${p.porta === k ? "selected" : ""}>${n}</option>`).join("")}</select><div class="eb-linha eb-m0"><button type="button" class="eb-bt" data-ppv="${p.id},-0.1">Porta ▲</button><button type="button" class="eb-bt" data-ppv="${p.id},0.1">Porta ▼</button><button type="button" class="eb-bt" data-plado="${p.id}">Inverter abertura</button></div></div>`; });
      } else h += `<p class="eb-p">Selecione um container.</p>`;
      h += `<h3>Ambiente selecionado</h3>`;
      const c = selC && comps(selC.m)[selC.i];
      if (c) { const ly = layout(c); h += `<p class="eb-p">${selC.m.nome} · ${n2(c.u1 - c.u0)} × ${n2(W - 2 * EP)} m · <b>${n2((c.u1 - c.u0) * (W - 2 * EP))} m²</b></p><div class="eb-gr">${Object.entries(AMB).map(([k, a]) => `<button type="button" class="eb-item ${c.st.a === k ? "on" : ""}" data-amb="${k}"><b>${a.n}</b></button>`).join("")}</div><h3>Móveis e equipamentos</h3>${Object.keys(IT).filter(k => AMB[c.st.a].it.includes(k) || itensDe(c).includes(k) || ["planta", "poltrona", "estante", "criado", "mesa", "escrivaninha", "rack"].includes(k) || (["banheiro", "lavabo", "lavanderia"].includes(c.st.a) && IT[k].hid)).map(k => `<label class="eb-chk"><input type="checkbox" data-it="${k}" ${itensDe(c).includes(k) ? "checked" : ""}> ${IT[k].n}${ly.fora.includes(k) ? ' <small class="eb-amar">(não coube)</small>' : ""}</label>`).join("")}`; }
      else h += `<p class="eb-p">Toque em um ambiente na planta para escolher sala, cozinha, quarto, banheiro… e os móveis.</p>`;
    }
    if (aba === "mat") {
      const c = selC && comps(selC.m)[selC.i];
      h += `<h3>Piso e paredes do ambiente</h3>`;
      if (c) { h += `<p class="eb-p">${AMB[c.st.a].n} · ${selC.m.nome}</p><label class="eb-lab">Piso</label><div class="eb-gr">${Object.entries(PISOS).map(([k, n]) => `<button type="button" class="eb-item ${c.st.piso === k ? "on" : ""}" data-piso="${k}"><b>${n}</b></button>`).join("")}</div><label class="eb-lab">Paredes</label><div class="eb-gr">${Object.entries(PAREDES).map(([k, n]) => `<button type="button" class="eb-item ${c.st.par === k ? "on" : ""}" data-par="${k}"><b>${n}</b></button>`).join("")}</div>`; }
      else h += `<p class="eb-p">Toque em um ambiente na planta.</p>`;
      h += `<h3>Preenchimento interno (isolamento)</h3><select class="eb-sel" id="s-ved">${Object.entries(VED).map(([k, n]) => `<option value="${k}" ${S.cfg.ved === k ? "selected" : ""}>${n}</option>`).join("")}</select><h3>Forro</h3><select class="eb-sel" id="s-forro">${Object.entries(FORROS).map(([k, n]) => `<option value="${k}" ${S.cfg.forro === k ? "selected" : ""}>${n}</option>`).join("")}</select><div class="eb-info">Padrão Bruce Containers: drywall com lã mineral, forro isolado e barreira de vapor, verificação pela NBR 15575 e NBR 15220.</div>`;
    }
    if (aba === "ext") {
      h += `<h3>Cor da fachada</h3><div class="eb-cores">${Object.entries(CORES).map(([k, [n, c]]) => `<button type="button" class="eb-cor ${S.cfg.cor === k ? "on" : ""}" data-cor="${k}" data-bg="${c}" title="${n}"></button>`).join("")}</div><p class="eb-p">${CORES[S.cfg.cor][0]}</p>
      <label class="eb-chk"><input type="checkbox" id="c-ripado" ${S.cfg.ripado ? "checked" : ""}> Ripado de madeira na fachada</label>
      <label class="eb-chk"><input type="checkbox" id="c-cob" ${S.cfg.cobertura ? "checked" : ""}> Cobertura independente termoacústica</label>
      <label class="eb-chk"><input type="checkbox" id="c-perg" ${S.cfg.pergolado ? "checked" : ""}> Pergolado sobre o deck</label>
      <h3>Deck na frente</h3><div class="eb-linha">${[0, 2, 3, 4].map(d => `<button type="button" data-deck="${d}" class="eb-bt ${S.cfg.deck === d ? "eb-on" : ""}">${d ? d + " m" : "Sem deck"}</button>`).join("")}</div>
`;
    }
    p.innerHTML = h; p.querySelectorAll("[data-bg]").forEach(el => el.style.background = el.dataset.bg);
  }
  function svgEsc(k) { const c = '<rect x="2" y="2" width="36" height="9" fill="#24344A"/>', o = 'fill="#F28A1E" stroke="#0D192A" stroke-width=".6"'; return c + ({ reta_front: `<rect x="16" y="11" width="9" height="17" ${o}/>`, reta_lat: `<rect x="4" y="12" width="26" height="7" ${o}/><rect x="30" y="12" width="6" height="7" fill="#ffc46b"/>`, L: `<rect x="22" y="11" width="8" height="10" ${o}/><rect x="22" y="21" width="8" height="7" fill="#ffc46b"/><rect x="6" y="21" width="16" height="7" ${o}/>`, U: `<rect x="14" y="11" width="7" height="11" ${o}/><rect x="22" y="11" width="7" height="11" ${o}/><rect x="14" y="22" width="15" height="6" fill="#ffc46b"/>`, caracol: `<circle cx="20" cy="20" r="8.5" ${o}/><circle cx="20" cy="20" r="1.6" fill="#0D192A"/>` })[k]; }
  function svgAb(k) { const A = AB[k]; const w = A.w / 3 * 34, x = 20 - w / 2, y0 = 27 - (A.p + (A.orig ? 2.4 : A.h)) * 9, hh = (A.orig ? 2.4 : A.h) * 9; return `<rect x="2" y="3" width="36" height="24" fill="#24344A"/><rect x="${x}" y="${y0}" width="${w}" height="${hh}" fill="${A.vidro ? "#8fc3e0" : A.orig ? "#3C5068" : "#a8743f"}" stroke="#F28A1E" stroke-width="1"/>`; }
  function limites() {
    const { er, av } = validar(); $("#eb-limites").innerHTML = `<b>LIMITES TÉCNICOS</b> ${er.length ? `<span class="er">· ${er.length} ajuste(s) necessário(s)</span>` : `<span class="ok">· tudo dentro dos limites</span>`}<ul>${er.map(t => `<li class="er">${t}</li>`).join("")}${av.map(t => `<li class="av">${t}</li>`).join("")}</ul>`;
    return er;
  }
  // planta: tela
  const cvP = () => $("#cv-planta");
  function desenharPlantaTela() {
    const c = cvP(), r = c.getBoundingClientRect(); if (!r.width) return; const dp = Math.min(2, devicePixelRatio || 1);
    if (c.width !== Math.round(r.width * dp)) { c.width = Math.round(r.width * dp); c.height = Math.round(r.height * dp); }
    const g = c.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0);
    const bb = bbox(nvP, true);
    vista = desenharPlanta(g, c.width, c.height, { nv: nvP, hum: true, mm: dp * .95, selM: selM && selM.nv === nvP ? selM : null, selC: selC, selP, bb, corte: definirCorte() });
    vista.dp = dp;
  }
  function desenharCorteTela() {
    const c = $("#cv-corte"), r = c.getBoundingClientRect(); if (!r.width) return; const dp = Math.min(2, devicePixelRatio || 1);
    if (c.width !== Math.round(r.width * dp)) { c.width = Math.round(r.width * dp); c.height = Math.round(r.height * dp); }
    const k = definirCorte(); desenharCorte(c.getContext("2d"), c.width, c.height, k, { mm: dp * .9 }); $("#corte-nome").textContent = k ? k.lbl + " · gira junto com a maquete" : "";
    if (k && (desenharCorteTela.ult !== k.lbl)) { desenharCorteTela.ult = k.lbl; desenharPlantaTela(); }
  }
  function eventosPlanta() {
    const c = cvP();
    const pt = e => { const r = c.getBoundingClientRect(); return vista.toM((e.clientX - r.left) * vista.dp, (e.clientY - r.top) * vista.dp); };
    c.addEventListener("pointerdown", e => {
      if (!vista) return; const [x, y] = pt(e); const mods = S.mods.filter(m => m.nv === nvP);
      const m = mods.find(m => { const B = caixa(m); return x > B.x0 - .2 && x < B.x1 + .2 && y > B.y0 - .2 && y < B.y1 + .2; });
      if (modo === "colocarC") { colocarContainer(selTipo, x, y); modo = null; return; }
      if (modo && modo !== "div" && modo !== "colocarC" && m) { const [u, v] = local(m, x, y), L = T(m).L; const dists = { T: Math.abs(v), F: Math.abs(W - v), E: Math.abs(u), D: Math.abs(L - u) }; const f = Object.keys(dists).sort((a, b) => dists[a] - dists[b])[0]; if (dists[f] < .6) colocarAbertura(m, f, u, v); else toast("Toque perto de uma parede externa."); return; }
      if (modo === "div" && m) { const [u] = local(m, x, y), e1 = eL(m), L = T(m).L; const ex = S.parts.filter(p => p.mod === m.id).map(p => p.u).concat([e1, L - e1]); if (ex.some(q => Math.abs(q - u) < .9)) return toast("Divisórias precisam de pelo menos 0,90 m entre si e das pontas."); marcar(); const p = { id: gid("P"), mod: m.id, u: +u.toFixed(2), t: "dw", porta: "abrir80", pv: 1.2 }; S.parts.push(p); selP = p; modo = null; selM = m; tudo(); return; }
      if (!m) { selM = null; selC = null; selP = null; tudoLeve(); return; }
      selM = m; const [u] = local(m, x, y); const cp = comps(m).find(q => u > q.u0 && u < q.u1); selC = cp ? { m, i: cp.i } : null; selP = S.parts.find(p => p.mod === m.id && Math.abs(p.u - u) < .15) || null;
      if (aba === "cont" || (!cp && aba === "amb")) { arrasto = { m, x, y, x0: m.x, y0: m.y, marc: false }; c.setPointerCapture(e.pointerId); }
      if (cp && aba !== "amb" && aba !== "mat" && aba !== "cont" && aba !== "aber") { aba = "amb"; abas(); }
      tudoLeve();
    });
    c.addEventListener("pointermove", e => { if (!arrasto) return; const [x, y] = pt(e); let nx = arrasto.x0 + x - arrasto.x, ny = arrasto.y0 + y - arrasto.y; const m = arrasto.m; if (!arrasto.marc && Math.hypot(x - arrasto.x, y - arrasto.y) > .1) { marcar(); arrasto.marc = true; }
      const [w, d] = pe(m); S.mods.forEach(o => { if (o === m) return; const B = caixa(o); [[B.x0, 0], [B.x1, 0], [B.x0 - w, 0], [B.x1 - w, 0]].forEach(([vx]) => { if (Math.abs(nx - vx) < .3) nx = vx; }); [[B.y0], [B.y1], [B.y0 - d], [B.y1 - d]].forEach(([vy]) => { if (Math.abs(ny - vy) < .3) ny = vy; }); });
      m.x = +nx.toFixed(2); m.y = +ny.toFixed(2); desenharPlantaTela(); });
    const solta = () => { if (arrasto && arrasto.marc) { tudo(); } arrasto = null; }; c.addEventListener("pointerup", solta); c.addEventListener("pointercancel", solta);
    new ResizeObserver(() => { desenharPlantaTela(); }).observe(c); new ResizeObserver(() => desenharCorteTela()).observe($("#cv-corte"));
  }
  function colocarContainer(tipo, x, y) {
    if (S.mods.length >= 4) return toast("O esboço aceita até 4 containers.");
    const nv = nvP; if (nv && S.mods.filter(m => m.nv).length >= 2) return toast("Máximo de 2 containers no pavimento superior.");
    if (nv && !S.mods.some(m => !m.nv)) return toast("Coloque primeiro um container no térreo.");
    const m = { id: gid("M"), tipo, x: 0, y: 0, rot: 0, nv };
    if (nv) { const baixo = S.mods.filter(o => !o.nv), dist = o => { const C = caixa(o); return Math.hypot(clamp(x, C.x0, C.x1) - x, clamp(y, C.y0, C.y1) - y); }; const alvo = baixo.slice().sort((a, b) => dist(a) - dist(b))[0]; m.rot = alvo.rot; const C = caixa(alvo), [w, dd] = pe(m); if (!m.rot) { m.y = C.y0; m.x = +clamp(x - w / 2, C.x0, Math.max(C.x0, C.x1 - w)).toFixed(2); } else { m.x = C.x0; m.y = +clamp(y - dd / 2, C.y0, Math.max(C.y0, C.y1 - dd)).toFixed(2); } }
    else { const [w, dd] = pe(m); let nx = x - w / 2, ny = y - dd / 2; S.mods.forEach(o => { const B = caixa(o); [B.x0, B.x1, B.x0 - w, B.x1 - w].forEach(v => { if (Math.abs(nx - v) < .6) nx = v; }); [B.y0, B.y1, B.y0 - dd, B.y1 - dd].forEach(v => { if (Math.abs(ny - v) < .6) ny = v; }); }); m.x = +nx.toFixed(2); m.y = +ny.toFixed(2); }
    marcar(); S.mods.push(m); selM = m;
    if (nv) { const e = escCfg(); if (!S.mods.find(q => q.id === e.mod && q.nv) || escColide(escGeo())) { e.mod = e.mod && S.mods.find(q => q.id === e.mod && q.nv) ? e.mod : m.id; escAuto(); } }
    toast(`${TIPOS[tipo].n} colocado no ${nv ? "pavimento superior" : "térreo"}. Arraste na planta para ajustar.`); tudo();
  }
  function arrastoBiblioteca() {
    let fan = null, tipo = null;
    $("#eb-painel").addEventListener("pointerdown", e => {
      const card = e.target.closest("[data-tipo]"); if (!card) return; tipo = card.dataset.tipo;
      if (e.pointerType !== "mouse") { selTipo = tipo; modo = "colocarC"; setTimeout(() => toast(`Agora toque na planta onde fica o container (${nvP ? "pavimento superior" : "térreo"}).`), 50); return; }
      fan = document.createElement("div"); fan.className = "eb-fantasma"; fan.textContent = "＋ " + TIPOS[tipo].n + (nvP ? " · superior" : " · térreo"); document.body.appendChild(fan);
      const mv = ev => { fan.style.left = ev.clientX + 12 + "px"; fan.style.top = ev.clientY + 12 + "px"; };
      const up = ev => { document.removeEventListener("pointermove", mv); document.removeEventListener("pointerup", up); fan.remove(); fan = null; const r = cvP().getBoundingClientRect(); if (vista && ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom) { const [x, y] = vista.toM((ev.clientX - r.left) * vista.dp, (ev.clientY - r.top) * vista.dp); colocarContainer(tipo, x, y); } };
      mv(e); document.addEventListener("pointermove", mv); document.addEventListener("pointerup", up);
    });
  }
  function abas() { $$(".eb-abas button").forEach(b => b.classList.toggle("on", b.dataset.aba === aba)); if (aba !== "aber" && modo && modo !== "div") modo = null; painel(); }
  function tudoLeve() { painel(); desenharPlantaTela(); desenharCorteTela(); limites(); }
  function tudo() { nomes(); if (selM && !S.mods.includes(selM)) selM = S.mods.find(m => m.id === selM.id) || null; if (selP) selP = S.parts.find(p => p.id === selP.id) || null; if (selC) { const m = S.mods.find(x => x.id === selC.m.id); selC = m ? { m, i: selC.i } : null; } if (selC && !comps(selC.m)[selC.i]) selC = null; painel(); desenharPlantaTela(); refazer3D(); desenharCorteTela(); limites(); salvar(); }
  function cliquesPainel() {
    $("#eb-painel").addEventListener("click", e => {
      const b = e.target.closest("button,input"); if (!b) return; const d = b.dataset;
      if (d.tipo) { selTipo = d.tipo; painel(); return; }
      if (d.arr) return arranjo(d.arr);
      if (d.mv && selM) { const [a, c] = d.mv.split(",").map(Number); marcar(); selM.x = +(selM.x + a * .1).toFixed(2); selM.y = +(selM.y + c * .1).toFixed(2); return tudo(); }
      if (b.id === "b-girar" && selM) { marcar(); selM.rot = selM.rot ? 0 : 1; return tudo(); }
      if (b.id === "b-nivel" && selM) { if (!selM.nv && S.mods.filter(m => m.nv).length >= 2) return toast("Máximo de 2 containers no pavimento superior."); marcar(); selM.nv = selM.nv ? 0 : 1; nvP = selM.nv; nivBt(); if (selM.nv) { const e = escCfg(); if (!S.mods.find(q => q.id === e.mod && q.nv)) { e.mod = selM.id; escAuto(); } } return tudo(); }
      if (b.id === "b-dup" && selM) { if (S.mods.length >= 4) return toast("O esboço aceita até 4 containers."); marcar(); const [w, dd] = pe(selM); const m = Object.assign({}, selM, { id: gid("M"), y: selM.y + dd + .02 }); S.mods.push(m); selM = m; return tudo(); }
      if (b.id === "b-rem" && selM) { marcar(); const id = selM.id; S.mods = S.mods.filter(m => m.id !== id); S.abs = S.abs.filter(a => a.mod !== id); S.parts = S.parts.filter(p => p.mod !== id); delete S.comps[id]; if (S.cfg.esc && S.cfg.esc.mod === id) S.cfg.esc.mod = null; selM = S.mods[0] || null; selC = null; return tudo(); }
      if (b.id === "b-add") { if (S.mods.length >= 4) return toast("O esboço aceita até 4 containers."); marcar(); let y = 0; S.mods.filter(m => !m.nv).forEach(m => { const B = caixa(m); y = Math.max(y, B.y1); }); const m = { id: gid("M"), tipo: selTipo, x: 0, y: S.mods.length ? y + 1 : 0, rot: 0, nv: 0 }; S.mods.push(m); selM = m; if (S.mods.length === 1) centralizar(); return tudo(); }
      if (d.integ && selM) { marcar(); const k = [selM.id, d.integ].sort().join("|"); S.integ[k] = b.checked; return tudo(); }
      if (d.ab) { modo = modo === d.ab ? null : d.ab; painel(); if (modo) toast("Agora toque na parede onde ela fica."); return; }
      if (d.nvp != null) { nvP = +d.nvp; nivBt(); desenharPlantaTela(); painel(); return; }
      if (d.esm) { marcar(); escCfg().modelo = d.esm; return tudo(); }
      if (d.esf) { marcar(); const e = escCfg(); e.face = d.esf; e.pos = null; return tudo(); }
      if (d.esp) { const G = escGeo(); if (!G) return; marcar(); escCfg().pos = +clamp(G.s + +d.esp, .45, comprFace(G.m, G.f) - .45).toFixed(2); return tudo(); }
      if (b.id === "b-essent") { marcar(); const e = escCfg(); e.sent = -(e.sent || 1); return tudo(); }
      if (b.id === "b-esporta") { const G = escGeo(); if (!G) return; if (S.abs.some(a => a.mod === G.m.id && a.face === G.f && Math.abs(a.pos - G.s) < 1)) return toast("Já existe uma abertura nesse ponto da parede."); marcar(); S.abs.push({ id: gid("A"), mod: G.m.id, face: G.f, pos: +clamp(G.s, .75, comprFace(G.m, G.f) - .75).toFixed(2), t: "porta90" }); toast("Porta colocada na chegada da escada."); return tudo(); }
      if (d.esl) { marcar(); escCfg().larg = +d.esl; return tudo(); }
      if (b.id === "b-esauto") { marcar(); toast(escAuto() ? "Escada posicionada num lado livre." : "Não achei lado livre: mova o container superior."); return tudo(); }
      if (d.amv) { const [id, dv] = d.amv.split(","); const a = S.abs.find(x => x.id === id); marcar(); const m = S.mods.find(x => x.id === a.mod), A = AB[a.t]; a.pos = +clamp(a.pos + +dv, .3 + A.w / 2, comprFace(m, a.face) - .3 - A.w / 2).toFixed(2); return tudo(); }
      if (d.alado) { const a = S.abs.find(x => x.id === d.alado); marcar(); a.lado = -(a.lado || 1); return tudo(); }
      if (d.arem) { marcar(); S.abs = S.abs.filter(x => x.id !== d.arem); return tudo(); }
      if (b.id === "b-div") { modo = modo === "div" ? null : "div"; painel(); if (modo) toast("Toque na planta, dentro do container, onde fica a divisória."); return; }
      if (d.pmv) { const [id, dv] = d.pmv.split(","); const p = S.parts.find(x => x.id === id), m = S.mods.find(x => x.id === p.mod); const nu = p.u + +dv; const ex = S.parts.filter(q => q.mod === m.id && q !== p).map(q => q.u).concat([eL(m), T(m).L - eL(m)]); if (ex.some(q => Math.abs(q - nu) < .9)) return toast("Limite: 0,90 m entre divisórias."); marcar(); S.comps[m.id] = (S.comps[m.id] || []).map(c => Math.abs(c.um - p.u) < 1.5 ? c : c); p.u = +nu.toFixed(2); selP = p; return tudo(); }
      if (d.prem) { marcar(); S.parts = S.parts.filter(x => x.id !== d.prem); selP = null; return tudo(); }
      if (d.ppv) { const [id, dv] = d.ppv.split(","); const p = S.parts.find(x => x.id === id); marcar(); p.pv = +clamp(p.pv + +dv, .55, W - .55).toFixed(2); return tudo(); }
      if (d.plado) { const p = S.parts.find(x => x.id === d.plado); marcar(); p.lado = -(p.lado || 1); return tudo(); }
      const c = selC && comps(selC.m)[selC.i];
      if (d.amb && c) return setComp(c, { a: d.amb });
      if (d.it && c) { const l = itensDe(c).slice(), i = l.indexOf(d.it); if (b.checked && i < 0) l.push(d.it); if (!b.checked && i >= 0) l.splice(i, 1); return setComp(c, { it: l }); }
      if (d.piso && c) return setComp(c, { piso: d.piso });
      if (d.par && c) return setComp(c, { par: d.par });
      if (d.cor) { marcar(); S.cfg.cor = d.cor; return tudo(); }
      if (b.id === "c-ripado") { marcar(); S.cfg.ripado = b.checked; return tudo(); }
      if (b.id === "c-cob") { marcar(); S.cfg.cobertura = b.checked; mostrarCob = b.checked; $("#b-cob").classList.toggle("on", mostrarCob); return tudo(); }
      if (b.id === "c-perg") { marcar(); S.cfg.pergolado = b.checked; if (b.checked && !S.cfg.deck) S.cfg.deck = 3; return tudo(); }
      if (d.deck != null) { marcar(); S.cfg.deck = +d.deck; return tudo(); }
    });
    $("#eb-painel").addEventListener("change", e => {
      const b = e.target, d = b.dataset;
      if (b.id === "s-tipo" && selM) { marcar(); selM.tipo = b.value; const L = T(selM).L; S.abs = S.abs.filter(a => a.mod !== selM.id || a.pos + AB[a.t].w / 2 < comprFace(selM, a.face) - .3); S.parts = S.parts.filter(p => p.mod !== selM.id || p.u < L - eL(selM) - .9); return tudo(); }
      if (b.id === "s-escmod") { marcar(); const e = escCfg(); e.mod = b.value; e.pos = null; return tudo(); }
      if (b.id === "s-esmat") { marcar(); escCfg().mat = b.value; return tudo(); }
      if (b.id === "s-esgua") { marcar(); escCfg().guarda = b.value; return tudo(); }
      if (b.id === "s-ved") { marcar(); S.cfg.ved = b.value; return tudo(); }
      if (b.id === "s-forro") { marcar(); S.cfg.forro = b.value; return tudo(); }
      if (d.pt) { const p = S.parts.find(x => x.id === d.pt); marcar(); p.t = b.value; return tudo(); }
      if (d.pp) { const p = S.parts.find(x => x.id === d.pp); marcar(); p.porta = b.value; return tudo(); }
    });
  }
  function nivBt() { $$(".eb-jan-planta .eb-nivs button").forEach(b => b.classList.toggle("on", +b.dataset.nv === nvP)); }

  /* ================= INÍCIO ================= */
  function iniciar() {
    $("#f-entrada [name=uf]").innerHTML = `<option value="">—</option>` + UFS.map(u => `<option ${u === "SP" ? "selected" : ""}>${u}</option>`).join("");
    let salvo = null; try { salvo = JSON.parse(localStorage.getItem("bc_esboco") || "null"); } catch (e) { }
    if (salvo && salvo.cliente && salvo.cliente.email) { const f = $("#f-entrada"); ["nome", "email", "cidade", "uf", "loteF", "loteP"].forEach(k => { if (salvo.cliente[k]) f.elements[k].value = salvo.cliente[k]; }); }
    $("#f-entrada").addEventListener("submit", e => {
      e.preventDefault(); const f = e.target, cl = {}; ["nome", "email", "cidade", "uf", "loteF", "loteP"].forEach(k => cl[k] = (f.elements[k].value || "").trim());
      S = salvo && salvo.cliente && salvo.cliente.email === cl.email && salvo.mods && salvo.mods.length ? salvo : novo(); S.cliente = Object.assign(S.cliente || {}, cl);
      $("#eb-entrada").hidden = true; $("#eb-app").hidden = false; $("#eb-cliente").textContent = `${cl.nome} · ${cl.cidade}-${cl.uf}`;
      iniciar3D(); eventosPlanta(); cliquesPainel(); arrastoBiblioteca();
      if (!S.mods.length) arranjo("1"); else { selM = S.mods[0]; centralizar(); tudo(); }
      $("#eb-obs").value = S.obs || "";
      window.BC_avisar && window.BC_avisar("Esboço iniciado - Bruce Containers", `${cl.nome} · ${cl.cidade}-${cl.uf}\n${cl.email}`);
    });
    if (/abrir/.test(location.search)) { $("#eb-abrir").hidden = false; $("#eb-abrir-arq").addEventListener("change", async e => { try { const j = JSON.parse(await e.target.files[0].text()); const st = j.esboco || j; S = st; $("#eb-entrada").hidden = true; $("#eb-app").hidden = false; $("#eb-cliente").textContent = `${(st.ficha && st.ficha.nomeCompleto) || st.cliente.nome} · ${st.cliente.cidade}-${st.cliente.uf}`; iniciar3D(); eventosPlanta(); cliquesPainel(); arrastoBiblioteca(); selM = S.mods[0]; centralizar(); tudo(); $("#eb-obs").value = S.obs || ""; } catch (err) { alert("Arquivo inválido."); } }); }
    $$(".eb-abas button").forEach(b => b.addEventListener("click", () => { aba = b.dataset.aba; abas(); }));
    $$(".eb-jan-planta .eb-nivs button").forEach(b => b.addEventListener("click", () => { nvP = +b.dataset.nv; nivBt(); desenharPlantaTela(); }));
    $("#b-teto").addEventListener("click", e => { mostrarTeto = !mostrarTeto; e.target.classList.toggle("on", !mostrarTeto); refazer3D(); });
    $("#b-cob").addEventListener("click", e => { mostrarCob = !mostrarCob; e.target.classList.toggle("on", mostrarCob); refazer3D(); });
    $("#b-sup").addEventListener("click", e => { mostrarSup = !mostrarSup; e.target.classList.toggle("on", mostrarSup); refazer3D(); });
    $("#b-sup").classList.add("on");
    $("#b-centro").addEventListener("click", () => { centralizar(); pedir3D(); desenharCorteTela(); });
    $("#eb-desfazer").addEventListener("click", desfazer); $("#eb-refazer").addEventListener("click", refazer);
    document.addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); desfazer(); } if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") { e.preventDefault(); refazer(); } if (e.key === "Escape") { modo = null; painel(); } });
    $("#eb-ajuda").addEventListener("click", () => $("#eb-ajuda-m").hidden = false); $$("[data-fechar]").forEach(b => b.addEventListener("click", () => b.closest(".eb-modal").hidden = true));
    $$(".eb-trocar button").forEach(b => b.addEventListener("click", () => { $$(".eb-trocar button").forEach(x => x.classList.toggle("on", x === b)); $$(".eb-jan").forEach(j => j.classList.toggle("on", j.id === "j-" + b.dataset.j)); setTimeout(() => { desenharPlantaTela(); desenharCorteTela(); pedir3D(); }, 30); }));
    $("#eb-obs").addEventListener("input", e => { S.obs = e.target.value.slice(0, 2000); salvar(); });
    $("#eb-finalizar").addEventListener("click", () => { const er = limites(); if (er.length) { toast("Ajuste os limites técnicos em vermelho antes de finalizar."); $("#eb-limites").scrollIntoView({ behavior: "smooth" }); return; } S.obs = $("#eb-obs").value; window.BC_FICHA && window.BC_FICHA.abrir(); });
  }

  /* API para a ficha, o levantamento e as folhas */
  window.BC_ESB = {
    get S() { return S; }, TIPOS, AB, IT, AMB, PISOS, PAREDES, VED, FORROS, DIV, PDIV, CORES, W, EP, Z0, PA,
    escGeo, ESC_MOD, ESC_MAT, ESC_GUA, T, eL, pd, pe, caixa, comps, layout, contatos, base, comprFace, itensDe, validar, bbox, n2,
    desenharPlanta, desenharCorte, definirCorte, montarCena, posCam, mats, salvar,
    corteFixo: (long, flip) => { const az0 = cam3.az; cam3.az = long ? (flip ? Math.PI : 0) : (flip ? Math.PI / 2 : -Math.PI / 2); const k = definirCorte(); cam3.az = az0; return k; }
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
