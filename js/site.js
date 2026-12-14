/* Bruce Containers · funcionamento do site */
(function () {
  "use strict";
  const C = window.BC_CONFIG, D = window.BC_DADOS;
  const $ = s => document.querySelector(s), $$ = s => Array.from(document.querySelectorAll(s));
  const brl = n => "R$ " + Math.round(n).toLocaleString("pt-BR");
  const n2 = (v, d = 2) => Number(v).toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ls = { get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch (e) { } } };

  /* ---------- conteúdo editado pelo painel (conteudo.json) ---------- */
  function aplicarConteudo(j) {
    if (!j || typeof j !== "object") return;
    if (j.musicaDeHoje) C.musicaDeHoje = j.musicaDeHoje;
    if (j.programacaoSemanal) C.programacaoSemanal = Object.assign(C.programacaoSemanal, j.programacaoSemanal);
    if (j.precos) Object.keys(j.precos).forEach(k => { if (j.precos[k] != null) C.precos[k] = j.precos[k]; });
    if (Array.isArray(j.projetosExtras)) j.projetosExtras.forEach(p => { if (p && p.img && p.titulo) D.projetos.push({ img: p.img, titulo: p.titulo, txt: p.txt || "", tag: p.tag || "Projeto" }); });
    if (Array.isArray(j.respostasExtras)) j.respostasExtras.forEach((r, i) => { if (r && r.pergunta && r.resposta) D.kb.push({ id: "extra" + i, k: [r.pergunta].concat(r.palavras || []).map(x => x.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")), r: esc(r.resposta).replace(/\n/g, "<br>"), s: [] }); });
    if (j.aviso) { const a = document.createElement("div"); a.className = "aviso-topo"; a.textContent = j.aviso; document.body.prepend(a); }
  }
  fetch("conteudo.json", { cache: "no-store" }).then(r => r.ok ? r.json() : null).catch(() => null).then(j => { aplicarConteudo(j); iniciar(); });

  /* ---------- avisos no celular (ntfy) ---------- */
  window.BC_avisar = function (titulo, texto) {
    if (!C.ntfyTopico) return;
    try { fetch("https://ntfy.sh/" + encodeURIComponent(C.ntfyTopico), { method: "POST", body: texto, headers: { Title: titulo.normalize("NFD").replace(/[̀-ͯ]/g, ""), Priority: "high", Tags: "house" }, keepalive: true }); } catch (e) { }
  };

  function iniciar() {
    $("#ano").textContent = new Date().getFullYear();
    $("#crea").textContent = C.crea;
    const em = $("#rod-email"); em.textContent = C.email; em.href = "mailto:" + C.email;
    $("#rod-atend").textContent = C.atendimento;

    /* topo e menu */
    const topo = $("#topo"), menu = $("#menu"), hb = $("#hamburguer");
    addEventListener("scroll", () => topo.classList.toggle("rolou", scrollY > 30), { passive: true });
    hb.onclick = () => { const a = menu.classList.toggle("aberto"); hb.setAttribute("aria-expanded", a); };
    menu.querySelectorAll("a").forEach(a => a.addEventListener("click", () => { menu.classList.remove("aberto"); hb.setAttribute("aria-expanded", "false"); }));
    $(".faixa-int").innerHTML += $(".faixa-int").innerHTML;

    assinarTudo(); vitrine(); galeria(); fichas(); simulador(); faq(); formularios(); musica(); revelar(); registrarApp();
  }

  /* ---------- assinatura em todas as abas e aberturas ---------- */
  function assinarTudo() {
    const ref = document.querySelector(".vit-assina"); if (!ref) return; const SIG = ref.src;
    window.BC_SIG = SIG;
    const mk = (cls, claro) => { const i = new Image(); i.src = claro ? "img/assinatura.png" : SIG; i.alt = "Assinatura do Eng. Bruce Flôres"; i.className = cls; i.decoding = "async"; i.width = 200; i.height = 113; return i; };
    $$(".sec-cab").forEach(c => c.appendChild(mk("sec-assina", !!c.closest(".claro"))));
    const ht = $(".hero-cta"); if (ht) ht.parentNode.insertBefore(mk("hero-assina"), ht);
    const cc = $(".chat-cab div"); if (cc) cc.appendChild(mk("chat-assina"));
    const lbf = $("#lightbox figure"); if (lbf) lbf.appendChild(mk("lb-assina"));
    $$(".form").forEach(f => f.appendChild(mk("form-assina")));
    const sim = $("#simulador"); if (sim) sim.appendChild(mk("form-assina"));
  }

  /* ---------- vitrine (tela dividida com carrossel) ---------- */
  function vitrine() {
    const box = $("#vit-slides"), leg = $("#vit-legenda"), pts = $("#vit-pontos");
    const S = [{ img: "img/bruce-containers-capa.jpg", titulo: "Bruce Containers · engenharia em cada detalhe", pos: "center 35%" }].concat(D.projetos.map(p => ({ img: p.img, titulo: p.titulo, pos: "center" })));
    box.innerHTML = S.map((s, i) => `<figure class="${i ? "" : "on"}"><img src="${esc(s.img)}" alt="${esc(s.titulo)}" loading="${i < 2 ? "eager" : "lazy"}" decoding="async" data-pos="${esc(s.pos)}"></figure>`).join("");
    box.querySelectorAll("img").forEach(im => im.style.objectPosition = im.dataset.pos);
    pts.innerHTML = S.map((_, i) => `<button type="button" class="${i ? "" : "on"}" aria-label="Imagem ${i + 1}"></button>`).join("");
    let at = 0, t, pausa = false;
    const vai = i => { at = (i + S.length) % S.length; box.querySelectorAll("figure").forEach((f, k) => f.classList.toggle("on", k === at)); pts.querySelectorAll("button").forEach((b, k) => b.classList.toggle("on", k === at)); leg.textContent = S[at].titulo; };
    const ciclo = () => { clearInterval(t); t = setInterval(() => { if (!pausa && !document.hidden) vai(at + 1); }, 5200); };
    pts.onclick = e => { const b = e.target.closest("button"); if (!b) return; vai([...pts.children].indexOf(b)); ciclo(); };
    const tela = $("#vit-tela"); tela.addEventListener("mouseenter", () => pausa = true); tela.addEventListener("mouseleave", () => pausa = false);
    let x0 = null; tela.addEventListener("touchstart", e => x0 = e.touches[0].clientX, { passive: true }); tela.addEventListener("touchend", e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) { vai(at + (dx < 0 ? 1 : -1)); ciclo(); } x0 = null; });
    vai(0); ciclo();
  }

  /* ---------- galeria ---------- */
  function galeria() {
    const g = $("#galeria"), f = $("#filtros"), P = D.projetos;
    g.innerHTML = P.map((p, i) => `<figure data-tag="${esc(p.tag)}" data-i="${i}"><img src="${esc(p.img)}" alt="${esc(p.titulo)}" loading="${i < 2 ? "eager" : "lazy"}" decoding="async"><span class="etq">${esc(p.tag)}</span><figcaption><b>${esc(p.titulo)}</b><span>${esc(p.txt)}</span></figcaption></figure>`).join("");
    const tags = ["Todos"].concat([...new Set(P.map(p => p.tag))]);
    f.innerHTML = tags.map((t, i) => `<button type="button" class="${i ? "" : "ativo"}" data-t="${esc(t)}">${esc(t)}</button>`).join("");
    f.onclick = e => { const b = e.target.closest("button"); if (!b) return; f.querySelectorAll("button").forEach(x => x.classList.toggle("ativo", x === b)); g.querySelectorAll("figure").forEach(fg => fg.classList.toggle("oculta", b.dataset.t !== "Todos" && fg.dataset.tag !== b.dataset.t)); };
    const lb = $("#lightbox"), im = lb.querySelector("img"), cap = lb.querySelector("figcaption"); let at = 0;
    const mostra = i => { at = (i + P.length) % P.length; im.src = P[at].img; im.alt = P[at].titulo; cap.innerHTML = `<b>${esc(P[at].titulo)}</b>${esc(P[at].txt)}`; };
    g.onclick = e => { const fg = e.target.closest("figure"); if (!fg) return; mostra(+fg.dataset.i); lb.hidden = false; document.body.style.overflow = "hidden"; };
    const fecha = () => { lb.hidden = true; document.body.style.overflow = ""; };
    lb.querySelector(".lb-fechar").onclick = fecha; lb.querySelector(".lb-ant").onclick = () => mostra(at - 1); lb.querySelector(".lb-prox").onclick = () => mostra(at + 1);
    lb.onclick = e => { if (e.target === lb) fecha(); };
    addEventListener("keydown", e => { if (lb.hidden) return; if (e.key === "Escape") fecha(); if (e.key === "ArrowLeft") mostra(at - 1); if (e.key === "ArrowRight") mostra(at + 1); });
    let x0 = null; lb.addEventListener("touchstart", e => x0 = e.touches[0].clientX, { passive: true }); lb.addEventListener("touchend", e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 50) mostra(at + (dx < 0 ? 1 : -1)); x0 = null; });
  }

  /* ---------- fichas técnicas ---------- */
  function desenho(f) {
    // vista lateral e planta em escala, com cotas
    const Wd = 760, esc_ = 640 / 12.192, Lpx = f.ext[0] * esc_, Hpx = f.ext[2] * esc_, Bpx = f.ext[1] * esc_;
    const x0 = (Wd - Lpx) / 2, y0 = 40, y1 = y0 + Hpx + 70;
    let ond = ""; const passo = 0.28 * esc_;
    for (let x = x0 + 8; x < x0 + Lpx - 8; x += passo) ond += `<line x1="${x.toFixed(1)}" y1="${y0 + 8}" x2="${x.toFixed(1)}" y2="${(y0 + Hpx - 8).toFixed(1)}" stroke="#3C5068" stroke-width="${passo * .45}" opacity=".55"/>`;
    const topoAberto = /OT/.test(f.id), refr = /RF/.test(f.id);
    const cota = (xa, ya, xb, yb, t, vert) => vert
      ? `<line x1="${xa}" y1="${ya}" x2="${xb}" y2="${yb}" stroke="#D9601A" stroke-width="1.2" marker-start="url(#s)" marker-end="url(#s)"/><text x="${xa - 8}" y="${(ya + yb) / 2}" transform="rotate(-90 ${xa - 8} ${(ya + yb) / 2})" text-anchor="middle" class="ct">${t}</text>`
      : `<line x1="${xa}" y1="${ya}" x2="${xb}" y2="${yb}" stroke="#D9601A" stroke-width="1.2" marker-start="url(#s)" marker-end="url(#s)"/><text x="${(xa + xb) / 2}" y="${ya - 6}" text-anchor="middle" class="ct">${t}</text>`;
    return `<svg viewBox="0 0 ${Wd} ${y1 + Bpx + 50}" role="img" aria-label="Desenho do ${esc(f.nome)} em escala"><defs><marker id="s" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M2 2 8 8M8 2 2 8" stroke="#D9601A" stroke-width="1.6"/></marker></defs>
      <text x="${x0}" y="${y0 - 22}" class="tt">VISTA LATERAL</text>
      <rect x="${x0}" y="${y0}" width="${Lpx}" height="${Hpx}" fill="${refr ? "#d9dee5" : "#24344A"}" stroke="#0E1828" stroke-width="2"/>${refr ? "" : ond}
      ${topoAberto ? `<rect x="${x0 + 6}" y="${y0 - 4}" width="${Lpx - 12}" height="8" fill="#F28A1E" opacity=".85"/>` : ""}
      ${[x0, x0 + Lpx - 12].map(x => `<rect x="${x}" y="${y0}" width="12" height="${Hpx}" fill="#0E1828"/>`).join("")}
      ${[[x0, y0], [x0 + Lpx - 14, y0], [x0, y0 + Hpx - 10], [x0 + Lpx - 14, y0 + Hpx - 10]].map(([x, y]) => `<rect x="${x}" y="${y}" width="14" height="10" fill="#F28A1E"/>`).join("")}
      ${cota(x0, y0 + Hpx + 26, x0 + Lpx, y0 + Hpx + 26, n2(f.ext[0], 3) + " m")}
      ${cota(x0 - 20, y0, x0 - 20, y0 + Hpx, n2(f.ext[2], 3) + " m", true)}
      <text x="${x0}" y="${y1 - 12}" class="tt">PLANTA · ÁREA ÚTIL ACABADA ${n2(f.util.area, 1)} m²</text>
      <rect x="${x0}" y="${y1}" width="${Lpx}" height="${Bpx}" fill="#E9EEF3" stroke="#0E1828" stroke-width="2"/>
      <rect x="${x0 + 0.061 * esc_ + 6}" y="${y1 + 0.061 * esc_ + 6}" width="${f.util.comp * esc_ - 12}" height="${f.util.larg * esc_ - 12}" fill="#fff" stroke="#F28A1E" stroke-dasharray="6 4"/>
      <line x1="${x0 + Lpx - 3}" y1="${y1 + 4}" x2="${x0 + Lpx - 3}" y2="${y1 + Bpx - 4}" stroke="#0E1828" stroke-width="6"/>
      ${cota(x0, y1 + Bpx + 24, x0 + Lpx, y1 + Bpx + 24, "útil " + n2(f.util.comp) + " m")}
      ${cota(x0 - 20, y1, x0 - 20, y1 + Bpx, n2(f.ext[1], 3), true)}
    </svg>`;
  }
  function fichas() {
    const ab = $("#abas-cont"), fi = $("#ficha");
    ab.innerHTML = D.fichas.map((f, i) => `<button type="button" role="tab" data-i="${i}" class="${f.id === "40HC" ? "ativo" : ""}">${esc(f.nome)}</button>`).join("");
    const mostra = i => {
      const f = D.fichas[i];
      ab.querySelectorAll("button").forEach(b => b.classList.toggle("ativo", +b.dataset.i === i));
      fi.innerHTML = `<div>${desenho(f)}</div><div><h3>${esc(f.nome)}</h3><p class="ap">${esc(f.apelido)}</p>
        <table><tr><th>Medida</th><th>Comprimento</th><th>Largura</th><th>Altura</th></tr>
        <tr><td>Externa</td><td><b>${n2(f.ext[0], 3)} m</b></td><td><b>${n2(f.ext[1], 3)} m</b></td><td><b>${n2(f.ext[2], 3)} m</b></td></tr>
        <tr><td>Interna</td><td>${n2(f.int[0], 3)} m</td><td>${n2(f.int[1], 3)} m</td><td>${n2(f.int[2], 3)} m</td></tr>
        <tr><td>Porta</td><td>—</td><td>${n2(f.porta[0], 3)} m</td><td>${n2(f.porta[1], 3)} m</td></tr></table>
        <table><tr><th>Área externa</th><th>Área interna</th><th>Volume</th></tr><tr><td><b>${n2(f.areaExt, 1)} m²</b></td><td>${n2(f.areaInt, 1)} m²</td><td>${n2(f.vol, 1)} m³</td></tr>
        <tr><th>Tara</th><th>Peso bruto máx.</th><th>Carga útil</th></tr><tr><td>${f.tara.toLocaleString("pt-BR")} kg</td><td>${f.bruto.toLocaleString("pt-BR")} kg</td><td>${f.carga.toLocaleString("pt-BR")} kg</td></tr></table>
        <div class="util"><b>Medida útil acabada Bruce Containers:</b> ${n2(f.util.comp)} × ${n2(f.util.larg)} m · pé-direito livre ≈ ${n2(f.util.pd)} m · <b>${n2(f.util.area, 1)} m²</b>${f.hc ? " · atende pé-direito de moradia" : f.id.indexOf("OT") > -1 ? " · ideal para piscina" : " · pé-direito reduzido para moradia"}</div>
        <p class="uso"><b>Uso ideal:</b> ${esc(f.uso)}</p>
        <div class="acoes"><a class="btn btn-laranja" href="#comprar" data-modelo="${f.id}">Cotar este container</a><a class="btn btn-linha" href="#croqui">Projetar com ele</a></div><img class="ficha-assina" src="img/assinatura.png" alt="Assinatura do Eng. Bruce Flôres" width="170" height="96"></div>`;
      fi.querySelector("[data-modelo]").onclick = () => { const s = $("#compra-modelo"); s.value = f.id; };
    };
    ab.onclick = e => { const b = e.target.closest("button"); if (b) mostra(+b.dataset.i); };
    mostra(D.fichas.findIndex(f => f.id === "40HC"));
    const opts = D.fichas.map(f => `<option value="${f.id}">${esc(f.nome)}</option>`).join("");
    $("#sim-modelo").innerHTML = opts; $("#sim-modelo").value = "40HC";
    $("#compra-modelo").innerHTML = opts; $("#compra-modelo").value = "40HC";
  }

  /* ---------- simulador ---------- */
  function simulador() {
    const f = $("#simulador"), out = $("#sim-resultado");
    const calc = () => {
      const v = n => f.elements[n], P = C.precos;
      const sol = f.querySelector("input[name=sol]:checked").value;
      const fic = D.fichas.find(x => x.id === v("modelo").value) || D.fichas[4];
      const q = Math.max(1, Math.min(20, +v("qtd").value || 1));
      f.querySelectorAll(".so-exec").forEach(e => e.hidden = sol === "cont");
      f.querySelectorAll(".so-cont").forEach(e => e.hidden = sol !== "cont");
      const area = q * fic.areaExt, util = q * fic.util.area;
      let lo = 0, hi = 0, itens = [];
      const add = (nome, a, b) => { lo += a; hi += b; itens.push(`${nome}: ${brl(a)} – ${brl(b)}`); };
      if (sol === "cont") {
        const pu = P.container[fic.id] || [0, 0]; add(`${q} × ${fic.nome}`, pu[0] * q, pu[1] * q);
        const km = +v("km").value || 0; add("Frete e descarga (estimado)", Math.max(P.freteMinimo, km * P.freteKm[0]) * Math.ceil(q / 1), Math.max(P.freteMinimo * 1.3, km * P.freteKm[1]) * Math.ceil(q / 1));
        out.innerHTML = `<div class="valor">${brl(lo)} <span>a</span> ${brl(hi)}</div><ul>${itens.map(i => `<li>${i}</li>`).join("")}</ul><small>Valores de referência de mercado, sem impostos especiais. O preço exato depende da classe, da disponibilidade e do acesso para carreta e munck.</small><div class="acoes"><a class="btn btn-laranja" href="#comprar">Pedir cotação exata</a></div>`;
        return;
      }
      if (sol === "proj") {
        const pp = P.projeto;
        out.innerHTML = `<div class="valor">${pp ? "A partir de " + brl(Math.min(...Object.values(pp).filter(Boolean))) : "Valor <span>sob medida</span>"}</div><ul><li>Área do estudo: ${n2(area, 1)} m² (${q} × ${esc(fic.nome)})</li><li>Área útil acabada ≈ ${n2(util, 1)} m²</li><li>Plantas, cortes, fachadas e quadro de áreas</li><li>Maquete 3D interativa + filme + imagens</li><li>Projeto legal e executivo (opcionais)</li><li>ART do engenheiro responsável</li></ul><small>O valor do projeto é fechado após a análise do seu croqui: preço justo, definitivo e sem adicionais escondidos.</small><div class="acoes"><a class="btn btn-laranja" href="#croqui">Enviar meu croqui</a></div>`;
        return;
      }
      const pad = v("padrao").value, m2 = P.execucaoM2[pad];
      add(`Execução completa ${pad} (${n2(area, 1)} m²)`, area * m2[0], area * m2[1]);
      if (v("deck").checked) { const a = +v("deckm2").value || 0; add(`Deck (${a} m²)`, a * P.extras.deck[0], a * P.extras.deck[1]); }
      if (v("pergolado").checked) { const a = +v("pergm2").value || 0; add(`Pergolado (${a} m²)`, a * P.extras.pergolado[0], a * P.extras.pergolado[1]); }
      if (v("cobertura").checked) add("Cobertura independente", area * 1.15 * P.extras.cobertura[0], area * 1.15 * P.extras.cobertura[1]);
      if (v("fundacao").checked) add("Fundação (por módulo)", q * P.extras.fundacao[0], q * P.extras.fundacao[1]);
      if (v("solar").checked) add("Energia solar", P.extras.solar[0], P.extras.solar[1]);
      if (v("piscina").checked) add("Piscina em container", P.extras.piscina[0], P.extras.piscina[1]);
      const dias = Math.round(40 + q * 18), dias2 = Math.round(60 + q * 28);
      out.innerHTML = `<div class="valor">${brl(lo)} <span>a</span> ${brl(hi)}</div><ul>${itens.map(i => `<li>${i}</li>`).join("")}<li>Área construída: ${n2(area, 1)} m² · útil ≈ ${n2(util, 1)} m²</li><li>Prazo estimado: ${dias} a ${dias2} dias corridos</li></ul><small>Estimativa de referência (projeto exclusivo incluso na execução). Não inclui terreno, taxas de prefeitura e cartório e ligações nas concessionárias. O valor fechado sai da análise do croqui.</small><div class="acoes"><a class="btn btn-laranja" href="#croqui">Enviar meu croqui</a><a class="btn btn-linha" href="#" data-chat="Quero fechar">Quero fechar</a></div>`;
      out.querySelector("[data-chat]").onclick = e => { e.preventDefault(); window.BC_chat && window.BC_chat.perguntar("Quero fechar"); };
    };
    f.addEventListener("input", calc); f.addEventListener("change", calc); f.onsubmit = e => e.preventDefault(); calc();
  }

  /* ---------- dúvidas ---------- */
  function faq() {
    const sel = ["preco", "croqui", "prefeitura", "pe_direito", "termico", "acustico", "ferrugem", "vida_util", "fundacao", "empilhar", "balanco", "recorte", "prazo_obra", "financiamento", "usado", "transporte", "piso", "condominio", "kitnet", "comercio", "piscina", "mudar", "garantia", "normas"];
    const titulos = { preco: "Quanto custa uma casa container?", croqui: "Como funciona o projeto a partir do croqui?", prefeitura: "Precisa aprovar na prefeitura?", pe_direito: "Qual a diferença entre Dry e High Cube? E o pé-direito?", termico: "Casa container esquenta muito?", acustico: "E o barulho da chuva?", ferrugem: "Container enferruja?", vida_util: "Quanto tempo dura uma casa container?", fundacao: "Como é feita a fundação?", empilhar: "Posso fazer sobrado empilhando containers?", balanco: "Dá para fazer balanço?", recorte: "Posso abrir paredes e unir containers?", prazo_obra: "Qual o prazo da obra?", financiamento: "Dá para financiar?", usado: "Container usado é seguro?", transporte: "Como o container chega ao terreno?", piso: "O piso original do container serve?", condominio: "Pode construir em condomínio?", kitnet: "Container é bom para kitnets de aluguel?", comercio: "E para comércio, café ou escritório?", piscina: "Como é a piscina em container?", mudar: "Posso mudar a casa de lugar depois?", garantia: "Qual a garantia?", normas: "Quais normas técnicas vocês seguem?" };
    const box = $("#faq");
    box.innerHTML = sel.map(id => { const e = D.kb.find(x => x.id === id); return e ? `<details data-k="${esc(e.k.join(" "))}"><summary>${esc(titulos[id])}</summary><div class="resp">${e.r.replace(/\{email\}/g, esc(C.email))}</div></details>` : ""; }).join("");
    const nrm = t => t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const bu = $("#busca-faq");
    bu.addEventListener("input", () => { const q = nrm(bu.value).trim(); box.querySelectorAll("details").forEach(d => d.classList.toggle("oculta", !!q && !nrm(d.textContent + " " + d.dataset.k).includes(q))); });
    const perg = () => { if (bu.value.trim()) window.BC_chat.perguntar(bu.value.trim()); else window.BC_chat.abrir(); };
    $("#busca-perguntar").onclick = perg; bu.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); perg(); } });
  }

  /* ---------- formulários ---------- */
  function formularios() {
    const fc = $("#form-croqui"), fp = $("#form-comprar");
    fc.action = C.formEndpoint; fc.insertAdjacentHTML("beforeend", `<input type="hidden" name="_next" value="${esc(new URL("obrigado.html", location.href).href)}">`);
    fc.addEventListener("submit", e => {
      const st = $("#status-croqui");
      if (!fc.checkValidity()) { e.preventDefault(); fc.reportValidity(); return; }
      if (fc._honey.value) { e.preventDefault(); return; }
      const tot = Array.from($("#arquivo").files).reduce((s, f) => s + f.size, 0);
      if (tot > 10 * 1024 * 1024) { e.preventDefault(); st.className = "form-status erro"; st.textContent = "Os arquivos passam de 10 MB. Reduza as fotos ou envie um PDF menor."; return; }
      const qualif = /projeto/i.test(fc.Solucao.value) && /imediat|30 dias|3 meses/i.test(fc.Inicio.value) && !/mais de/i.test(fc.Inicio.value);
      try { sessionStorage.setItem("bc_lead", JSON.stringify({ nome: fc.Nome.value, sol: fc.Solucao.value, cidade: fc.Cidade.value, inicio: fc.Inicio.value, terreno: fc.Terreno.value, q: qualif })); } catch (x) { }
      window.BC_avisar("Novo croqui - Bruce Containers", `${fc.Nome.value} · ${fc.Cidade.value}\n${fc.Solucao.value} · início: ${fc.Inicio.value}\n${fc.Telefone.value} · ${fc.email.value}`);
      st.className = "form-status"; st.textContent = "Enviando o seu croqui…";
    });
    fp.addEventListener("submit", async e => {
      e.preventDefault(); const st = $("#status-comprar");
      if (!fp.checkValidity()) { fp.reportValidity(); return; }
      if (fp._honey.value) return;
      const dados = Object.fromEntries(new FormData(fp)); delete dados._honey;
      st.className = "form-status"; st.textContent = "Enviando…";
      try {
        const r = await fetch(C.formEndpoint.replace("formsubmit.co/", "formsubmit.co/ajax/"), { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(dados) });
        if (!r.ok) throw 0;
        window.BC_avisar("Pedido de container - Bruce Containers", `${dados.Nome} · ${dados.Quantidade} × ${dados.Modelo} · CEP ${dados.CEP}\n${dados.Telefone || ""} · ${dados.email}`);
        st.className = "form-status ok"; st.textContent = "Pedido recebido! Você vai receber a cotação com frete no seu e-mail."; fp.reset(); $("#compra-modelo").value = "40HC";
      } catch (x) { st.className = "form-status erro"; st.innerHTML = `Não foi possível enviar agora. Escreva para <a href="mailto:${esc(C.email)}">${esc(C.email)}</a>.`; }
    });
  }

  /* ---------- publicação da música pelo dono (usa o acesso cifrado do painel) ---------- */
  async function publicarMusica(f, tr) {
    const pac = (() => { try { return localStorage.getItem("bc_painel_v1"); } catch (e) { return null; } })();
    if (!pac) { alert("Música tocando só neste computador.\n\nPara todos os visitantes ouvirem, ligue o painel uma vez em /painel.html e depois troque a música por aqui."); return; }
    if (!confirm("Publicar \"" + f.name + "\" para todos os visitantes do site?")) return;
    const senha = prompt("Senha do painel:"); if (!senha) return;
    const b64 = buf => { let s = ""; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
    const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
    let S;
    try {
      const p = JSON.parse(pac);
      const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(senha), "PBKDF2", false, ["deriveKey"]);
      const k = await crypto.subtle.deriveKey({ name: "PBKDF2", salt: unb64(p.s), iterations: 310000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["decrypt"]);
      S = JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(p.i) }, k, unb64(p.c))));
    } catch (e) { alert("Senha incorreta."); return; }
    const gh = async (cam, op = {}) => {
      const r = await fetch(`https://api.github.com/repos/${encodeURIComponent(S.dono)}/${encodeURIComponent(S.repo)}/contents/${cam.split("/").map(encodeURIComponent).join("/")}`, { method: op.method || "GET", cache: "no-store", headers: { Authorization: "Bearer " + S.token, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", ...(op.body ? { "Content-Type": "application/json" } : {}) }, body: op.body ? JSON.stringify(op.body) : undefined });
      if (r.status === 404 && !op.method) return null; if (!r.ok) throw new Error("GitHub " + r.status); return r.json();
    };
    const nome = f.name.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9.]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "musica.mp3";
    const titulo = f.name.replace(/\.[^.]+$/, "");
    const rot = tr.textContent; tr.textContent = "Publicando…";
    try {
      const ex = await gh("musica/" + nome).catch(() => null);
      await gh("musica/" + nome, { method: "PUT", body: { message: "Música do site", content: b64(await f.arrayBuffer()), ...(ex && ex.sha ? { sha: ex.sha } : {}) } });
      const j = await gh("conteudo.json");
      const dados = j ? JSON.parse(new TextDecoder().decode(unb64(j.content.replace(/\n/g, "")))) : {};
      dados.musicaDeHoje = { arquivo: nome, titulo };
      const txt = new TextEncoder().encode(JSON.stringify(dados, null, 2));
      await gh("conteudo.json", { method: "PUT", body: { message: "Música de hoje", content: b64(txt), ...(j ? { sha: j.sha } : {}) } });
      tr.textContent = "✓ Publicada para todos";
      alert("Pronto! Em poucos minutos todos os visitantes do site ouvem: " + titulo);
    } catch (e) { tr.textContent = rot; alert("Não foi possível publicar agora (" + e.message + "). Confira a internet e tente de novo."); }
  }

  /* ---------- música de fundo ---------- */
  function musica() {
    const bt = $("#som"), au = $("#audio");
    const dias = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"];
    const esc_ = (C.musicaDeHoje && C.musicaDeHoje.arquivo) ? C.musicaDeHoje : (C.programacaoSemanal[dias[new Date().getDay()]] || {});
    let arquivo = esc_.arquivo ? (/^https?:/.test(esc_.arquivo) ? esc_.arquivo : "musica/" + esc_.arquivo.replace(/^\/?musica\//, "")) : "";
    // troca de música no próprio computador (prévia local ou endereço com ?dono)
    const dono = location.protocol === "file:" || /[?&]dono\b/.test(location.search);
    const db = () => new Promise((ok, erro) => { const r = indexedDB.open("bc_musica", 1); r.onupgradeneeded = () => r.result.createObjectStore("m"); r.onsuccess = () => ok(r.result); r.onerror = erro; });
    const guardar = async f => { const d = await db(); await new Promise(ok => { const t = d.transaction("m", "readwrite"); t.objectStore("m").put({ f, nome: f.name }, "atual"); t.oncomplete = ok; }); };
    const ler = async () => { const d = await db(); return new Promise(ok => { const q = d.transaction("m").objectStore("m").get("atual"); q.onsuccess = () => ok(q.result || null); q.onerror = () => ok(null); }); };
    if (dono && window.indexedDB) {
      ler().then(r => { if (r && r.f) { arquivo = URL.createObjectURL(r.f); bt.title = "Tocando: " + r.nome; } }).catch(() => { });
      const tr = document.createElement("button"); tr.type = "button"; tr.className = "som som-trocar"; tr.textContent = "Trocar música"; tr.title = "Escolher um MP3 do computador";
      const inp = document.createElement("input"); inp.type = "file"; inp.accept = "audio/*"; inp.hidden = true;
      tr.onclick = () => inp.click();
      inp.onchange = async () => {
        const f = inp.files[0]; if (!f) return;
        try { await guardar(f); } catch (e) { }
        arquivo = URL.createObjectURL(f); bt.title = "Tocando: " + f.name; desligar(); ligar();
        tr.textContent = "♪ " + f.name.replace(/\.[^.]+$/, "").slice(0, 22);
        if (location.protocol !== "file:") publicarMusica(f, tr);
      };
      bt.after(tr); tr.after(inp);
    }
    if (esc_.titulo) bt.title = "Tocando hoje: " + esc_.titulo;
    au.volume = C.volumeMusica;
    let ctx = null, nos = null, tocando = false;
    function ambiente() {
      // trilha ambiente própria, gerada no navegador (acordes suaves em loop)
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      const mestre = ctx.createGain(); mestre.gain.value = 0; mestre.connect(ctx.destination);
      const filtro = ctx.createBiquadFilter(); filtro.type = "lowpass"; filtro.frequency.value = 1400; filtro.connect(mestre);
      const atraso = ctx.createDelay(); atraso.delayTime.value = .42; const fb = ctx.createGain(); fb.gain.value = .35; atraso.connect(fb); fb.connect(atraso); atraso.connect(filtro);
      const acordes = [[220, 277.18, 329.63, 415.3], [196, 246.94, 293.66, 369.99], [174.61, 220, 261.63, 329.63], [196, 246.94, 293.66, 392]];
      let i = 0, timer;
      function toca() {
        const t = ctx.currentTime, ac = acordes[i++ % acordes.length];
        ac.forEach((f, k) => { const o = ctx.createOscillator(), g = ctx.createGain(); o.type = k ? "sine" : "triangle"; o.frequency.value = f; o.detune.value = (k - 1.5) * 4; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.06, t + 1.6); g.gain.linearRampToValueAtTime(0, t + 7.5); o.connect(g); g.connect(filtro); g.connect(atraso); o.start(t); o.stop(t + 7.6); });
        const n = ctx.createOscillator(), gn = ctx.createGain(); n.type = "sine"; n.frequency.value = ac[2] * 2; gn.gain.setValueAtTime(0, t + 2); gn.gain.linearRampToValueAtTime(.025, t + 2.1); gn.gain.exponentialRampToValueAtTime(.0001, t + 5); n.connect(gn); gn.connect(atraso); n.start(t + 2); n.stop(t + 5.2);
        timer = setTimeout(toca, 6000);
      }
      toca(); mestre.gain.linearRampToValueAtTime(C.volumeMusica, ctx.currentTime + 2);
      return { parar() { clearTimeout(timer); mestre.gain.linearRampToValueAtTime(0, ctx.currentTime + .6); setTimeout(() => mestre.disconnect(), 800); } };
    }
    function ligar() {
      if (arquivo) { au.src = arquivo; au.play().catch(() => { nos = ambiente(); }); }
      else { if (ctx && ctx.state === "suspended") ctx.resume(); nos = ambiente(); }
      tocando = true; bt.classList.add("tocando"); ls.set("bc_musica", "1");
    }
    function desligar() { au.pause(); au.removeAttribute("src"); if (nos) { nos.parar(); nos = null; } tocando = false; bt.classList.remove("tocando"); ls.set("bc_musica", "0"); }
    bt.onclick = () => tocando ? desligar() : ligar();
    if (ls.get("bc_musica") !== "0") {
      const primeira = () => { if (!tocando && ls.get("bc_musica") !== "0") ligar(); removeEventListener("pointerdown", primeira); };
      addEventListener("pointerdown", primeira, { once: true });
    }
  }

  /* ---------- efeitos e app ---------- */
  function revelar() {
    const els = $$(".previa-form, .sec-cab, .card-sol, .galeria figure, .passos li, .ficha, .simulador, .form, .faq, .eng > div:first-child, .assina");
    els.forEach(e => e.classList.add("revelar"));
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visivel"); io.unobserve(e.target); } }), { threshold: .12 });
    els.forEach(e => io.observe(e));
  }
  function registrarApp() { if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => { }); }
})();
