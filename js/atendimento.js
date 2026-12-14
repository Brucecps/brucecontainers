/* Bruce Containers · atendimento 24h */
(function () {
  const C = window.BC_CONFIG, D = window.BC_DADOS;
  const $ = s => document.querySelector(s);
  const norm = t => (t || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9\s'.,-]/g, " ").replace(/\s+/g, " ").trim();
  const fmt = n => n.toLocaleString("pt-BR", { maximumFractionDigits: 1 });
  const brl = n => "R$ " + Math.round(n).toLocaleString("pt-BR");
  const preencher = s => s.replace(/\{wa\}/g, C.whatsappExibicao).replace(/\{email\}/g, C.email);

  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 1) return 9;
    const m = []; for (let i = 0; i <= a.length; i++) { m[i] = [i]; }
    for (let j = 1; j <= b.length; j++) m[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      m[i][j] = Math.min(m[i - 1][j] + 1, m[i][j - 1] + 1, m[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return m[a.length][b.length];
  }

  let kbc = null, kbn = 0;
  const KB = () => { if (!kbc || kbn !== D.kb.length) { kbc = D.kb.map(e => ({ ...e, kn: e.k.map(norm) })); kbn = D.kb.length; } return kbc; };
  function buscar(texto) {
    const t = " " + norm(texto) + " ", toks = t.trim().split(" ");
    const res = [];
    for (const e of KB()) {
      let sc = 0;
      for (const k of e.kn) {
        const w = k.split(" ").length;
        if (t.includes(" " + k + " ") || (w > 1 && t.includes(k))) sc += w * 2 + 1;
        else if (w === 1 && k.length >= 5 && toks.some(x => x.length >= 5 && lev(x, k) <= 1)) sc += 1.5;
      }
      if (sc > 0) res.push({ e, sc });
    }
    res.sort((a, b) => b.sc - a.sc);
    return res;
  }

  /* ---------- cálculos rápidos dentro da conversa ---------- */
  function calcular(texto) {
    const t = norm(texto);
    let m = t.match(/(\d+)\s*(?:x\s*)?(?:containers?|conteiners?|modulos?)?\s*(?:de\s*)?(10|20|40)\s*(?:pes|')?\s*(hc|high cube|dc|dry)?/);
    if (m && /(m2|metro|area|quanto|custa|cabe|tamanho|preco|valor)/.test(t) && /(container|conteiner|modulo|pes|hc|dry)/.test(t)) {
      const n = +m[1], p = m[2], hc = m[3] ? /h/.test(m[3]) : (p !== "10" && /hc|high|alto/.test(t));
      const f = D.fichas.find(x => x.id === p + (hc ? "HC" : "DC")) || D.fichas.find(x => x.id === p + "DC");
      const ext = n * f.areaExt, util = n * f.util.area;
      const pr = C.precos.execucaoM2;
      return `Cálculo para <b>${n} × ${f.nome}</b>:<br>• Área construída (externa): <b>${fmt(ext)} m²</b><br>• Área interna bruta: ${fmt(n * f.areaInt)} m²<br>• Área útil acabada (padrão Bruce Containers): <b>≈ ${fmt(util)} m²</b>, pé-direito livre ≈ ${f.util.pd.toFixed(2).replace(".", ",")} m<br>• Estimativa de execução completa: <b>${brl(ext * pr.essencial[0])} a ${brl(ext * pr.premium[1])}</b> (do essencial ao premium, sem terreno, fundação e taxas).<br>Unindo módulos lado a lado, a área cresce sem perder largura útil: o vão central integrado fica com até ~4,8 m. Para o valor fechado, me mande o croqui.`;
    }
    m = t.match(/calha.*?(\d+[.,]?\d*)\s*m2|(\d+[.,]?\d*)\s*m2.*calha/);
    if (m) {
      const A = parseFloat((m[1] || m[2]).replace(",", ".")), I = 150, Q = I * A / 60;
      return `Pré-dimensionamento pela <b>NBR 10844</b>, com intensidade de projeto I = ${I} mm/h (referência para o interior paulista, período de retorno de 5 anos — no projeto uso a intensidade oficial da sua cidade):<br>Q = I·A/60 = ${I} × ${fmt(A)} / 60 = <b>${fmt(Q)} L/min</b>.<br>Depois verifico a seção da calha por Manning (n = 0,011 para metal, declividade ≥ 0,5%) e os condutores verticais pelo ábaco da norma. Esse cálculo completo entra no projeto executivo.`;
    }
    return null;
  }


  /* ---------- viabilidade de aprovação por município ---------- */
  const NAO_CIDADE = /^(prefeitura|minha cidade|meu terreno|terreno|condominio|container|conteiner|casa|lote|zona rural|area rural|sitio|chacara|projeto|obra|sp|sao paulo estado|brasil|cidade)$/;
  function municipio(txt) {
    const t = norm(txt);
    if (!/(aprova|prefeitura|alvara|legaliz|regulariz|habite|permitid|constru|instal|colocar|aceita|liberad|licenc)/.test(t)) return null;
    const re = /(?:^|\s)(?:em|no|na|de|da|do|para|pra)\s+([A-Za-zÀ-ú][A-Za-zÀ-ú'. ]{2,40})/gi; let cid = null, uf = "", mm;
    const VERBOS = /\s+(aprova|aceita|permite|libera|autoriza|deixa|pode|e|é|tambem|também|sim|mesmo|ai|aí)(\s.*)?$/i;
    while ((mm = re.exec(txt))) {
      re.lastIndex = mm.index + mm[0].length - mm[1].length;
      let c = mm[1].split(/[?.!,;]/)[0].replace(VERBOS, "").trim().replace(/^(cidade de|municipio de|município de|prefeitura de|prefeitura da|prefeitura do)\s+/i, "");
      const resto = txt.slice(mm.index + mm[0].length).match(/^\s*[-\/]\s*([A-Za-z]{2})\b/);
      if (c && !NAO_CIDADE.test(norm(c)) && !/(aprov|constr|instal|container|casa|terreno|prefeitura|projeto|alvar)/.test(norm(c)) && c.split(" ").length <= 4) { cid = c; uf = resto ? "-" + resto[1].toUpperCase() : ""; break; }
    }
    if (!cid) return null;
    cid = cid.split(" ").map(w => /^(de|da|do|das|dos|e)$/i.test(w) ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()).join(" ");
    const n = norm(cid);
    let esp = "";
    if (n === "campinas") esp = "<br><br><b>Em Campinas</b>, conheço bem o caminho: o uso e a ocupação do lote seguem a <b>LC 208/2018</b> e a obra, o <b>Código de Projetos e Execuções de Obras (LC 09/2003)</b>. O protocolo é 100% digital no <b>Aprova Fácil</b>, e para habitação unifamiliar existe a rota <b>\"Construa Já\"</b>, em que o alvará sai após a validação automática dos parâmetros, com a declaração de responsabilidade do engenheiro. A base de tudo é a <b>Ficha do Cadastro Físico do Imóvel</b>, que traz a zona e os índices do seu lote.";
    else if (/hortolandia|sumare|valinhos|vinhedo|paulinia|indaiatuba|americana|nova odessa|jaguariuna|monte mor|santa barbara|limeira|piracicaba|jundiai|itatiba|sorocaba|sao paulo|ribeirao preto|sao jose dos campos/.test(n)) esp = `<br><br>Já atuo na região de <b>${cid}</b>: o Eng. Bruce elabora o projeto legal no padrão de pranchas e documentos dessa prefeitura, para aprovar sem comunique-se.`;
    return `Ótima pergunta, e a resposta curta é: <b>sim, em regra é possível aprovar uma casa container no município de ${cid}${uf}</b>. Para a prefeitura, a casa container fixa no terreno é uma <b>edificação</b> como qualquer outra: o que decide a aprovação não é o material, e sim se o projeto atende às regras do <b>seu lote</b>.<br><br>O que a prefeitura de ${cid} vai analisar:<br>• <b>Zoneamento</b> (Plano Diretor e lei de uso e ocupação do solo): se o uso residencial ou comercial é permitido na zona;<br>• <b>Taxa de ocupação, coeficiente de aproveitamento, recuos, permeabilidade e gabarito</b>;<br>• <b>Código de obras</b>: pé-direito mínimo dos cômodos (por isso uso o High Cube), iluminação e ventilação, sanitários;<br>• Em condomínio, também o <b>regulamento interno</b>.<br><br>O caminho: consulta de uso do solo / ficha do lote → projeto legal com memorial e quadro de áreas → <b>ART</b> → <b>alvará</b> → obra → <b>Habite-se</b> → averbação na matrícula.${esp}<br><br>Para confirmar a viabilidade do <b>seu</b> lote com precisão, me passe o endereço ou a inscrição do IPTU junto com o croqui: o Eng. Bruce consulta os parâmetros oficiais antes de projetar.`;
  }

  /* ---------- interface ---------- */
  let aberto = false, falhas = 0, triagem = null, hist = [];
  const box = $("#chat"), corpo = $("#chat-corpo"), entrada = $("#chat-entrada");
  function salvar() { try { sessionStorage.setItem("bc_chat", JSON.stringify(hist.slice(-40))); } catch (e) { } }
  function bolha(html, quem, chips, acao) {
    const d = document.createElement("div"); d.className = "msg " + quem; d.innerHTML = html; corpo.appendChild(d);
    if (acao) {
      const mapa = { simulador: ["Abrir o simulador", "#orcamento"], croqui: ["Enviar meu croqui", "#croqui"], comprar: ["Pedido de container", "#comprar"], previa: ["Gerar minha prévia A1", "#previa"] };
      if (mapa[acao]) { const a = document.createElement("a"); a.className = "chat-acao"; a.href = mapa[acao][1]; a.textContent = mapa[acao][0]; a.onclick = () => { if (innerWidth < 760) fechar(); }; d.appendChild(a); }
    }
    if (chips && chips.length) {
      const c = document.createElement("div"); c.className = "chips";
      chips.forEach(x => { const b = document.createElement("button"); b.type = "button"; b.textContent = x; b.onclick = () => { c.remove(); enviar(x); }; c.appendChild(b); });
      corpo.appendChild(c);
    }
    corpo.scrollTop = corpo.scrollHeight;
    hist.push({ q: quem, h: html }); salvar();
    return d;
  }
  function digitando(ms, fn) {
    const d = document.createElement("div"); d.className = "msg bot digitando"; d.innerHTML = "<i></i><i></i><i></i>"; corpo.appendChild(d); corpo.scrollTop = corpo.scrollHeight;
    setTimeout(() => { d.remove(); fn(); }, ms);
  }
  const responder = (html, chips, acao) => { const id = VOZ.prox; VOZ.prox = null; digitando(Math.min(2200, 500 + html.replace(/<[^>]+>/g, "").length * 4), () => { const h = preencher(html); const el = bolha(h, "bot", chips, acao); falar(h, el, id); }); };


  /* ---------- voz da Avrill (respostas em áudio) e microfone ---------- */
  const VOZ = { ligada: true, voz: null, prox: null };
  try { if (localStorage.getItem("bc_voz") === "0") VOZ.ligada = false; } catch (e) { }
  function escolherVoz() {
    if (!("speechSynthesis" in window)) return;
    const vs = speechSynthesis.getVoices().filter(v => /^pt(-|_)?BR/i.test(v.lang) || /portugu[eê]s do brasil/i.test(v.name));
    const pref = [/francisca/i, /thalita/i, /luciana/i, /google portugu[eê]s do brasil/i, /vit[oó]ria/i, /maria/i, /female|feminina|mulher/i];
    VOZ.voz = null; for (const p of pref) { const v = vs.find(x => p.test(x.name)); if (v) { VOZ.voz = v; break; } }
    if (!VOZ.voz) VOZ.voz = vs.find(v => !/daniel|ricardo|antonio|ant[oô]nio|male/i.test(v.name)) || vs[0] || null;
  }
  if ("speechSynthesis" in window) { escolherVoz(); speechSynthesis.onvoiceschanged = escolherVoz; }
  const AUD = new Audio(); AUD.preload = "auto";
  function pararVoz() { try { AUD.pause(); } catch (e) { } if ("speechSynthesis" in window) speechSynthesis.cancel(); document.querySelectorAll(".msg.falando").forEach(x => x.classList.remove("falando")); }
  const audioDe = id => (window.BC_AUDIO && window.BC_AUDIO[id]) || ("audio/" + id + ".mp3");
  const vozNatural = () => VOZ.voz && /natural|online|neural|premium|enhanced/i.test(VOZ.voz.name);
  function tocar(arq, el) { AUD.src = arq; if (el) { el.classList.add("falando"); AUD.onended = () => el.classList.remove("falando"); } AUD.play().catch(() => { }); }
  function falar(html, el, id) {
    if (!VOZ.ligada) return; pararVoz();
    if (id && !/^extra/.test(id)) { AUD.onerror = () => { AUD.onerror = null; sintetizar(html, el); }; return tocar(audioDe(id), el); }
    if (vozNatural()) return sintetizar(html, el);
    AUD.onerror = null; tocar(audioDe("generico"), el);
  }
  function sintetizar(html, bolhaEl) {
    if (!("speechSynthesis" in window)) return;
    let t = html.replace(/<br\s*\/?>/gi, ". ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/[•·]/g, ", ").replace(/R\$\s?/g, "R$ ")
      .replace(/\bNBR\b/g, "N B R").replace(/\bART\b/g, "A R T").replace(/\bm²/g, " metros quadrados").replace(/\bm³/g, " metros cúbicos").replace(/(\d),(\d)/g, "$1 vírgula $2").replace(/\s+/g, " ").trim();
    const partes = t.match(/[^.!?;:]+[.!?;:]*/g) || [t];
    partes.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p.trim()); u.lang = "pt-BR"; if (VOZ.voz) u.voice = VOZ.voz;
      u.rate = 0.96; u.pitch = 1.08; u.volume = 1;
      if (bolhaEl && i === 0) u.onstart = () => bolhaEl.classList.add("falando");
      if (bolhaEl && i === partes.length - 1) u.onend = () => bolhaEl.classList.remove("falando");
      speechSynthesis.speak(u);
    });
  }
  const btVoz = document.getElementById("chat-voz");
  if (btVoz) {
    btVoz.classList.toggle("ligado", VOZ.ligada); btVoz.textContent = VOZ.ligada ? "🔊" : "🔈";
    btVoz.onclick = () => { VOZ.ligada = !VOZ.ligada; btVoz.classList.toggle("ligado", VOZ.ligada); btVoz.textContent = VOZ.ligada ? "🔊" : "🔈"; if (!VOZ.ligada) pararVoz(); try { localStorage.setItem("bc_voz", VOZ.ligada ? "1" : "0"); } catch (e) { } };
  }
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition, btMic = document.getElementById("chat-mic");
  if (btMic) {
    if (!SR) btMic.hidden = true;
    else {
      let rec = null;
      btMic.onclick = () => {
        if (rec) { rec.stop(); return; }
        pararVoz();
        rec = new SR(); rec.lang = "pt-BR"; rec.interimResults = true; rec.maxAlternatives = 1;
        let final = "";
        rec.onresult = e => { let it = ""; for (let i = e.resultIndex; i < e.results.length; i++) { if (e.results[i].isFinal) final += e.results[i][0].transcript; else it += e.results[i][0].transcript; } entrada.value = (final + it).trim(); };
        rec.onend = () => { btMic.classList.remove("ouvindo"); rec = null; const v = entrada.value.trim(); if (v) { entrada.value = ""; enviar(v); } };
        rec.onerror = () => { btMic.classList.remove("ouvindo"); };
        btMic.classList.add("ouvindo"); rec.start();
      };
    }
  }

  /* ---------- triagem para o contato pessoal ---------- */
  const T = {
    inicio() { triagem = { passo: 1 }; (VOZ.prox = "tri1"), responder("Vamos lá. <b>1/4</b> — Qual destas soluções você deseja contratar?", ["Projeto exclusivo customizado", "Projeto + execução da obra", "Comprar container", "Ainda estou pesquisando"]); },
    passo(txt) {
      const t = norm(txt), g = triagem;
      if (g.passo === 1) {
        if (/compr/.test(t)) { triagem = null; return void (VOZ.prox = "tri_compra") || responder("Perfeito! Para compra de container, a cotação é feita por e-mail com o modelo, a quantidade e o CEP de entrega — assim você já recebe o valor com frete. É só preencher o pedido aqui no site.", ["Ver ficha técnica dos containers", "Container usado é seguro?"], "comprar"); }
        if (/pesquis/.test(t)) { triagem = null; return void (VOZ.prox = "tri_pesq") || responder("Fique à vontade! Pesquisar com calma é o melhor caminho. Eu sigo aqui para responder tudo o que você quiser, e o simulador te dá uma estimativa na hora. Quando decidir, é só me dizer \"quero fechar\".", ["Simular meu orçamento", "Quanto custa uma casa container?", "Como funciona o projeto pelo croqui?"]); }
        if (!/projeto|execu|obra/.test(t)) return void (VOZ.prox = "tri_repete") || responder("Só para eu te encaminhar certinho: qual das opções você deseja?", ["Projeto exclusivo customizado", "Projeto + execução da obra", "Comprar container", "Ainda estou pesquisando"]);
        g.solucao = /execu|obra/.test(t) ? "Projeto exclusivo + execução da obra" : "Projeto exclusivo customizado"; g.passo = 2;
        return void (VOZ.prox = "tri2") || responder("Ótima escolha. <b>2/4</b> — Em qual cidade será a obra e você já tem o terreno?", ["Já tenho o terreno", "Estou comprando o terreno", "Ainda não tenho terreno"]);
      }
      if (g.passo === 2) {
        if (!g.terreno) { g.terreno = txt; return void (VOZ.prox = "tri2b") || responder("Anotado. E em qual <b>cidade/estado</b>? (pode digitar)"); }
        g.cidade = txt; g.passo = 3;
        return void (VOZ.prox = "tri3") || responder("<b>3/4</b> — Para quando você pretende iniciar o projeto?", ["Imediatamente", "Em até 30 dias", "Em até 3 meses", "Mais de 3 meses"]);
      }
      if (g.passo === 3) {
        g.inicio = txt;
        if (/mais de|ainda nao sei|sem pressa|ano que vem/.test(t)) {
          triagem = null;
          return void (VOZ.prox = "tri_longe") || responder("Entendido, e faz todo sentido planejar com antecedência. Como o início ainda está mais distante, o melhor caminho agora é me mandar o croqui pelo formulário: o Eng. Bruce analisa e te responde por e-mail com as orientações e a proposta. E eu continuo aqui para qualquer dúvida técnica.", ["Como funciona o projeto pelo croqui?", "Quanto custa uma casa container?"], "croqui");
        }
        g.passo = 4; return void (VOZ.prox = "tri4") || responder("<b>4/4</b> — Você já tem um croqui (desenho à mão) ou uma ideia do que quer?", ["Sim, já tenho o croqui", "Tenho a ideia, ainda sem desenho"]);
      }
      if (g.passo === 4) { g.croqui = txt; g.passo = 5; return void (VOZ.prox = "tri5") || responder("Para eu te apresentar ao Eng. Bruce: qual o seu <b>nome</b>?"); }
      if (g.passo === 5) { g.nome = txt.replace(/^(meu nome e|me chamo|sou o|sou a)\s*/i, "").trim().slice(0, 60); g.passo = 6; return void (VOZ.prox = "tri6") || responder(`Muito prazer, <b>${g.nome}</b>! Confirmando: você deseja receber a proposta e <b>fechar o ${g.solucao.toLowerCase()}</b> agora?`, ["Sim, quero fechar", "Ainda não, quero só tirar dúvidas"]); }
      if (g.passo === 6) {
        triagem = null;
        if (!/^sim|quero fechar|quero sim|isso/.test(t)) return void (VOZ.prox = "tri_nao") || responder("Sem problema nenhum! Sigo aqui para te ajudar no que precisar. Quando estiver pronto, é só dizer \"quero fechar\".", ["Quanto custa uma casa container?", "O que vem no projeto?"]);
        const resumo = `Olá, Eng. Bruce! Sou ${g.nome}. Quero fechar: ${g.solucao}.\nTerreno: ${g.terreno} · Cidade: ${g.cidade}\nInício: ${g.inicio} · Croqui: ${g.croqui}\n(atendimento pelo site Bruce Containers)`;
        window.BC_avisar && window.BC_avisar("Cliente pronto para fechar", resumo);
        const url = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(resumo);
        digitando(900, () => {
          const d = bolha(`Perfeito, ${g.nome}! Você está pronto para falar diretamente com o <b>Eng. Bruce Flôres</b>. Toque no botão abaixo: a conversa já abre com o resumo do seu atendimento. Se tiver o croqui, envie por lá mesmo.`, "bot"); falar("", d, "tri_ok");
          const a = document.createElement("a"); a.className = "chat-wa"; a.href = url; a.target = "_blank"; a.rel = "noopener"; a.innerHTML = "Falar com o Eng. Bruce agora"; d.appendChild(a); corpo.scrollTop = corpo.scrollHeight;
        });
      }
    }
  };

  async function cerebro(pergunta) {
    if (!C.cerebroURL) return null;
    try {
      const ctl = new AbortController(); setTimeout(() => ctl.abort(), 30000);
      const msgs = hist.slice(-12).map(m => ({ role: m.q === "eu" ? "user" : "assistant", content: m.h.replace(/<[^>]+>/g, " ").slice(0, 1500) }));
      msgs.push({ role: "user", content: pergunta });
      const r = await fetch(C.cerebroURL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mensagens: msgs }), signal: ctl.signal });
      if (!r.ok) return null; const j = await r.json(); return j.resposta || null;
    } catch (e) { return null; }
  }

  async function enviar(txt) {
    txt = (txt || "").trim(); if (!txt) return;
    bolha(txt.replace(/</g, "&lt;"), "eu");
    const t = norm(txt);
    if (triagem) return T.passo(txt);
    if (/iniciar atendimento|quero fechar|fechar contrato|quero contratar|falar com o engenheiro|falar com o bruce|falar com alguem|falar com humano|atendente|whatsapp|telefone/.test(t)) {
      const e = KB().find(x => x.id === (/fechar|contrat/.test(t) ? "fechar" : "contato"));
      VOZ.prox = e.id; responder(e.r); return setTimeout(T.inicio, 1600);
    }
    const atalhos = { "simular meu orcamento": "#orcamento", "enviar meu croqui agora": "#croqui", "ver ficha tecnica dos containers": "#containers", "ver projetos": "#projetos" };
    if (atalhos[t]) { location.hash = atalhos[t]; if (innerWidth < 760) fechar(); return; }
    const calc = calcular(txt);
    if (calc) { falhas = 0; return void (VOZ.prox = "calc") || responder(calc, ["Simular meu orçamento", "Ver ficha técnica dos containers"]); }
    const mun = municipio(txt);
    if (mun) { falhas = 0; return void (VOZ.prox = "mun") || responder(mun, ["O que preciso para aprovar?", "Pode em condomínio?", "Enviar meu croqui agora"], "croqui"); }
    const r = buscar(txt);
    if (r.length && r[0].sc >= 1.5) {
      falhas = 0; const e = r[0].e;
      let html = e.r;
      if (r[1] && r[1].sc >= 3 && r[1].e.id !== e.id) html += `<br><br><b>E sobre ${r[1].e.k[0]}:</b> ${r[1].e.r}`;
      VOZ.prox = e.id; responder(html, e.s, e.acao);
      if (e.t) setTimeout(() => (VOZ.prox = "tri_convite") && responder("Se você já estiver decidido a iniciar o seu projeto exclusivo, posso te encaminhar agora ao Eng. Bruce.", ["Iniciar atendimento para fechar"]), 2600);
      return;
    }
    const resp = await cerebro(txt);
    if (resp) { falhas = 0; const seguro = String(resp).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>"); return responder(seguro, ["Enviar meu croqui agora", "Iniciar atendimento para fechar"]); }
    falhas++;
    if (falhas < 2) return void (VOZ.prox = "falha1") || responder("Boa pergunta! Para te responder com precisão, me conta um pouco mais: é sobre <b>preço</b>, <b>prazo</b>, <b>prefeitura/documentação</b>, <b>estrutura e fundação</b>, <b>conforto térmico</b>, <b>instalações</b> ou <b>compra de container</b>?", ["Quanto custa uma casa container?", "Precisa aprovar na prefeitura?", "Container esquenta muito?", "Como é feita a fundação?"]);
    falhas = 0;
    (VOZ.prox = "falha2"), responder("Essa é uma questão específica do seu caso, e merece a análise pessoal do engenheiro. Envie a sua pergunta junto com o croqui (ou fotos do terreno) pelo formulário: o Eng. Bruce responde por e-mail com a orientação técnica completa.", ["Iniciar atendimento para fechar", "Quanto custa uma casa container?"], "croqui");
  }

  function abrir() {
    box.classList.add("aberto"); aberto = true; $("#chat-botao").classList.add("oculto");
    if (!corpo.children.length) {
      let h = []; try { h = JSON.parse(sessionStorage.getItem("bc_chat") || "[]"); } catch (e) { }
      if (h.length) { h.forEach(m => { const d = document.createElement("div"); d.className = "msg " + m.q; d.innerHTML = m.h; corpo.appendChild(d); }); hist = h; corpo.scrollTop = corpo.scrollHeight; }
      else { const bv = document.createElement("div"); bv.className = "boas-vindas"; bv.innerHTML = '<img src="img/avrill-retrato.jpg" alt="Avrill"><div><b>Avrill</b><span>Assistente virtual da Bruce Containers, com a engenharia do Eng. Bruce Flôres. Atendo 24 horas.</span></div>'; corpo.appendChild(bv); const o = KB().find(x => x.id === "oi"); responder(o.r, o.s); }
    }
    setTimeout(() => entrada.focus(), 200);
  }
  function fechar() { pararVoz(); box.classList.remove("aberto"); aberto = false; $("#chat-botao").classList.remove("oculto"); }
  window.BC_chat = { abrir, fechar, perguntar: q => { abrir(); setTimeout(() => enviar(q), 350); } };
  $("#chat-botao").onclick = abrir; $("#chat-fechar").onclick = fechar;
  $("#chat-form").onsubmit = ev => { ev.preventDefault(); const v = entrada.value; entrada.value = ""; enviar(v); };
  document.querySelectorAll("[data-chat]").forEach(b => b.addEventListener("click", ev => { ev.preventDefault(); const q = b.getAttribute("data-chat"); q ? window.BC_chat.perguntar(q) : abrir(); }));
  setTimeout(() => { if (!aberto && !sessionStorage.getItem("bc_conv")) { $("#chat-convite").classList.add("ver"); try { sessionStorage.setItem("bc_conv", "1"); } catch (e) { } setTimeout(() => $("#chat-convite").classList.remove("ver"), 9000); } }, 7000);
})();
