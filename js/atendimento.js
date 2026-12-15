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
  let aberto = false, falhas = 0, hist = [];
  const box = $("#chat"), corpo = $("#chat-corpo"), entrada = $("#chat-entrada");
  // perfil do atendimento: dúvidas respondidas, insistências, entrevista do projeto
  let P = { resp: 0, insist: 0, ent: null, qual: false, seg: 0 };
  try { P = Object.assign(P, JSON.parse(sessionStorage.getItem("bc_perfil") || "{}")); } catch (e) { }
  const guardar = () => { try { sessionStorage.setItem("bc_perfil", JSON.stringify(P)); } catch (e) { } };
  function salvar() { try { sessionStorage.setItem("bc_chat", JSON.stringify(hist.slice(-40))); } catch (e) { } }

  /* respostas da base ajustadas ao atendimento sem pressa */
  const FECHAR_CHIP = "Quero iniciar meu projeto";
  const AJUSTE = {
    oi: { r: "Olá! Sou a <b>Avrill</b>, assistente global da <b>Bruce Containers</b> e assistente global pessoal do Engenheiro Bruce Flôres, filho do patriarca, o Engenheiro Elbio Flores, o grande herói que iniciou essa trajetória maravilhosa no vasto campo das engenharias. Trabalhamos fidedignamente com engenharia disruptiva de ponta e complacente à proveniência de todas as atualizações necessárias, afinco. Fique à vontade e sem pressa nenhuma: pode me perguntar sobre como iniciar meu projeto e como posso ter uma ideia de começar o meu projeto. Eu irei te ajudar em todas as etapas detalhadamente, com muita atenção e respeito exímio. Você também pode me perguntar sobre preço, prazo, prefeitura, normas, estrutura, fundação, conforto térmico, transporte ou financiamento. Eu respondo uma pergunta de cada vez, com calma. Por onde você gostaria de começar? Tenha um lindo dia na presença de Jesus, o Deus Todo-Poderoso, Criador dos Céus e da Terra. Ahhh! E não se esqueça: sem Jesus, nada feito! Definitivamente.", s: ["Como iniciar meu projeto?", "Como ter uma ideia para começar meu projeto?", "Quanto custa uma casa container por m²?", "O que está incluso no preço?", "Container compensa mais que alvenaria?", "Quero comprar um container: quais vocês vendem?", "Container novo (one trip) ou usado: qual escolher?", "Como funciona o frete e o içamento até o terreno?", "20 ou 40 pés, Dry ou High Cube: qual usar?", "Precisa aprovar na prefeitura?", "Container esquenta? Como fica o conforto térmico?", "Qual fundação o container precisa?", "Container enferruja com o tempo?", "Quanto tempo leva a obra?", "Dá para financiar ou parcelar?", "O que vem no Projeto Gold?"] },
    contato: { r: "Com todo prazer. Para qualquer dúvida, eu estou aqui 24 horas, com a engenharia do Eng. Bruce Flôres. Se preferir e-mail, escreva para <b>{email}</b>, de preferência já com o seu croqui: o Eng. Bruce responde pessoalmente. O contato direto com ele acontece na etapa do contrato, depois que todas as suas dúvidas estiverem esclarecidas.", s: ["Como funciona o projeto pelo croqui?", "Quanto custa uma casa container?"] },
    fechar: { r: "Que alegria saber do seu interesse! Antes do fechamento, eu esclareço com calma todas as suas dúvidas e preparo com você as informações do seu projeto. Quando estiver tudo claro, seguimos para a etapa do contrato.", s: ["Quero iniciar meu projeto", "O que vem no projeto?"] },
    robo: { r: "Eu sou a <b>Avrill</b>, assistente virtual 24h da Bruce Containers, com a engenharia do Eng. Bruce Flôres. O meu trabalho é esclarecer com calma todas as suas dúvidas técnicas, de preço, prazo e documentação, e acompanhar você em cada etapa até o seu projeto estar pronto para o contrato.", s: ["Quanto custa uma casa container?", "Como funciona o projeto pelo croqui?"] }
  };
  KB().forEach(e => {
    if (AJUSTE[e.id]) Object.assign(e, AJUSTE[e.id]);
    delete e.t;
    if (e.s) e.s = e.s.filter(x => !/iniciar atendimento|fechar/i.test(x));
  });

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
  // fila: uma mensagem de cada vez, com tempo de leitura e de "digitação" calmo
  let fila = Promise.resolve();
  function digitando(ms) {
    return new Promise(ok => {
      const d = document.createElement("div"); d.className = "msg bot digitando"; d.innerHTML = "<i></i><i></i><i></i>"; corpo.appendChild(d); corpo.scrollTop = corpo.scrollHeight;
      setTimeout(() => { d.remove(); ok(); }, ms);
    });
  }
  function responder(html, chips, acao, id) {
    const vid = id || VOZ.prox; VOZ.prox = null;
    const n = html.replace(/<[^>]+>/g, "").length;
    fila = fila.then(() => digitando(Math.min(6000, 1400 + n * 16))).then(() => { const h = preencher(html); const el = bolha(h, "bot", chips, acao); falar(h, el, vid); return esperaFala(); });
    return fila;
  }
  // espera a Avrill terminar de falar a resposta inteira antes da próxima mensagem
  function esperaFala() {
    return new Promise(ok => {
      setTimeout(async () => {
        if (!VOZ.ligada) return setTimeout(ok, 600);
        await falaAtual;
        if ("speechSynthesis" in window && (speechSynthesis.speaking || speechSynthesis.pending)) {
          const t0 = Date.now();
          await new Promise(r => { const iv = setInterval(() => { if ((!speechSynthesis.speaking && !speechSynthesis.pending) || Date.now() - t0 > 240000) { clearInterval(iv); r(); } }, 250); });
        }
        setTimeout(ok, 700);
      }, 150);
    });
  }
  const SEGUE = [
    ["segue1", "Ficou claro? Se quiser, eu detalho qualquer ponto com calma."],
    ["segue2", "Pode perguntar à vontade. Estou aqui sem pressa nenhuma."],
    ["segue3", "Quer que eu explique mais algum detalhe sobre isso?"]
  ];
  const MENU_CHIP = "Ver todas as perguntas";
  function acompanhar() { if (P.resp % 2 === 1) { const s = SEGUE[P.seg++ % SEGUE.length]; guardar(); responder(s[1], [MENU_CHIP], null, s[0]); } }

  /* ---------- voz da Avrill (respostas em áudio) e microfone ---------- */
  const VOZ = { ligada: true, voz: null, prox: null };
  try { if (localStorage.getItem("bc_voz") === "0") VOZ.ligada = false; } catch (e) { }
  function escolherVoz() {
    if (!("speechSynthesis" in window)) return;
    const vs = speechSynthesis.getVoices().filter(v => /^pt(-|_)?BR/i.test(v.lang) || /portugu[eê]s do brasil/i.test(v.name));
    const pref = [/thalita.*(natural|online)/i, /francisca.*(natural|online)/i, /(natural|online|neural).*(thalita|francisca|leila|yara|brenda|elza|manuela|giovanna|leticia)/i, /thalita/i, /francisca/i, /luciana/i, /google portugu[eê]s do brasil/i, /vit[oó]ria/i, /maria/i, /female|feminina|mulher/i];
    VOZ.voz = null; for (const p of pref) { const v = vs.find(x => p.test(x.name)); if (v) { VOZ.voz = v; break; } }
    if (!VOZ.voz) VOZ.voz = vs.find(v => !/daniel|ricardo|antonio|ant[oô]nio|male/i.test(v.name)) || vs[0] || null;
  }
  if ("speechSynthesis" in window) { escolherVoz(); speechSynthesis.onvoiceschanged = escolherVoz; }
  const AUD = new Audio(); AUD.preload = "auto";
  function pararVoz() { try { AUD.pause(); } catch (e) { } if ("speechSynthesis" in window) speechSynthesis.cancel(); document.querySelectorAll(".msg.falando").forEach(x => x.classList.remove("falando")); }
  const audioDe = id => (window.BC_AUDIO && window.BC_AUDIO[id]) || ((C.vozBase || "audio/") + id + ".mp3");
  const vozNatural = () => VOZ.voz && /natural|online|neural|premium|enhanced/i.test(VOZ.voz.name);
  let falaAtual = Promise.resolve();
  // toca a fala e só libera a próxima mensagem quando o áudio termina de verdade
  function tocar(arq, el) {
    falaAtual = new Promise(ok => {
      let feito = false, lim;
      const fim = () => { if (feito) return; feito = true; clearTimeout(lim); if (el) el.classList.remove("falando"); ok(); };
      const errAnt = AUD.onerror;
      AUD.onerror = e => { fim(); if (errAnt) errAnt(e); };
      AUD.onended = fim; AUD.onpause = () => { if (!AUD.ended && AUD.currentTime > 0) fim(); };
      AUD.onloadedmetadata = () => { clearTimeout(lim); lim = setTimeout(fim, ((isFinite(AUD.duration) ? AUD.duration : 120) + 6) * 1000); };
      lim = setTimeout(fim, 30000);
      AUD.src = arq; if (el) el.classList.add("falando");
      const pr = AUD.play(); if (pr && pr.catch) pr.catch(() => fim());
    });
    return falaAtual;
  }
  function falar(html, el, id) {
    if (!VOZ.ligada) return; pararVoz();
    if (id && !/^extra/.test(id)) { AUD.onerror = () => { AUD.onerror = null; sintetizar(html, el); }; return tocar(audioDe(id), el); }
    if (vozNatural()) return sintetizar(html, el);
    AUD.onerror = null; tocar(audioDe("generico"), el);
  }
  function sintetizar(html, bolhaEl) {
    if (!("speechSynthesis" in window)) return;
    let t = html.replace(/<br\s*\/?>/gi, ". ").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/[•·]/g, ", ").replace(/R\$\s?/g, "R$ ")
      .replace(/\bEng\./g, "engenheiro").replace(/\bNBR\b/g, "N B R").replace(/\bART\b/g, "A R T").replace(/\bm²/g, " metros quadrados").replace(/\bm³/g, " metros cúbicos").replace(/(\d),(\d)/g, "$1 vírgula $2").replace(/\s+/g, " ").trim();
    const partes = t.match(/[^.!?;:]+[.!?;:]*/g) || [t];
    partes.forEach((p, i) => {
      const u = new SpeechSynthesisUtterance(p.trim()); u.lang = "pt-BR"; if (VOZ.voz) u.voice = VOZ.voz;
      u.rate = 0.93; u.pitch = 1.04; u.volume = 1;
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

  /* ---------- entrevista do projeto (filtro para o contato pessoal) ---------- */
  const MIN_DUVIDAS = 3;
  const E = [
    { k: "solucao", id: "e1", q: "Com calma, vamos lá. <b>Etapa 1 de 12</b> — Qual destas soluções você deseja contratar?", o: ["Projeto exclusivo customizado", "Projeto + execução da obra", "Ainda estou avaliando"], ok: t => /projeto|execu|obra/.test(t) && !/avaliand/.test(t), nao: "avaliando" },
    { k: "uso", id: "e2", q: "<b>Etapa 2 de 12</b> — Qual será o uso principal do seu projeto?", o: ["Moradia", "Casa de campo ou lazer", "Kitnets para renda", "Comércio ou escritório", "Outro uso"] },
    { k: "cidade", id: "e3", q: "<b>Etapa 3 de 12</b> — Em qual <b>cidade e estado</b> será a obra? Pode digitar com calma." },
    { k: "terreno", id: "e4", q: "<b>Etapa 4 de 12</b> — Sobre o terreno: ele já é seu e está com a documentação (escritura ou matrícula) em ordem?", o: ["Sim, terreno próprio e documentado", "Estou comprando, em negociação", "Ainda não tenho terreno"], ok: t => /\bsim\b|proprio|documentad|escritura|matricula|ja tenho|ja e meu/.test(t) && !/\bnao\b|negocia|compran|financiand/.test(t), nao: "terreno" },
    { k: "lote", id: "e5", q: "<b>Etapa 5 de 12</b> — Me conta as medidas aproximadas do terreno (frente × fundo) e se é lote de rua, condomínio ou área rural." },
    { k: "croqui", id: "e6", q: "<b>Etapa 6 de 12</b> — Você já tem um croqui, um desenho à mão ou referências do que deseja?", o: ["Sim, já tenho o croqui", "Tenho fotos e referências", "Ainda não tenho nada"], ok: t => !/ainda nao|nada/.test(t), nao: "croqui" },
    { k: "prazo", id: "e7", q: "<b>Etapa 7 de 12</b> — Para quando você pretende iniciar o projeto?", o: ["Imediatamente", "Em até 30 dias", "Em até 90 dias", "Mais de 90 dias"], ok: t => !/mais de|ano que vem|nao sei|sem pressa/.test(t), nao: "prazo" },
    { k: "investimento", id: "e8", q: "<b>Etapa 8 de 12</b> — O investimento para o projeto e para a obra já está definido e reservado?", o: ["Sim, o investimento está reservado", "Preciso saber o valor antes", "Depende de financiamento ainda não aprovado"], ok: t => /\bsim\b|reservad|definid|tenho o valor|a vista/.test(t) && !/\bnao\b|preciso saber|depende|financiamento/.test(t), nao: "investimento" },
    { k: "decisor", id: "e9", q: "<b>Etapa 9 de 12</b> — A decisão de contratar é sua, ou já está alinhada com quem decide junto com você?", o: ["Sim, a decisão é minha", "Decido com outra pessoa, já alinhada", "Ainda preciso conversar com alguém"], ok: t => !/ainda preciso|conversar/.test(t), nao: "decisor" },
    { k: "contrato", id: "e10", q: "<b>Etapa 10 de 12</b> — O projeto exclusivo é contratado formalmente: contrato de prestação de serviços, sinal de entrada para iniciar e ART do engenheiro responsável. Você está pronto para assinar o contrato e iniciar agora?", o: ["Sim, estou pronto para assinar", "Ainda não"], ok: t => /\bsim\b|pront/.test(t) && !/\bnao\b|ainda/.test(t), nao: "contrato" },
    { k: "duvidas", id: "e11", q: "<b>Etapa 11 de 12</b> — Antes do último passo, sem pressa: ficou alguma dúvida sobre prazos, prefeitura, estrutura, conforto térmico ou sobre o que vem no projeto?", o: ["Não, está tudo claro", "Sim, tenho uma dúvida"], pausa: t => /^sim|duvida/.test(t) && !/^nao/.test(t) },
    { k: "nome", id: "e12", q: "<b>Etapa 12 de 12</b> — Para eu preparar a sua apresentação ao Eng. Bruce: qual é o seu <b>nome completo</b>?" }
  ];
  const SAIDA = {
    avaliando: ["s_avaliando", "Perfeito, avaliar com calma é o melhor caminho. Eu continuo aqui para esclarecer tudo o que você quiser, quantas vezes precisar. E, se quiser, monte agora a prévia A1 do seu projeto para visualizar a ideia.", "previa"],
    terreno: ["s_terreno", "Entendo, e faz todo sentido. O projeto exclusivo é desenvolvido sobre os dados reais do terreno: medidas, recuos e zoneamento da prefeitura. Assim que o terreno estiver documentado, podemos retomar daqui. Enquanto isso, posso te orientar sobre o que observar na escolha do lote e sobre a aprovação na prefeitura.", null],
    croqui: ["s_croqui", "Sem problema nenhum. Um bom começo é montar a prévia A1 aqui no site e, depois, fazer um desenho simples à mão com os ambientes que você deseja. Quando tiver o croqui, me avise que seguimos com calma.", "previa"],
    prazo: ["s_prazo", "Ótimo planejar com antecedência. Como o início ainda está mais distante, o melhor caminho agora é enviar o seu croqui pelo formulário: o Eng. Bruce analisa e te responde por e-mail. E eu sigo aqui para qualquer dúvida técnica.", "croqui"],
    investimento: ["s_invest", "Faz todo sentido. O valor do projeto exclusivo é definido depois da análise do croqui, porque depende da área, do número de módulos e do nível de entrega. O caminho certo é enviar o croqui pelo formulário: você recebe a proposta por e-mail, com calma, para avaliar. Enquanto isso, o simulador te dá uma estimativa da obra.", "croqui"],
    decisor: ["s_decisor", "Combinado. Converse com calma com quem decide junto com você. Se ajudar, gere a prévia A1 aqui no site para mostrar a ideia. Quando estiverem alinhados, é só me dizer que retomamos daqui.", "previa"],
    contrato: ["s_contrato", "Tudo bem, sem pressa nenhuma. Quando estiver pronto para o contrato, retomamos daqui. Enquanto isso, sigo à disposição para todas as suas dúvidas.", null]
  };
  function perguntaEntrevista(retomar) {
    const p = E[P.ent.passo];
    responder((retomar ? "Retomando, com calma. " : "") + p.q, p.o || null, null, p.id);
  }
  function iniciarEntrevista() {
    if (P.qual) return finalizar(true);
    if (P.resp < MIN_DUVIDAS) {
      return responder("Que bom saber do seu interesse! Antes de preparar o seu fechamento, faço questão de que todas as suas dúvidas estejam esclarecidas, porque é assim que o Eng. Bruce trabalha. Me conta com calma: o que você ainda gostaria de saber sobre preço, prazo, prefeitura, estrutura ou conforto térmico?", ["Quanto custa uma casa container?", "Qual o prazo da obra?", "Precisa aprovar na prefeitura?", "O que vem no projeto?"], null, "pre_fechar");
    }
    P.ent = { passo: 0, dados: {} }; guardar();
    responder("Será um prazer preparar o seu projeto. Vou fazer algumas perguntas, uma de cada vez e sem pressa. São elas que garantem que o Eng. Bruce receba o seu projeto já pronto para o contrato.", null, null, "ent_ini");
    perguntaEntrevista();
  }
  function passoEntrevista(txt) {
    const t = norm(txt), p = E[P.ent.passo];
    // pergunta no meio da entrevista: responde e retoma
    if (!p.o || !p.o.some(o => norm(o) === t)) {
      if (/\?$/.test(txt.trim()) || (p.o && buscar(txt).length && buscar(txt)[0].sc >= 3)) { responderDuvida(txt); return perguntaEntrevista(true); }
    }
    if (p.pausa && p.pausa(t)) { responder("Claro, com todo prazer. Pode me perguntar, uma dúvida de cada vez. Quando terminar, é só tocar em “Continuar a entrevista”.", ["Continuar a entrevista"], null, "e_pausa"); P.ent.pausado = true; guardar(); return; }
    if (p.ok && !p.ok(t)) { const s = SAIDA[p.nao]; P.ent = null; P.nq = p.nao; guardar(); return responder(s[1], null, s[2], s[0]); }
    P.ent.dados[p.k] = txt.slice(0, 160); P.ent.passo++; guardar();
    if (P.ent.passo < E.length) return perguntaEntrevista();
    return finalizar();
  }
  function finalizar(ja) {
    const d = (P.ent && P.ent.dados) || P.dados || {};
    if (!ja) {
      P.dados = d; P.ent = { passo: E.length, dados: d, conf: true }; guardar();
      const nome = (d.nome || "").replace(/^(meu nome e|me chamo|sou o|sou a)\s*/i, "").split(" ")[0];
      return responder(`Muito prazer, <b>${nome.replace(/</g, "")}</b>! Revisando com calma o seu projeto:<br>• Solução: ${d.solucao}<br>• Uso: ${d.uso}<br>• Cidade: ${d.cidade}<br>• Terreno: ${d.lote}<br>• Início: ${d.prazo}<br><br>Para concluir, confirme por favor:`, ["Confirmo: quero fechar o contrato do projeto", "Ainda não"], null, "e_conf");
    }
    P.qual = true; P.ent = null; guardar();
    try { sessionStorage.setItem("bc_qual", "1"); } catch (e) { }
    const resumo = `Olá, Eng. Bruce! Sou ${d.nome}. Estou pronto(a) para fechar o contrato: ${d.solucao}.\nUso: ${d.uso} · Cidade: ${d.cidade}\nTerreno: ${d.lote} (próprio e documentado)\nCroqui: ${d.croqui} · Início: ${d.prazo}\nInvestimento reservado · decisão alinhada\n(atendimento completo pela Avrill · site Bruce Containers)`;
    window.BC_avisar && window.BC_avisar("Cliente pronto para fechar o contrato", resumo);
    const url = "https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(resumo);
    fila = fila.then(() => digitando(1800)).then(() => {
      const el = bolha(`Perfeito! Está tudo pronto para o seu contrato. Agora sim, você fala diretamente com o <b>Eng. Bruce Flôres</b> para fechar o seu projeto exclusivo. Toque no botão abaixo: a conversa já abre com o resumo do seu atendimento. Se tiver o croqui, envie por lá mesmo.`, "bot");
      const a = document.createElement("a"); a.className = "chat-wa"; a.href = url; a.target = "_blank"; a.rel = "noopener"; a.textContent = "Falar com o Eng. Bruce para fechar o contrato"; el.appendChild(a); corpo.scrollTop = corpo.scrollHeight;
      falar("", el, "e_ok"); return esperaFala();
    });
  }

  /* ---------- pedidos de contato direto: condução com calma ---------- */
  function pedidoContato() {
    P.insist++; guardar();
    if (P.qual) return finalizar(true);
    if (P.insist === 1) return responder("Entendo perfeitamente a vontade de falar direto com o engenheiro. Para que o Eng. Bruce dedique atenção integral a cada projeto, eu cuido de toda a fase de esclarecimento com a engenharia dele, e o contato pessoal acontece na etapa do contrato. Me conta com calma: qual é a sua principal dúvida agora?", ["Quanto custa uma casa container?", "Precisa aprovar na prefeitura?", "Como funciona o projeto pelo croqui?"], null, "c1");
    if (P.insist === 2) return responder("Fico muito feliz com o seu interesse. O contato direto com o Eng. Bruce é reservado à assinatura do contrato, e é justamente por isso que ele consegue cuidar de cada projeto com tanto cuidado. Eu tenho toda a engenharia dele aqui para te responder agora. Se preferir, também pode enviar o seu croqui pelo formulário e receber a resposta por e-mail, em {email}.", ["Como funciona o projeto pelo croqui?", "O que vem no projeto?"], "croqui", "c2");
    return responder("Se você já está decidido a contratar o seu projeto, eu conduzo agora a entrevista do projeto, com calma. Ao final, estando tudo pronto para o contrato, eu mesma te encaminho ao Eng. Bruce.", [FECHAR_CHIP], null, "c3");
  }

  /* ---------- resposta a uma dúvida ---------- */
  function responderDuvida(txt) {
    const calc = calcular(txt);
    if (calc) { P.resp++; guardar(); return responder(calc, ["Ver ficha técnica dos containers"], null, "calc"); }
    const mun = municipio(txt);
    if (mun) { P.resp++; guardar(); return responder(mun, ["O que preciso para aprovar?", "Pode em condomínio?"], null, "mun"); }
    const r = buscar(txt);
    if (r.length && r[0].sc >= 1.5) {
      // duas respostas próximas e diferentes: pergunta antes de responder
      if (r[1] && r[1].e.id !== r[0].e.id && r[1].sc >= r[0].sc * 0.85 && r[0].sc < 6) {
        const tit = e => (e.k.find(k => k.split(" ").length > 1) || e.k[0]);
        return responder("Quero te responder exatamente o que você precisa. Você quer saber sobre:", [r[0].e.k[0] === "oi" ? tit(r[1].e) : tit(r[0].e), tit(r[1].e)].map(x => x[0].toUpperCase() + x.slice(1) + "?"), null, "qual_tema");
      }
      const e = r[0].e; P.resp++; guardar();
      return responder(e.r, e.s, e.acao, e.id);
    }
    return null;
  }

  async function enviar(txt) {
    txt = (txt || "").trim(); if (!txt) return;
    bolha(txt.replace(/</g, "&lt;"), "eu");
    const t = norm(txt);
    if (t === norm(MENU_CHIP)) { const o = KB().find(x => x.id === "oi"); return responder(SEGUE[1][1] + " Escolha a sua pergunta:", o.s, null, SEGUE[1][0]); }
    if (t === norm("Continuar a entrevista") && P.ent) { P.ent.pausado = false; P.ent.passo = E.findIndex(x => x.k === "duvidas") + 1; guardar(); return perguntaEntrevista(); }
    if (P.ent && P.ent.conf) {
      if (/^confirmo|quero fechar|^sim/.test(t)) return finalizar(true);
      P.ent = null; guardar(); return responder("Tudo bem, sem pressa nenhuma. Seguimos com calma: estou aqui para qualquer dúvida, e quando estiver pronto é só me dizer.", null, null, "s_contrato");
    }
    if (P.ent && !P.ent.pausado) return passoEntrevista(txt);
    if (/(falar|conversar|contato|ligar|chamar).{0,25}(engenheiro|bruce|humano|pessoa|alguem|atendente|dono|responsavel)|whats|zap|telefone|me liga|ligacao/.test(t)) return pedidoContato();
    if (/quero iniciar meu projeto|quero fechar|fechar (o )?contrato|quero contratar|vamos fechar|quero o projeto|iniciar atendimento|como contrato/.test(t)) return iniciarEntrevista();
    const atalhos = { "simular meu orcamento": "#orcamento", "enviar meu croqui agora": "#croqui", "ver ficha tecnica dos containers": "#containers", "ver projetos": "#projetos" };
    if (atalhos[t]) { location.hash = atalhos[t]; if (innerWidth < 760) fechar(); return; }
    const feito = responderDuvida(txt);
    if (feito) {
      falhas = 0;
      if (P.ent && P.ent.pausado) responder("Ficou mais alguma dúvida? Quando quiser, seguimos com a entrevista.", ["Continuar a entrevista"], null, "e_volta");
      else { acompanhar(); if (P.resp >= MIN_DUVIDAS + 2 && !P.conv) { P.conv = 1; guardar(); responder("Quando você se sentir seguro com todas as respostas, posso preparar com calma o seu projeto exclusivo.", [FECHAR_CHIP], null, "conv"); } }
      return;
    }
    const resp = await cerebro(txt);
    if (resp) { falhas = 0; P.resp++; guardar(); const seguro = String(resp).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/\n/g, "<br>"); return responder(seguro, null, null, "generico"); }
    falhas++;
    if (falhas < 2) return responder("Quero te responder com precisão. Me conta um pouco mais, com as suas palavras: a sua dúvida é sobre <b>preço</b>, <b>prazo</b>, <b>prefeitura e documentação</b>, <b>estrutura e fundação</b>, <b>conforto térmico</b>, <b>instalações</b> ou <b>compra de container</b>?", ["Quanto custa uma casa container?", "Precisa aprovar na prefeitura?", "Container esquenta muito?", "Como é feita a fundação?"], null, "falha1");
    falhas = 0;
    responder("Essa é uma questão bem específica do seu caso, e merece a análise pessoal do engenheiro. Envie a sua pergunta junto com o croqui, ou com fotos do terreno, pelo formulário: o Eng. Bruce responde por e-mail com a orientação técnica completa. E eu continuo aqui para as demais dúvidas.", ["Quanto custa uma casa container?", "O que vem no projeto?"], "croqui", "falha2");
  }

  function abrir() {
    box.classList.add("aberto"); aberto = true; $("#chat-botao").classList.add("oculto");
    if (!corpo.children.length) {
      let h = []; try { h = JSON.parse(sessionStorage.getItem("bc_chat") || "[]"); } catch (e) { }
      if (h.length) { h.forEach(m => { const d = document.createElement("div"); d.className = "msg " + m.q; d.innerHTML = m.h; corpo.appendChild(d); }); hist = h; corpo.scrollTop = corpo.scrollHeight; }
      else { const bv = document.createElement("div"); bv.className = "boas-vindas"; bv.innerHTML = '<img src="img/avrill-retrato.jpg" alt="Avrill"><div><b>Avrill</b><span>Assistente global da Bruce Containers e do Engenheiro Bruce Flôres. Atendo 24 horas.</span></div>'; corpo.appendChild(bv); const o = KB().find(x => x.id === "oi"); responder(o.r, o.s, null, "oi"); }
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
