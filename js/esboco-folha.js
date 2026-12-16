/* Bruce Containers · ficha completa, levantamento automático, anteprojeto conceitual e envio */
(function () {
  "use strict";
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const C = window.BC_CONFIG || {}, E = () => window.BC_ESB, n2 = (v, d = 2) => Number(v || 0).toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const esc = t => String(t == null ? "" : t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const brl = v => "R$ " + Math.round(v).toLocaleString("pt-BR");

  /* ================= FICHA COMPLETA ================= */
  const UFS = "AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO".split(" ");
  const ufSel = (n, v) => `<select name="${n}">${UFS.map(u => `<option ${u === (v || "SP") ? "selected" : ""}>${u}</option>`).join("")}</select>`;
  const op = (n, ops, v) => `<select name="${n}"><option value="">Selecione…</option>${ops.map(o => `<option ${o === v ? "selected" : ""}>${o}</option>`).join("")}</select>`;
  const inp = (n, rot, t = "text", ex = "") => `<label>${rot}<input name="${n}" type="${t}" ${ex}></label>`;
  const ETAPAS = [
    { t: "Seus dados", p: "Para a proposta e o contrato, se você decidir seguir com o projeto.", h: cl => `<div class="eb-grid2">
      <label>Você é<select name="pessoa"><option value="PF">Pessoa física</option><option value="PJ">Empresa (CNPJ)</option></select></label>
      ${inp("doc", "CPF ou CNPJ", "text", 'inputmode="numeric" maxlength="18" required')}
      ${inp("nomeCompleto", "Nome completo ou razão social", "text", `required maxlength="90" value="${esc(cl.nome)}"`)}
      ${inp("fantasia", "Nome fantasia <small>se empresa</small>", "text", 'maxlength="70"')}
      ${inp("tel", "Telefone / WhatsApp", "tel", 'required maxlength="20" inputmode="tel"')}
      ${inp("email2", "E-mail", "email", `required maxlength="80" value="${esc(cl.email)}"`)}
      ${inp("cep", "CEP do seu endereço", "text", 'inputmode="numeric" maxlength="9" data-cep="c"')}
      ${inp("rua", "Rua / avenida", "text", 'maxlength="90" data-c="logradouro"')}
      ${inp("num", "Número / complemento", "text", 'maxlength="40"')}
      ${inp("bairro", "Bairro", "text", 'maxlength="60" data-c="bairro"')}
      ${inp("cidadeC", "Cidade", "text", 'maxlength="60" data-c="localidade"')}
      <label>UF${ufSel("ufC", cl.uf)}</label></div>` },
    { t: "Endereço da obra e lote", p: "Quanto mais completo, mais preciso fica o seu projeto e a aprovação na prefeitura.", h: cl => `<div class="eb-grid2">
      ${inp("cepO", "CEP da obra", "text", 'inputmode="numeric" maxlength="9" data-cep="o"')}
      ${inp("ruaO", "Rua / estrada da obra", "text", 'maxlength="90" data-o="logradouro"')}
      ${inp("numO", "Número, lote e quadra", "text", 'maxlength="50"')}
      ${inp("bairroO", "Bairro / loteamento / condomínio", "text", 'maxlength="70" data-o="bairro"')}
      ${inp("cidadeO", "Cidade da obra", "text", `maxlength="60" data-o="localidade" value="${esc(cl.cidade)}"`)}
      <label>UF da obra${ufSel("ufO", cl.uf)}</label>
      <label>Tipo do terreno${op("tipoLote", ["Urbano (rua aberta)", "Condomínio / loteamento fechado", "Rural / chácara / sítio"])}</label>
      <label>Terreno é seu e está documentado?${op("doc_lote", ["Sim, escritura e matrícula", "Sim, contrato de compra", "Em processo de compra", "Ainda não tenho terreno"])}</label>
      ${inp("matricula", "Matrícula nº e cartório <small>opcional</small>", "text", 'maxlength="80"')}
      ${inp("iptu", "Inscrição imobiliária (IPTU) <small>opcional</small>", "text", 'maxlength="40"')}
      ${inp("loteF2", "Frente (m)", "number", `step="0.01" min="0" value="${esc(cl.loteF)}"`)}
      ${inp("loteP2", "Fundo / profundidade (m)", "number", `step="0.01" min="0" value="${esc(cl.loteP)}"`)}
      ${inp("area", "Área do lote (m²)", "number", 'step="0.01" min="0"')}
      <label>Esquina?${op("esquina", ["Não", "Sim"])}</label>
      <label>Topografia${op("topo", ["Plano", "Aclive leve (sobe até 1 m)", "Aclive acentuado", "Declive leve (desce até 1 m)", "Declive acentuado", "Não sei"])}</label>
      <label>Acesso para carreta e caminhão munck${op("acesso", ["Rua larga, sem fios baixos nem árvores", "Rua estreita ou com fios / árvores", "Acesso difícil (morro, terra, portão estreito)", "Não sei"])}</label>
      <label>Água${op("agua", ["Rede pública", "Poço", "Não tem ainda"])}</label>
      <label>Esgoto${op("esgoto", ["Rede pública", "Fossa / sumidouro", "Não tem ainda"])}</label>
      <label>Energia${op("energia", ["Padrão de entrada instalado", "Rede na rua, sem padrão", "Não tem rede"])}</label>
      <label>Regulamento do condomínio${op("regul", ["Não se aplica", "Tenho e permite container", "Tenho, preciso confirmar", "Não sei"])}</label></div>` },
    { t: "Base e fundação", p: "A base é onde o container apoia. Se ela já existe, precisamos saber como foi feita.", h: () => `<div class="eb-grid2">
      <label>Já existe base ou fundação no terreno?${op("base", ["Não, ainda não existe", "Sim, já está construída", "Está em construção"])}</label>
      <label>Tipo da base${op("baseTipo", ["Sapatas / blocos nos cantos", "Radier (laje no chão)", "Estacas com blocos", "Vigas baldrame", "Outro / não sei", "Não se aplica"])}</label>
      <label>Foi projetada e acompanhada por engenheiro?${op("baseEng", ["Sim, com projeto e ART", "Sim, sem ART", "Não", "Não sei", "Não se aplica"])}</label>
      ${inp("baseArt", "Número da ART <small>se houver</small>", "text", 'maxlength="40"')}
      <label>Sondagem do solo (SPT)?${op("spt", ["Sim, já tenho o laudo", "Não", "Não sei"])}</label>
      ${inp("baseMed", "Medidas / observações da base <small>opcional</small>", "text", 'maxlength="140"')}
      <label class="eb-full">Fotos do terreno ou da base <small>até 4 imagens, opcional</small><input name="fotos" type="file" accept="image/*" multiple></label></div>` },
    { t: "Seu projeto", p: "Últimas perguntas para o Eng. Bruce Flôres preparar a proposta certa para você.", h: () => `<div class="eb-grid2">
      <label>Uso principal${op("uso", ["Moradia permanente", "Casa de campo / veraneio", "Renda (kitnets, aluguel, hospedagem)", "Comércio / loja / café", "Escritório / consultório", "Outro"])}</label>
      ${inp("pessoas", "Quantas pessoas vão usar", "number", 'min="1" max="200"')}
      <label>O que você precisa${op("nivel", ["Só o projeto (anteprojeto)", "Projeto legal para aprovar na prefeitura", "Projeto completo (legal + executivo)", "Projeto + execução da obra completa", "Comprar o container"])}</label>
      <label>Container${op("cond", ["Novo (one trip)", "Usado com vistoria", "Ainda não sei"])}</label>
      <label>Padrão de acabamento${op("padrao", ["Essencial", "Conforto", "Premium"])}</label>
      <label>Quando pretende começar${op("prazo", ["Imediatamente", "Em até 3 meses", "De 3 a 6 meses", "De 6 a 12 meses", "Mais de 1 ano"])}</label>
      <label>Investimento previsto${op("invest", ["Até R$ 80 mil", "R$ 80 a 150 mil", "R$ 150 a 250 mil", "R$ 250 a 400 mil", "Acima de R$ 400 mil", "Prefiro conversar"])}</label>
      <label>Forma de pagamento${op("pgto", ["À vista", "Parcelado por etapas da obra", "Financiamento bancário", "Consórcio", "Ainda não sei"])}</label>
      <label>Como conheceu a Bruce Containers${op("origem", ["Google", "Instagram / Facebook", "YouTube", "Indicação", "Outro"])}</label>
      ${inp("indic", "Quem indicou <small>opcional</small>", "text", 'maxlength="60"')}
      <label class="eb-chk eb-full"><input type="checkbox" name="lgpd" required> Autorizo o envio destas informações e do meu esboço ao Eng. Bruce Flôres / Bruce Containers para análise técnica, proposta e contato, conforme a Lei 13.709/2018 (LGPD) e a <a href="privacidade.html" target="_blank" rel="noopener">política de privacidade</a>.</label>
      <label class="eb-chk eb-full"><input type="checkbox" name="ciente" required> Entendo que o esboço é conceitual: o projeto definitivo, os valores e a viabilidade são confirmados pelo engenheiro.</label></div>` }
  ];
  let etapa = 0, F = {};
  function abrir() {
    const S = E().S; F = Object.assign({}, S.ficha || {}); etapa = 0; $("#eb-ficha").hidden = false; $("#eb-etapas").innerHTML = ETAPAS.map((e, i) => `<section class="eb-etapa" data-e="${i}" ${i ? "hidden" : ""}><h2>${e.t}</h2><p class="eb-p">${e.p}</p>${e.h(S.cliente)}</section>`).join("");
    $$("#eb-etapas [name]").forEach(el => { if (F[el.name] != null && el.type !== "file" && el.type !== "checkbox") el.value = F[el.name]; });
    passo();
  }
  function passo() { $$(".eb-etapa").forEach(s => s.hidden = +s.dataset.e !== etapa); $("#eb-passos").innerHTML = ETAPAS.map((_, i) => `<i class="${i <= etapa ? "on" : ""}"></i>`).join(""); $("#f-voltar").textContent = etapa ? "Voltar" : "Voltar ao esboço"; $("#f-avancar").textContent = etapa === ETAPAS.length - 1 ? "Enviar meu esboço" : "Continuar"; $("#eb-ficha-erro").textContent = ""; $("#eb-ficha").scrollTop = 0; }
  const dig = s => (s || "").replace(/\D/g, "");
  function cpfOk(c) { c = dig(c); if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false; for (let t = 9; t < 11; t++) { let s = 0; for (let i = 0; i < t; i++) s += +c[i] * (t + 1 - i); if (((s * 10) % 11) % 10 !== +c[t]) return false; } return true; }
  function cnpjOk(c) { c = dig(c); if (c.length !== 14 || /^(\d)\1+$/.test(c)) return false; const k = (n) => { const w = n === 12 ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2] : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]; const s = w.reduce((a, x, i) => a + x * +c[i], 0) % 11; return s < 2 ? 0 : 11 - s; }; return k(12) === +c[12] && k(13) === +c[13]; }
  function coletar() { $$(`.eb-etapa[data-e="${etapa}"] [name]`).forEach(el => { if (el.type === "file") return; F[el.name] = el.type === "checkbox" ? el.checked : el.value.trim(); }); }
  function validarEtapa() {
    const s = $(`.eb-etapa[data-e="${etapa}"]`); const falta = [...s.querySelectorAll("[required]")].filter(el => el.type === "checkbox" ? !el.checked : !el.value.trim());
    if (falta.length) return "Preencha os campos obrigatórios" + (falta.some(x => x.type === "checkbox") ? " e marque as autorizações." : ".");
    if (etapa === 0) { const d = dig(F.doc); if (!(F.pessoa === "PJ" ? cnpjOk(d) : cpfOk(d))) return F.pessoa === "PJ" ? "CNPJ inválido. Confira os números." : "CPF inválido. Confira os números."; if (!/^\S+@\S+\.\S+$/.test(F.email2)) return "E-mail inválido."; if (dig(F.tel).length < 10) return "Telefone com DDD, por favor."; }
    return "";
  }
  async function cep(el) { const c = dig(el.value); if (c.length !== 8) return; try { const r = await fetch(`https://viacep.com.br/ws/${c}/json/`); const j = await r.json(); if (j.erro) return; const k = el.dataset.cep; $$(`[data-${k}]`).forEach(x => { const v = j[x.dataset[k]]; if (v && !x.value) x.value = v; }); const uf = $(`[name=${k === "c" ? "ufC" : "ufO"}]`); if (uf && j.uf) uf.value = j.uf; } catch (e) { } }
  async function fotos() {
    const el = $("[name=fotos]"); const fs = el && el.files ? [...el.files].slice(0, 4) : []; const out = [];
    for (const f of fs) { try { const img = await new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = URL.createObjectURL(f); }); const k = Math.min(1, 1600 / Math.max(img.width, img.height)); const c = document.createElement("canvas"); c.width = img.width * k; c.height = img.height * k; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); out.push({ nome: `foto-terreno-${out.length + 1}.jpg`, b64: c.toDataURL("image/jpeg", .82).split(",")[1], tipo: "image/jpeg" }); } catch (e) { } }
    return out;
  }

  /* ================= LEVANTAMENTO AUTOMÁTICO ================= */
  function levantamento() {
    const X = E(), S = X.S, Wi = X.W - 2 * X.EP, L = { mods: [], amb: [], ab: {}, div: {}, portasInt: {}, pisos: {}, paredes: {}, itens: {}, hid: { af: 0, aq: 0, esg: 0 }, ele: { tug: 0, tue: 0, il: 0, va: 0 }, tot: {} };
    let areaExt = 0, areaUtil = 0, dwCasco = 0, recorte = 0, requadro = 0, vidro = 0, forro = 0, tara = 0, fach = 0, apoios = 0, divM2 = 0, rodape = 0, revest = 0, pintInt = 0;
    S.mods.forEach(m => {
      const t = X.T(m), Lm = t.L, pd = X.pd(m), e = X.eL(m), ui = Lm - 2 * e; tara += t.tara; areaExt += Lm * X.W; areaUtil += ui * Wi; forro += S.cfg.forro !== "nenhum" ? ui * Wi : 0;
      apoios += m.nv ? 0 : (Lm > 7 ? 6 : 4);
      L.mods.push({ nome: m.nome, tipo: t.n, nivel: m.nv ? "Superior" : "Térreo", ext: `${n2(Lm)} × ${n2(X.W)} × ${n2(t.H)} m`, util: `${n2(ui)} × ${n2(Wi)} m`, area: ui * Wi, pd, tara: t.tara });
      let abFace = 0; const cts = X.contatos(m);
      ["T", "F", "E", "D"].forEach(f => { const Lf = X.comprFace(m, f); const abs = S.abs.filter(a => a.mod === m.id && a.face === f); let aa = 0; abs.forEach(a => { const A = X.AB[a.t], h = A.orig ? pd : A.h; aa += A.w * h; recorte += A.w * h; requadro += 2 * (A.w + h); if (A.vidro) vidro += A.w * h * .85; const k = A.n; L.ab[k] = L.ab[k] || { n: k, q: 0, w: A.w, h, area: 0 }; L.ab[k].q++; L.ab[k].area += A.w * h; }); const integ = cts.filter(c => c.f === f && c.integ).reduce((s, c) => s + (c.s1 - c.s0 - .3), 0); const ff = Math.max(0, (Lf - (f === "E" || f === "D" ? 0 : 0)) * pd - aa - integ * pd); dwCasco += f === "T" || f === "F" ? Math.max(0, (ui) * pd - aa - integ * pd) : Math.max(0, Wi * pd - aa); fach += Math.max(0, Lf * t.H - aa - integ * t.H); if (integ > 0) { L.vigas = (L.vigas || 0) + integ; } });
      S.parts.filter(p => p.mod === m.id).forEach(p => { const wd = { abrir80: .8, abrir70: .7, correr80: .8, vao: .9, nenhuma: 0 }[p.porta]; const a = Wi * pd - (wd ? wd * 2.1 : 0); divM2 += a; L.div[X.DIV[p.t]] = (L.div[X.DIV[p.t]] || 0) + a; if (wd) L.portasInt[X.PDIV[p.porta]] = (L.portasInt[X.PDIV[p.porta]] || 0) + 1; });
      X.comps(m).forEach(c => {
        const cL = c.u1 - c.u0, a = cL * Wi, per = 2 * (cL + Wi), amb = X.AMB[c.st.a].n, ly = X.layout(c);
        L.amb.push({ mod: m.nome, nv: m.nv ? "Superior" : "Térreo", amb, dim: `${n2(cL)} × ${n2(Wi)} m`, area: a, per, piso: X.PISOS[c.st.piso], par: X.PAREDES[c.st.par], itens: ly.pos.map(p => X.IT[p.id].n), fora: ly.fora.map(p => X.IT[p].n) });
        L.pisos[X.PISOS[c.st.piso]] = (L.pisos[X.PISOS[c.st.piso]] || 0) + a * 1.1;
        const pa = per * pd; L.paredes[X.PAREDES[c.st.par]] = (L.paredes[X.PAREDES[c.st.par]] || 0) + pa; if (c.st.par === "revest") revest += pa; else pintInt += pa;
        rodape += c.st.par === "revest" ? 0 : per;
        ly.pos.forEach(p => { const I = X.IT[p.id]; L.itens[I.n] = (L.itens[I.n] || 0) + 1; if (I.hid) { L.hid.af += I.hid.af || 0; L.hid.aq += I.hid.aq || 0; L.hid.esg += I.hid.esg || 0; } if (I.tue) L.ele.tue++; });
        // NBR 5410 (mínimos)
        const molh = ["banheiro", "lavabo"].includes(c.st.a), coz = ["cozinha", "sala_coz", "lavanderia"].includes(c.st.a);
        const tug = molh ? 1 : coz ? Math.ceil(per / 3.5) : Math.max(1, Math.ceil(per / 5)); L.ele.tug += c.st.a === "livre" || c.st.a === "deposito" ? 1 : tug; L.ele.il++; L.ele.va += (a <= 6 ? 100 : 100 + Math.floor((a - 6) / 4) * 60) + tug * (coz ? 600 : 100);
        if (["q_casal", "q_solt", "sala", "sala_coz", "escritorio", "loja"].includes(c.st.a)) L.ele.tue++;
      });
    });
    const dwAll = S.cfg.ved === "nenhum" ? 0 : dwCasco, isol = S.cfg.ved === "nenhum" ? 0 : dwCasco + forro;
    const deck = (() => { const t = S.mods.filter(m => !m.nv); if (!S.cfg.deck || !t.length) return 0; let x0 = 1e9, x1 = -1e9; t.forEach(m => { const c = X.caixa(m); x0 = Math.min(x0, c.x0); x1 = Math.max(x1, c.x1); }); return (x1 - x0) * S.cfg.deck; })();
    let cob = 0; if (S.cfg.cobertura && S.mods.length) { const xs = S.mods.map(X.caixa); cob = (Math.max(...xs.map(c => c.x1)) - Math.min(...xs.map(c => c.x0)) + 1) * (Math.max(...xs.map(c => c.y1)) - Math.min(...xs.map(c => c.y0)) + 1); }
    L.tot = { nMods: S.mods.length, areaExt, areaUtil, areaPorNivel: [0, 1].map(nv => S.mods.filter(m => m.nv === nv).reduce((s, m) => s + X.T(m).L * X.W, 0)), dwCasco: dwAll, placasDW: Math.ceil((dwAll + divM2 * 2 + forro) / 2.88 * 1.1), isol, forro, divM2, rodape, revest, pintInt, recorte, requadro, vidro, fach: fach * 1.15, deck, pergolado: S.cfg.pergolado ? deck : 0, cob, tara, pesoServico: tara + areaExt * 230, apoios, escada: (G_ => G_ ? `${X.ESC_MOD[G_.e.modelo]} · ${G_.nD} degraus (espelho ${n2(G_.ee * 100, 1)} cm, piso 28 cm, Blondel ${n2(G_.blondel)} m) · largura ${n2(G_.w)} m · ${X.ESC_MAT[G_.e.mat]} · ${X.ESC_GUA[G_.e.guarda]} · chega em ${G_.m.nome}` : "")(X.escGeo()), vigas: L.vigas || 0 };
    // pré-avaliação indicativa (uso interno do engenheiro)
    try { const P = C.precos, fx = window.BC_CAMBIO && window.BC_CAMBIO.ptax ? window.BC_CAMBIO.ptax / P.cambio.base : 1, cond = /Novo/.test(F.cond || "") ? "containerNovo" : "container"; let c0 = 0, c1 = 0; S.mods.forEach(m => { const r = (P[cond] && P[cond][m.tipo]) || P.container[m.tipo] || [0, 0]; c0 += r[0] * fx; c1 += r[1] * fx; }); const pad = ({ Essencial: "essencial", Premium: "premium" })[F.padrao] || "conforto", ex = P.execucaoM2[pad]; L.pre = { containers: [c0, c1], execucao: [areaExt * ex[0], areaExt * ex[1]], deck: deck ? [deck * P.extras.deck[0], deck * P.extras.deck[1]] : [0, 0], cob: cob ? [cob * P.extras.cobertura[0], cob * P.extras.cobertura[1]] : [0, 0], padrao: pad }; L.pre.total = ["containers", "execucao", "deck", "cob"].reduce((s, k) => [s[0] + L.pre[k][0], s[1] + L.pre[k][1]], [0, 0]); } catch (e) { }
    return L;
  }
  function htmlLevantamento(L, comPreco) {
    const X = E(), S = X.S, tb = (cab, linhas) => `<table style="border-collapse:collapse;width:100%;font:13px Arial;margin:6px 0 14px"><tr>${cab.map(c => `<th style="background:#0D192A;color:#fff;text-align:left;padding:6px 8px">${c}</th>`).join("")}</tr>${linhas.map((l, i) => `<tr style="background:${i % 2 ? "#f5f6f8" : "#fff"}">${l.map(c => `<td style="padding:5px 8px;border-bottom:1px solid #e3e8ef">${c}</td>`).join("")}</tr>`).join("")}</table>`;
    const h2 = t => `<h3 style="font:700 16px Arial;color:#D9601A;margin:16px 0 4px;text-transform:uppercase">${t}</h3>`, T = L.tot;
    let h = h2("1 · Containers") + tb(["Módulo", "Tipo", "Pavimento", "Externo", "Útil acabado", "Pé-direito", "Tara"], L.mods.map(m => [m.nome, m.tipo, m.nivel, m.ext, m.util, n2(m.pd) + " m", m.tara.toLocaleString("pt-BR") + " kg"]));
    h += h2("2 · Ambientes") + tb(["Ambiente", "Módulo", "Dimensões", "Área", "Piso", "Paredes", "Móveis e equipamentos"], L.amb.map(a => [a.amb, `${a.mod} · ${a.nv}`, a.dim, n2(a.area) + " m²", a.piso, a.par, a.itens.join(", ") + (a.fora.length ? ` <i style="color:#b5502a">(não couberam: ${a.fora.join(", ")})</i>` : "")]));
    h += h2("3 · Áreas e quantitativos") + tb(["Item", "Quantidade"], [
      ["Área construída total (projeção dos containers)", n2(T.areaExt) + " m²"], ["Área útil acabada", n2(T.areaUtil) + " m²"], ["Área térreo / superior", `${n2(T.areaPorNivel[0])} m² / ${n2(T.areaPorNivel[1])} m²`],
      ["Preenchimento interno", X.VED[S.cfg.ved]], ["Drywall nas paredes do casco", n2(T.dwCasco) + " m²"], ["Divisórias de drywall (área de parede)", n2(T.divM2) + " m²"], ["Placas de drywall 1,20 × 2,40 (paredes + divisórias 2 faces + forro, +10%)", T.placasDW + " un"],
      ["Isolamento (lã) paredes + forro", n2(T.isol) + " m²"], ["Forro", `${X.FORROS[S.cfg.forro]} · ${n2(T.forro)} m²`], ["Rodapé", n2(T.rodape) + " m"], ["Pintura interna", n2(T.pintInt) + " m²"], ["Revestimento cerâmico de parede", n2(T.revest) + " m²"],
      ["Recorte de chapa no casco (vãos)", n2(T.recorte) + " m²"], ["Requadros em metalon 100 × 40 (perímetro dos vãos)", n2(T.requadro) + " m"], ["Vidro (área estimada)", n2(T.vidro) + " m²"], ["Vigas de reforço nas integrações", n2(T.vigas) + " m"],
      ["Pintura externa (ondulado, fator 1,15)", n2(T.fach) + " m²"], ["Cor da fachada", X.CORES[S.cfg.cor][0] + (S.cfg.ripado ? " + ripado de madeira" : "")], ["Cobertura independente", T.cob ? n2(T.cob) + " m²" : "Não"], ["Deck / pergolado", `${n2(T.deck)} m² / ${T.pergolado ? n2(T.pergolado) + " m²" : "não"}`],
      ["Escada externa (guarda-corpo 1,10 m · NBR 14718)", T.escada || "Não"], ["Pontos de apoio (fundação) estimados", T.apoios + " un"], ["Tara dos containers / peso em serviço estimado", `${(T.tara / 1000).toLocaleString("pt-BR")} t / ${n2(T.pesoServico / 1000, 1)} t`]]);
    h += h2("4 · Esquadrias") + tb(["Tipo", "Qtd", "Medida", "Área total"], Object.values(L.ab).map(a => [a.n, a.q, `${n2(a.w)} × ${n2(a.h)} m`, n2(a.area) + " m²"]).concat(Object.entries(L.portasInt).map(([k, v]) => [k + " (interna)", v, "—", "—"])));
    h += h2("5 · Pisos, paredes, louças e equipamentos") + tb(["Item", "Quantidade"], Object.entries(L.pisos).map(([k, v]) => [k + " (+10%)", n2(v) + " m²"]).concat(Object.entries(L.paredes).map(([k, v]) => [k, n2(v) + " m²"])).concat(Object.entries(L.itens).map(([k, v]) => [k, v + " un"])));
    h += h2("6 · Instalações (estimativa · NBR 5410 / NBR 5626 / NBR 8160)") + tb(["Item", "Quantidade"], [["Pontos de água fria", L.hid.af], ["Pontos de água quente", L.hid.aq], ["Pontos de esgoto", L.hid.esg], ["Tomadas de uso geral (mínimo NBR 5410)", L.ele.tug], ["Tomadas de uso específico (chuveiro, ar, geladeira…)", L.ele.tue], ["Pontos de iluminação", L.ele.il], ["Potência mínima estimada (iluminação + TUG)", n2(L.ele.va / 1000, 1) + " kVA"]]);
    if (comPreco && L.pre) h += h2("7 · Pré-avaliação indicativa interna (não enviada ao cliente)") + tb(["Item", "Faixa"], [["Containers (" + (/Novo/.test(F.cond || "") ? "novos" : "usados") + ", dólar do dia)", `${brl(L.pre.containers[0])} a ${brl(L.pre.containers[1])}`], [`Execução · padrão ${L.pre.padrao}`, `${brl(L.pre.execucao[0])} a ${brl(L.pre.execucao[1])}`], ["Deck", `${brl(L.pre.deck[0])} a ${brl(L.pre.deck[1])}`], ["Cobertura independente", `${brl(L.pre.cob[0])} a ${brl(L.pre.cob[1])}`], ["<b>Total indicativo</b>", `<b>${brl(L.pre.total[0])} a ${brl(L.pre.total[1])}</b>`]]);
    return h;
  }
  function csvLevantamento(L) {
    const r = [["Seção", "Item", "Detalhe", "Quantidade", "Unidade"]], q = s => `"${String(s).replace(/"/g, '""')}"`;
    L.mods.forEach(m => r.push(["Containers", m.nome, `${m.tipo} · ${m.nivel} · ${m.ext}`, 1, "un"]));
    L.amb.forEach(a => r.push(["Ambientes", a.amb, `${a.mod} ${a.nv} · ${a.dim} · ${a.piso} · ${a.par}`, n2(a.area), "m²"]));
    Object.values(L.ab).forEach(a => r.push(["Esquadrias", a.n, `${n2(a.w)} x ${n2(a.h)}`, a.q, "un"]));
    Object.entries(L.portasInt).forEach(([k, v]) => r.push(["Esquadrias", k, "interna", v, "un"]));
    Object.entries(L.pisos).forEach(([k, v]) => r.push(["Pisos", k, "+10%", n2(v), "m²"]));
    Object.entries(L.paredes).forEach(([k, v]) => r.push(["Paredes", k, "", n2(v), "m²"]));
    Object.entries(L.itens).forEach(([k, v]) => r.push(["Louças e equipamentos", k, "", v, "un"]));
    const T = L.tot; [["Drywall casco", T.dwCasco, "m²"], ["Divisórias", T.divM2, "m²"], ["Placas drywall 1,20x2,40", T.placasDW, "un"], ["Isolamento", T.isol, "m²"], ["Forro", T.forro, "m²"], ["Rodapé", T.rodape, "m"], ["Recorte de chapa", T.recorte, "m²"], ["Requadro metalon 100x40", T.requadro, "m"], ["Vidro", T.vidro, "m²"], ["Pintura externa", T.fach, "m²"], ["Cobertura independente", T.cob, "m²"], ["Deck", T.deck, "m²"], ["Pontos de apoio", T.apoios, "un"]].forEach(([a, b, c]) => r.push(["Quantitativos", a, "", n2(b), c]));
    [["Água fria", L.hid.af], ["Água quente", L.hid.aq], ["Esgoto", L.hid.esg], ["TUG", L.ele.tug], ["TUE", L.ele.tue], ["Iluminação", L.ele.il]].forEach(([a, b]) => r.push(["Instalações", a, "pontos", b, "un"]));
    return "﻿" + r.map(l => l.map(q).join(";")).join("\r\n");
  }

  /* ================= FOLHAS A3 (NBR 16752) ================= */
  const K = 7, A3 = [420, 297], mm = v => v * K;
  const img = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  let EMB, SIG;
  const fnt = (w, s, f) => `${w} ${mm(s)}px ${f || "'Barlow Condensed','Arial Narrow',Arial,sans-serif"}`;
  function folhaBase(titulo, sub, nFolha, total, escala) {
    const c = document.createElement("canvas"); c.width = mm(A3[0]); c.height = mm(A3[1]); const g = c.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
    const X0 = mm(20), Y0 = mm(10), X1 = c.width - mm(10), Y1 = c.height - mm(10);
    g.lineWidth = mm(.7); g.strokeStyle = "#0E1828"; g.strokeRect(X0, Y0, X1 - X0, Y1 - Y0);
    // legenda 180 mm
    const lw = mm(180), lh = mm(56), lx = X1 - lw, ly = Y1 - lh, S = E().S, cl = S.cliente;
    g.lineWidth = mm(.5); g.strokeRect(lx, ly, lw, lh);
    g.fillStyle = "#0D192A"; g.fillRect(lx, ly, lw, mm(13)); g.fillStyle = "#F28A1E"; g.fillRect(lx, ly + mm(13), lw, mm(.8));
    if (EMB) g.drawImage(EMB, lx + mm(3), ly + mm(1.5), mm(14), mm(10));
    g.fillStyle = "#fff"; g.font = fnt("800", 7); g.fillText("BRUCE", lx + mm(19), ly + mm(7.6)); g.fillStyle = "#F28A1E"; g.font = fnt("600", 3); g.fillText("C O N T A I N E R S", lx + mm(19.3), ly + mm(11.2));
    g.fillStyle = "#C9D3DF"; g.font = fnt("600", 2.8); g.textAlign = "right"; g.fillText("ENGENHARIA ESTRUTURAL E ARQUITETURA MODULAR EM AÇO CORTEN", lx + lw - mm(3), ly + mm(6.4)); g.fillStyle = "#F28A1E"; g.font = fnt("600", 3.2); g.fillText("Do aço ao seu lar.", lx + lw - mm(3), ly + mm(10.6)); g.textAlign = "left";
    if (SIG) g.drawImage(SIG, lx + mm(4), ly + mm(15), mm(50), mm(26));
    g.fillStyle = "#0E1828"; g.font = fnt("700", 4); g.fillText("Eng. Bruce Flôres", lx + mm(5), ly + mm(45)); g.font = fnt("500", 3, "Barlow,Arial,sans-serif"); g.fillText("Engenheiro Civil · " + (C.crea || "CREA-SP"), lx + mm(5), ly + mm(49.5)); g.fillText(C.email || "", lx + mm(5), ly + mm(53.5));
    g.lineWidth = mm(.25); g.beginPath(); g.moveTo(lx + mm(60), ly + mm(13.8)); g.lineTo(lx + mm(60), ly + lh); g.stroke();
    const campo = (t, v, x, y, w) => { g.fillStyle = "#56657a"; g.font = fnt("700", 2.5); g.fillText(t, x, y); g.fillStyle = "#0E1828"; g.font = fnt("600", 3.6, "Barlow,Arial,sans-serif"); let s = String(v); while (w && g.measureText(s).width > mm(w) && s.length > 4) s = s.slice(0, -2) + "…"; g.fillText(s, x, y + mm(4.4)); };
    const hoje = new Date().toLocaleDateString("pt-BR");
    campo("CONTEÚDO", titulo, lx + mm(63), ly + mm(19), 112); campo("OBRA", "Anteprojeto conceitual em container", lx + mm(63), ly + mm(29), 70); campo("LOCAL", `${cl.cidade || ""}-${cl.uf || ""}`, lx + mm(136), ly + mm(29), 40);
    campo("PROPRIETÁRIO", (F.nomeCompleto || cl.nome || "").toUpperCase(), lx + mm(63), ly + mm(39), 70); campo("ESCALA", escala || "Sem escala", lx + mm(136), ly + mm(39), 40);
    campo("DATA", hoje, lx + mm(63), ly + mm(49), 30); campo("REVISÃO", "R00", lx + mm(97), ly + mm(49), 20); campo("UNIDADE", "m", lx + mm(120), ly + mm(49), 14); campo("FOLHA", `AC-${String(nFolha).padStart(2, "0")}/${String(total).padStart(2, "0")} · A3`, lx + mm(136), ly + mm(49), 40);
    [[13.8, 23.6], [23.6, 33.6], [33.6, 43.6], [43.6, 56]].forEach(([a]) => { g.beginPath(); g.moveTo(lx + mm(60), ly + mm(a + 9.8 > 56 ? 56 : a + 9.8)); g.lineTo(lx + lw, ly + mm(a + 9.8 > 56 ? 56 : a + 9.8)); g.stroke(); });
    // título do desenho
    g.fillStyle = "#0D192A"; g.fillRect(X0 + mm(4), Y0 + mm(4), mm(6), mm(14)); g.fillStyle = "#F28A1E"; g.fillRect(X0 + mm(4), Y0 + mm(18), mm(6), mm(1));
    g.fillStyle = "#0E1828"; g.font = fnt("800", 9); g.fillText(titulo, X0 + mm(13), Y0 + mm(12)); g.fillStyle = "#56657a"; g.font = fnt("600", 4.2); g.fillText(sub, X0 + mm(13), Y0 + mm(18.5));
    return { c, g, X0, Y0, X1, Y1, lx, ly };
  }
  function notas(F0, linhas, titulo, reserva) {
    const { g, X0, ly, lx, Y1 } = F0, x = X0 + mm(2), w = lx - mm(6) - x - (reserva || 0), y = ly;
    g.fillStyle = "#FFF6EC"; g.fillRect(x, y, w, Y1 - y - mm(2)); g.fillStyle = "#F28A1E"; g.fillRect(x, y, mm(1.4), Y1 - y - mm(2));
    g.fillStyle = "#0E1828"; g.font = fnt("800", 5); g.fillText(titulo, x + mm(5), y + mm(8)); g.font = fnt("500", 3.2, "Barlow,Arial,sans-serif"); g.fillStyle = "#36445a";
    let yy = y + mm(14); linhas.forEach(t => { let s = t; while (g.measureText(s).width > w - mm(9) && s.length > 6) s = s.slice(0, -2); if (s !== t) s = s.replace(/\s*\S*$/, "") + "…"; g.fillText(s, x + mm(5), yy); yy += mm(5.2); });
  }
  function escalaPara(largM, altM, wMm, hMm) { for (const d of [20, 50, 100, 200, 250, 500]) { if (largM * 1000 / d <= wMm && altM * 1000 / d <= hMm) return d; } return 500; }
  function quadroAreas(F0, L, nv) {
    const { g, lx, ly, Y1 } = F0; const w = mm(118), x = lx - mm(4) - w, y0 = ly, h = Y1 - mm(2) - y0; let y = y0;
    const amb = L.amb.filter(a => nv == null || a.nv === (nv ? "Superior" : "Térreo")), linhas = amb.map(a => [`${a.amb} · ${a.mod}`, n2(a.area) + " m²"]);
    g.fillStyle = "#fff"; g.fillRect(x, y, w, h); g.strokeStyle = "#0E1828"; g.lineWidth = mm(.35); g.strokeRect(x, y, w, h);
    g.fillStyle = "#0D192A"; g.fillRect(x, y, w, mm(7.5)); g.fillStyle = "#fff"; g.font = fnt("700", 3.8); g.fillText("QUADRO DE ÁREAS" + (nv == null ? "" : nv ? " · SUPERIOR" : " · TÉRREO"), x + mm(3), y + mm(5.3)); y += mm(12);
    const lh = Math.min(mm(4.6), (h - mm(26)) / Math.max(1, linhas.length));
    g.font = fnt("500", 3, "Barlow,Arial,sans-serif"); linhas.forEach(([a, b]) => { g.fillStyle = "#36445a"; let s = a; while (g.measureText(s).width > mm(86) && s.length > 4) s = s.slice(0, -2) + "…"; g.fillText(s, x + mm(3), y); g.fillStyle = "#0E1828"; g.textAlign = "right"; g.fillText(b, x + w - mm(3), y); g.textAlign = "left"; y += lh; });
    const ut = amb.reduce((s, a) => s + a.area, 0), cons = nv == null ? L.tot.areaExt : L.tot.areaPorNivel[nv ? 1 : 0];
    y = Y1 - mm(2) - mm(12); g.strokeStyle = "#F28A1E"; g.beginPath(); g.moveTo(x + mm(3), y - mm(3.5)); g.lineTo(x + w - mm(3), y - mm(3.5)); g.stroke();
    [["Área útil acabada", n2(ut) + " m²"], ["Área construída do pavimento", n2(cons) + " m²"]].forEach(([a, b]) => { g.fillStyle = "#0E1828"; g.font = fnt("700", 3.5); g.fillText(a, x + mm(3), y); g.textAlign = "right"; g.fillText(b, x + w - mm(3), y); g.textAlign = "left"; y += mm(5); });
  }
  function folhaPlanta(L, nF, tot, nv) {
    const X = E(), S = X.S, temSup = S.mods.some(m => m.nv);
    const F0 = folhaBase("PLANTA BAIXA HUMANIZADA · " + (nv ? "PAVIMENTO SUPERIOR" : temSup ? "PAVIMENTO TÉRREO" : "TÉRREO"), "Layout, ambientes, áreas, esquadrias e acabamentos do esboço", nF, tot);
    const { g, X0, Y0, X1, ly } = F0, ax = X0 + mm(2), ay = Y0 + mm(24), aw = X1 - mm(2) - ax, ah = ly - mm(4) - ay;
    const B = X.bbox(0, true), B1 = temSup ? X.bbox(1, true) : B; const bx0 = Math.min(B.x0, B1.x0), bx1 = Math.max(B.x1, B1.x1), by0 = Math.min(B.y0, B1.y0), by1 = Math.max(B.y1, B1.y1);
    const den = escalaPara(bx1 - bx0 + 2.4, by1 - by0 + 1.2, aw / K, ah / K);
    const cv = document.createElement("canvas"); cv.width = Math.round(aw); cv.height = Math.round(ah); const e = K * 1000 / den, bb = X.bbox(nv, true); bb.lote = null;
    X.desenharPlanta(cv.getContext("2d"), cv.width, cv.height, { nv, hum: true, papel: true, mm: K * .32, esc: e, ox: cv.width / 2 - (bx0 + bx1) / 2 * e, oy: cv.height / 2 + mm(5) - (by0 + by1) / 2 * e, bb: Object.assign({}, bb, { x0: bx0, x1: bx1, y0: by0, y1: by1 }) });
    g.drawImage(cv, ax, ay); g.strokeStyle = "#0E1828"; g.lineWidth = mm(.35); g.strokeRect(ax, ay, aw, ah);
    g.fillStyle = "#D9601A"; g.font = fnt("800", 4.6); g.fillText(`ESCALA 1:${den}`, ax + mm(4), ay + mm(7));
    notas(F0, ["Esboço conceitual montado pelo cliente.", "Medidas de referência em metros.", "Pé-direito acabado ≈ " + n2(X.pd(S.mods.find(m => m.nv === nv) || S.mods[0])) + " m.", "Áreas internas acabadas. Móveis ilustrativos.", "Projeto final com ART do Eng. Bruce Flôres."], "NOTAS DO ANTEPROJETO", mm(122));
    quadroAreas(F0, L, temSup ? nv : null);
    redesenharEscala(F0, `1:${den}`); return F0.c;
  }
  function redesenharEscala(F0, esc) { const { g, lx, ly } = F0; g.fillStyle = "#fff"; g.fillRect(lx + mm(136), ly + mm(39.8), mm(42), mm(6)); g.fillStyle = "#0E1828"; g.font = fnt("600", 3.6, "Barlow,Arial,sans-serif"); g.fillText(esc, lx + mm(136), ly + mm(43.4)); }

  /* ---------- render 3D em alta ---------- */
  function render3D(w, h, o) {
    const X = E(), r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setPixelRatio(1); r.setSize(w, h, false);
    r.outputEncoding = THREE.sRGBEncoding; r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.08; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
    const cena = new THREE.Scene(); const ce = document.createElement("canvas"); ce.width = 16; ce.height = 256; const cg = ce.getContext("2d"), gr = cg.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, "#8fb6dc"); gr.addColorStop(.55, "#d9e7f3"); gr.addColorStop(1, "#f4efe6"); cg.fillStyle = gr; cg.fillRect(0, 0, 16, 256); const bt = new THREE.CanvasTexture(ce); bt.encoding = THREE.sRGBEncoding; cena.background = bt;
    cena.fog = new THREE.Fog(0xe6eef5, 70, 160);
    cena.add(new THREE.HemisphereLight(0xf4f8ff, 0x7a6a55, .72));
    const B = X.bbox(0, true), cx = (B.x0 + B.x1) / 2, cz = (B.y0 + B.y1) / 2, span = Math.max(B.x1 - B.x0, B.y1 - B.y0, 8);
    const sol = new THREE.DirectionalLight(0xfff0d8, 1.15); sol.position.set(cx - 16, 28, cz + 20); sol.target.position.set(cx, 0, cz); sol.castShadow = true; sol.shadow.mapSize.set(4096, 4096); const sc = sol.shadow.camera; sc.left = -span; sc.right = span; sc.top = span; sc.bottom = -span; sc.far = 100; sol.shadow.bias = -.0003; sol.shadow.radius = 3; cena.add(sol); cena.add(sol.target);
    const fill = new THREE.DirectionalLight(0xdfe8ff, .28); fill.position.set(cx + 20, 10, cz - 10); cena.add(fill);
    X.montarCena(cena, { teto: o.teto, cob: o.cob, sup: o.sup });
    const cam = new THREE.PerspectiveCamera(o.fov || 32, w / h, .1, 400); X.posCam(cam, { az: o.az, el: o.el, d: span * (o.dist || 1.55) + 6, alvo: [cx, o.alvoY || .8, cz] });
    r.render(cena, cam); const out = document.createElement("canvas"); out.width = w; out.height = h; out.getContext("2d").drawImage(r.domElement, 0, 0);
    cena.traverse(x => { if (x.geometry) x.geometry.dispose(); }); r.dispose(); r.forceContextLoss && r.forceContextLoss(); return out;
  }
  function folhaPerspectiva(L, nF, tot) {
    const X = E(), S = X.S, F0 = folhaBase("PERSPECTIVA 3D · VISTA INTERNA SEM COBERTURA", S.mods.some(m => m.nv) ? "Pavimento térreo visto de cima, sem teto e sem o superior, para enxergar todos os ambientes" : "Maquete do esboço vista de cima, sem teto, para enxergar todos os ambientes", nF, tot);
    const { g, X0, Y0, X1, ly } = F0, ax = X0 + mm(2), ay = Y0 + mm(24), aw = X1 - mm(2) - ax, ah = ly - mm(4) - ay;
    const sob = S.mods.some(m => m.nv);
    const big = render3D(Math.round(aw), Math.round(ah), { teto: false, cob: false, sup: !sob, az: .55, el: .98, dist: 1.6, fov: 30, alvoY: .2 });
    g.drawImage(big, ax, ay); g.strokeStyle = "#0E1828"; g.lineWidth = mm(.35); g.strokeRect(ax, ay, aw, ah);
    const iw = mm(118), ih = mm(74), ix = X1 - mm(5) - iw, iy = ay + mm(4);
    const ext = render3D(Math.round(iw), Math.round(ih), { teto: true, cob: S.cfg.cobertura, sup: true, az: -.55, el: .26, dist: 1.35, fov: 34, alvoY: 1.6 });
    g.save(); g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = mm(4); g.fillStyle = "#fff"; g.fillRect(ix - mm(1.2), iy - mm(1.2), iw + mm(2.4), ih + mm(9)); g.restore(); g.drawImage(ext, ix, iy); g.fillStyle = "#0E1828"; g.font = fnt("700", 3.4); g.fillText("VISTA EXTERNA · FACHADA " + X.CORES[S.cfg.cor][0].toUpperCase() + (S.cfg.ripado ? " COM RIPADO" : ""), ix + mm(2), iy + ih + mm(5.6));
    g.fillStyle = "rgba(13,25,42,.86)"; g.fillRect(ax + mm(5), ay + ah - mm(16), mm(120), mm(11)); g.fillStyle = "#F28A1E"; g.fillRect(ax + mm(5), ay + ah - mm(16), mm(1.4), mm(11)); g.fillStyle = "#fff"; g.font = fnt("700", 4.4); g.fillText(`${S.mods.length} CONTAINER${S.mods.length > 1 ? "S" : ""} · ${n2(L.tot.areaUtil)} m² ÚTEIS · ${L.amb.filter(a => a.amb !== "Livre").length} AMBIENTES`, ax + mm(10), ay + ah - mm(8.6));
    notas(F0, ["Imagem ilustrativa gerada a partir do esboço do cliente; cores e texturas de referência.", "Materiais: " + [...new Set(L.amb.map(a => a.piso))].join(", ").toLowerCase() + ".", "Fachada " + X.CORES[S.cfg.cor][0].toLowerCase() + (S.cfg.ripado ? ", ripado de madeira" : "") + (S.cfg.cobertura ? ", cobertura independente termoacústica" : "") + (S.cfg.deck ? `, deck de ${n2(L.tot.deck, 1)} m²` : "") + ".", "No projeto exclusivo: maquete 3D interativa, filme, imagens fotorrealistas, projeto legal e executivo."], "SEU PROJETO EXCLUSIVO COMEÇA AQUI");
    return F0.c;
  }
  function folhaCortes(nF, tot) {
    const X = E(), F0 = folhaBase("CORTES AA E BB", "Cortes esquemáticos gerados do esboço · níveis e pé-direito", nF, tot);
    const { g, X0, Y0, X1, ly } = F0, ax = X0 + mm(2), ay = Y0 + mm(24), aw = X1 - mm(2) - ax, ah = ly - mm(4) - ay, w2 = (aw - mm(6)) / 2;
    [X.corteFixo(true, false), X.corteFixo(false, true)].forEach((k, i) => { const cv = document.createElement("canvas"); cv.width = Math.round(w2); cv.height = Math.round(ah); X.desenharCorte(cv.getContext("2d"), cv.width, cv.height, k, { mm: K * .32 }); g.drawImage(cv, ax + i * (w2 + mm(6)), ay); g.strokeStyle = "#0E1828"; g.lineWidth = mm(.35); g.strokeRect(ax + i * (w2 + mm(6)), ay, w2, ah); });
    notas(F0, ["Cortes esquemáticos: níveis de referência com base dos containers a +0,30 m do terreno.", "Fundação, estrutura e instalações são dimensionadas no projeto executivo (NBR 6122, 8800, 5410, 5626, 8160).", "Linhas de corte indicadas na planta baixa (AA longitudinal, BB transversal)."], "NOTAS DOS CORTES");
    return F0.c;
  }
  const jpg = c => c.toDataURL("image/jpeg", .9);
  function pdf(canvases) { const { jsPDF } = window.jspdf; const d = new jsPDF({ orientation: "landscape", unit: "mm", format: "a3", compress: true }); d.setProperties({ title: "Anteprojeto conceitual · Bruce Containers", author: "Eng. Bruce Flôres · Bruce Containers", creator: "Bruce Containers", subject: "Anteprojeto conceitual" }); canvases.forEach((c, i) => { if (i) d.addPage("a3", "landscape"); d.addImage(jpg(c), "JPEG", 0, 0, 420, 297, undefined, "FAST"); }); return limparPdf(d); }
  function limparPdf(d) { const u = new Uint8Array(d.output("arraybuffer")), de = "(jsPDF " + (window.jspdf.jsPDF.version || "") + ")", para = "(" + ("BC Projetos" + " ".repeat(40)).slice(0, de.length - 2) + ")", A = [...de].map(c => c.charCodeAt(0)), B = [...para].map(c => c.charCodeAt(0)); for (let i = 0; i <= u.length - A.length; i++) { let ok = true; for (let j = 0; j < A.length; j++) if (u[i + j] !== A[j]) { ok = false; break; } if (ok) { u.set(B, i); i += A.length - 1; } } return new Blob([u], { type: "application/pdf" }); }
  const b64 = blob => new Promise(r => { const f = new FileReader(); f.onload = () => r(String(f.result).split(",")[1]); f.readAsDataURL(blob); });

  /* ================= ENVIO ================= */
  const prog = (p, t) => { $("#env-barra").style.width = p + "%"; if (t) $("#env-txt").textContent = t; };
  function textoFicha() {
    const S = E().S, r = [["Nome / razão social", F.nomeCompleto], ["Tipo", F.pessoa === "PJ" ? "Pessoa jurídica" : "Pessoa física"], ["CPF/CNPJ", F.doc], ["Nome fantasia", F.fantasia], ["Telefone/WhatsApp", F.tel], ["E-mail", F.email2], ["Endereço do cliente", `${F.rua || ""}, ${F.num || ""} · ${F.bairro || ""} · ${F.cidadeC || ""}-${F.ufC || ""} · CEP ${F.cep || ""}`],
      ["Endereço da obra", `${F.ruaO || ""}, ${F.numO || ""} · ${F.bairroO || ""} · ${F.cidadeO || ""}-${F.ufO || ""} · CEP ${F.cepO || ""}`], ["Tipo do terreno", F.tipoLote], ["Documentação do terreno", F.doc_lote], ["Matrícula / cartório", F.matricula], ["Inscrição IPTU", F.iptu], ["Lote (frente × fundo)", `${F.loteF2 || "—"} × ${F.loteP2 || "—"} m · área ${F.area || "—"} m²`], ["Esquina", F.esquina], ["Topografia", F.topo], ["Acesso carreta/munck", F.acesso], ["Água / esgoto / energia", `${F.agua || "—"} / ${F.esgoto || "—"} / ${F.energia || "—"}`], ["Regulamento de condomínio", F.regul],
      ["Base existente", F.base], ["Tipo da base", F.baseTipo], ["Engenheiro na base", F.baseEng], ["ART da base", F.baseArt], ["Sondagem SPT", F.spt], ["Observações da base", F.baseMed],
      ["Uso", F.uso], ["Pessoas", F.pessoas], ["Necessidade", F.nivel], ["Container", F.cond], ["Padrão de acabamento", F.padrao], ["Início desejado", F.prazo], ["Investimento previsto", F.invest], ["Pagamento", F.pgto], ["Origem", F.origem], ["Indicação", F.indic], ["LGPD", F.lgpd ? "Autorizado em " + new Date().toLocaleString("pt-BR") : "—"],
      ["Observações gerais do cliente", S.obs]];
    return r.filter(x => x[1]);
  }
  async function enviar() {
    const X = E(), S = X.S; S.ficha = F; X.salvar();
    $("#eb-ficha").hidden = true; $("#eb-envio").hidden = false; prog(5, "Preparando as folhas no padrão de desenho técnico…");
    if (!EMB) EMB = await img("img/emblema.svg"); if (!SIG) SIG = await img("img/assinatura.png");
    if (document.fonts && document.fonts.ready) await document.fonts.ready;
    const fot = await fotos();
    await new Promise(r => setTimeout(r, 50));
    const L = levantamento(); prog(15, "Desenhando a planta baixa humanizada…"); await new Promise(r => setTimeout(r, 30));
    const sob = S.mods.some(m => m.nv), nP = sob ? 2 : 1, totC = nP + 1, totE = nP + 2;
    const plantas = [folhaPlanta(L, 1, totC, 0)]; if (sob) plantas.push(folhaPlanta(L, 2, totC, 1)); const f1 = plantas[0];
    prog(40, "Renderizando a perspectiva 3D em alta resolução…"); await new Promise(r => setTimeout(r, 30));
    const f2 = folhaPerspectiva(L, nP + 1, totC); prog(65, "Gerando os cortes e o levantamento completo…"); await new Promise(r => setTimeout(r, 30));
    const f3 = folhaCortes(nP + 2, totE);
    const nomeBase = (F.nomeCompleto || S.cliente.nome || "cliente").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^A-Za-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40);
    const pdfCli = pdf(plantas.concat([f2]));
    const plB = [folhaPlanta(L, 1, totE, 0)]; if (sob) plB.push(folhaPlanta(L, 2, totE, 1)); const pdfEng = pdf(plB.concat([folhaPerspectiva(L, nP + 1, totE), f3]));
    prog(80, "Enviando para o Eng. Bruce Flôres…");
    const json = JSON.stringify({ versao: 1, data: new Date().toISOString(), esboco: S, levantamento: L }, null, 1);
    const ficha = textoFicha(), html = `<div style="font:14px Arial;color:#0E1828;max-width:900px"><div style="background:#0D192A;color:#fff;padding:16px 18px;border-bottom:4px solid #F28A1E"><b style="font-size:22px">BRUCE</b> <span style="color:#F28A1E;letter-spacing:4px">CONTAINERS</span><br><span style="font-size:13px;color:#C9D3DF">Novo esboço de projeto recebido pelo site</span></div><h3 style="font:700 16px Arial;color:#D9601A;margin:16px 0 4px">FICHA DO CLIENTE</h3><table style="border-collapse:collapse;width:100%;font:13px Arial">${ficha.map(([a, b], i) => `<tr style="background:${i % 2 ? "#f5f6f8" : "#fff"}"><td style="padding:5px 8px;border-bottom:1px solid #e3e8ef;width:34%;color:#56657a"><b>${esc(a)}</b></td><td style="padding:5px 8px;border-bottom:1px solid #e3e8ef">${esc(b)}</td></tr>`).join("")}</table>${htmlLevantamento(L, true)}<p style="font-size:12px;color:#56657a">Anexos: anteprojeto conceitual (PDF, ${totE} folhas A3), levantamento (CSV), arquivo do esboço (JSON, reabre em www.brucecontainers.com.br/esboco.html?abrir)${fot.length ? `, ${fot.length} foto(s) do terreno` : ""}.</p></div>`;
    const anexosEng = [{ nome: `Anteprojeto-${nomeBase}.pdf`, b64: await b64(pdfEng), tipo: "application/pdf" }, { nome: `Levantamento-${nomeBase}.csv`, b64: await b64(new Blob([csvLevantamento(L)], { type: "text/csv" })), tipo: "text/csv" }, { nome: `Esboco-${nomeBase}.json`, b64: await b64(new Blob([json], { type: "application/json" })), tipo: "application/json" }].concat(fot);
    const anexoCli = { nome: `Anteprojeto-conceitual-Bruce-Containers-${nomeBase}.pdf`, b64: await b64(pdfCli), tipo: "application/pdf" };
    let ok = false;
    if (C.esbocoEnvio) {
      try { const r = await fetch(C.esbocoEnvio, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ cliente: { nome: F.nomeCompleto || S.cliente.nome, email: F.email2 || S.cliente.email, cidade: `${S.cliente.cidade}-${S.cliente.uf}` }, assunto: `Esboço de projeto · ${F.nomeCompleto || S.cliente.nome} · ${S.cliente.cidade}-${S.cliente.uf}`, html, anexosEng, anexoCli }) }); ok = r.ok; } catch (e) { ok = false; }
    }
    if (!ok) {
      // reserva: ficha + levantamento completos por e-mail ao engenheiro e confirmação ao cliente
      try { const txt = ficha.map(([a, b]) => `${a}: ${b}`).join("\n"); const r = await fetch(C.formEndpoint.replace("formsubmit.co/", "formsubmit.co/ajax/"), { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify({ _subject: `Esboço de projeto · ${F.nomeCompleto || S.cliente.nome} · ${S.cliente.cidade}-${S.cliente.uf}`, _template: "box", email: F.email2 || S.cliente.email, Ficha: txt, Levantamento: htmlLevantamento(L, true).replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").slice(0, 9000), Esboco_JSON: JSON.stringify(S).slice(0, 15000), _autoresponse: `Olá, ${F.nomeCompleto || S.cliente.nome}! Recebemos o esboço do seu projeto em container. O Eng. Bruce Flôres vai analisar pessoalmente as suas informações e retornar com a proposta do seu Projeto Exclusivo. Bruce Containers · Do aço ao seu lar. www.brucecontainers.com.br` }) }); ok = r.ok; } catch (e) { }
    }
    window.BC_avisar && window.BC_avisar("Esboço finalizado - Bruce Containers", `${F.nomeCompleto || S.cliente.nome} · ${S.cliente.cidade}-${S.cliente.uf}\n${F.tel || ""} · ${F.email2 || ""}\n${S.mods.length} container(s) · ${n2(L.tot.areaUtil)} m2 · ${F.nivel || ""} · ${F.invest || ""}`);
    prog(100, ok ? (C.esbocoEnvio ? "Pronto! O seu anteprojeto conceitual foi enviado para o seu e-mail, e o Eng. Bruce Flôres recebeu todo o seu esboço." : "Pronto! O Eng. Bruce Flôres recebeu todo o seu esboço. Baixe agora o seu anteprojeto conceitual.") : "O seu anteprojeto está pronto para baixar. Não conseguimos enviar agora; tente de novo em instantes.");
    $("#env-tit").innerHTML = ok ? "Seu esboço foi <span>enviado!</span>" : "Seu anteprojeto está <span>pronto</span>";
    const u = URL.createObjectURL(pdfCli); $("#env-baixar").href = u; $("#env-baixar").download = anexoCli.nome; $("#env-prev").src = jpg(f2); $("#env-fim").hidden = false;
    window.BC_ESB_ULTIMO = { f1, f1s: plantas[1], f2, f3, L, ok };
  }

  /* ================= EVENTOS ================= */
  function ligar() {
    $("#f-voltar").addEventListener("click", () => { if (!etapa) { $("#eb-ficha").hidden = true; return; } coletar(); etapa--; passo(); });
    $("#f-avancar").addEventListener("click", () => { coletar(); const e = validarEtapa(); if (e) { $("#eb-ficha-erro").textContent = e; return; } if (etapa < ETAPAS.length - 1) { etapa++; passo(); return; } enviar().catch(err => { $("#env-txt").textContent = "Não foi possível gerar o anteprojeto neste aparelho. Tente em um computador ou outro navegador."; }); });
    $("#eb-etapas").addEventListener("change", e => { if (e.target.dataset.cep) cep(e.target); });
    $("#eb-etapas").addEventListener("input", e => { if (e.target.name === "doc") { const d = dig(e.target.value).slice(0, 14); e.target.value = d.length <= 11 ? d.replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d)/, "$1.$2").replace(/(\d{3})(\d{1,2})$/, "$1-$2") : d.replace(/^(\d{2})(\d)/, "$1.$2").replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3").replace(/\.(\d{3})(\d)/, ".$1/$2").replace(/(\d{4})(\d)/, "$1-$2"); } });
  }
  window.BC_FICHA = { abrir, levantamento, htmlLevantamento, folhaPlanta, folhaPerspectiva, folhaCortes, _F: () => F, _setF: o => { F = o; } };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ligar); else ligar();
})();
