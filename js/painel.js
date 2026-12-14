/* Bruce Containers · painel de edição protegido por senha */
(function () {
  "use strict";
  const $ = s => document.querySelector(s);
  const CHAVE = "bc_painel_v1", TRAVA = "bc_painel_trava";
  const ls = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { } }, del: k => { try { localStorage.removeItem(k); } catch (e) { } } };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const b64 = buf => { let s = ""; const b = new Uint8Array(buf); for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000)); return btoa(s); };
  const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  const txt64 = s => b64(new TextEncoder().encode(s));
  let S = null; // sessão: { token, dono, repo }

  /* ---------- criptografia (PBKDF2 + AES-GCM) ---------- */
  async function chave(senha, sal) {
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(senha), "PBKDF2", false, ["deriveKey"]);
    return crypto.subtle.deriveKey({ name: "PBKDF2", salt: sal, iterations: 310000, hash: "SHA-256" }, base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  }
  async function cifrar(senha, obj) {
    const sal = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, await chave(senha, sal), new TextEncoder().encode(JSON.stringify(obj)));
    return JSON.stringify({ s: b64(sal), i: b64(iv), c: b64(ct) });
  }
  async function decifrar(senha, pac) {
    const p = JSON.parse(pac);
    const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: unb64(p.i) }, await chave(senha, unb64(p.s)), unb64(p.c));
    return JSON.parse(new TextDecoder().decode(pt));
  }

  /* ---------- GitHub ---------- */
  async function gh(caminho, op = {}) {
    const r = await fetch(`https://api.github.com/repos/${encodeURIComponent(S.dono)}/${encodeURIComponent(S.repo)}/contents/${caminho.split("/").map(encodeURIComponent).join("/")}`, {
      method: op.method || "GET", cache: "no-store",
      headers: { Authorization: "Bearer " + S.token, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", ...(op.body ? { "Content-Type": "application/json" } : {}) },
      body: op.body ? JSON.stringify(op.body) : undefined
    });
    if (r.status === 404 && !op.method) return null;
    if (!r.ok) throw new Error("GitHub " + r.status);
    return r.json();
  }
  async function lerConteudo() {
    const j = await gh("conteudo.json");
    if (!j) return { sha: null, dados: { aviso: "", musicaDeHoje: { arquivo: "", titulo: "" }, programacaoSemanal: {}, precos: {}, projetosExtras: [], respostasExtras: [] } };
    return { sha: j.sha, dados: JSON.parse(new TextDecoder().decode(unb64(j.content.replace(/\n/g, "")))) };
  }
  async function gravarConteudo(muda, msg) {
    const at = await lerConteudo(); muda(at.dados);
    await gh("conteudo.json", { method: "PUT", body: { message: msg || "Atualiza conteúdo do site", content: txt64(JSON.stringify(at.dados, null, 2)), ...(at.sha ? { sha: at.sha } : {}) } });
    return at.dados;
  }
  async function enviarArquivo(caminho, file) {
    const buf = await file.arrayBuffer(); const ex = await gh(caminho).catch(() => null);
    await gh(caminho, { method: "PUT", body: { message: "Adiciona " + caminho, content: b64(buf), ...(ex && ex.sha ? { sha: ex.sha } : {}) } });
  }
  const nomeSeguro = n => n.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9.]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

  /* ---------- mensagens ---------- */
  let tMsg;
  function aviso(t, tipo) { const m = $("#p-msg"); m.className = "p-msg fixo " + (tipo || ""); m.textContent = t; clearTimeout(tMsg); if (tipo) tMsg = setTimeout(() => m.textContent = "", 6000); }
  async function acao(fn, okTxt) { aviso("Publicando…"); try { await fn(); aviso(okTxt + " O site atualiza em cerca de 1 minuto.", "ok"); await carregar(); } catch (e) { aviso("Não foi possível publicar (" + e.message + "). Confira a internet e tente de novo.", "erro"); } }

  /* ---------- telas ---------- */
  const tela = id => ["#tela-config", "#tela-login", "#tela-painel"].forEach(t => $(t).hidden = t !== id);
  function travado() { const t = +ls.get(TRAVA) || 0; return t > Date.now() ? Math.ceil((t - Date.now()) / 60000) : 0; }

  $("#c-salvar").onclick = async () => {
    const m = $("#c-msg"), dono = $("#c-dono").value.trim(), repo = $("#c-repo").value.trim(), token = $("#c-token").value.trim(), s1 = $("#c-senha").value, s2 = $("#c-senha2").value;
    if (!dono || !repo || !token) return m.textContent = "Preencha usuário, repositório e código de acesso.";
    if (s1.length < 12 || !/[a-zA-Z]/.test(s1) || !/\d/.test(s1) || !/[^a-zA-Z0-9]/.test(s1)) return m.textContent = "A senha precisa de 12+ caracteres, com letras, números e símbolo.";
    if (s1 !== s2) return m.textContent = "As senhas não conferem.";
    m.textContent = "Testando o acesso…"; S = { token, dono, repo };
    try { await gh(""); ls.set(CHAVE, await cifrar(s1, S)); $("#c-token").value = $("#c-senha").value = $("#c-senha2").value = ""; entrarPainel(); }
    catch (e) { S = null; m.textContent = "O código de acesso não abriu esse repositório. Confira os dados."; }
  };
  $("#l-entrar").onclick = async () => {
    const m = $("#l-msg"), min = travado();
    if (min) return m.textContent = `Muitas tentativas. Aguarde ${min} min.`;
    try { S = await decifrar($("#l-senha").value, ls.get(CHAVE)); $("#l-senha").value = ""; ls.del("bc_painel_erros"); entrarPainel(); }
    catch (e) {
      const n = (+ls.get("bc_painel_erros") || 0) + 1; ls.set("bc_painel_erros", n);
      if (n >= 5) { ls.set(TRAVA, Date.now() + 15 * 60000); ls.del("bc_painel_erros"); m.textContent = "Senha incorreta. Painel bloqueado por 15 minutos."; }
      else m.textContent = `Senha incorreta (${n}/5).`;
    }
  };
  $("#l-senha").addEventListener("keydown", e => { if (e.key === "Enter") $("#l-entrar").click(); });
  $("#l-reset").onclick = () => { if (confirm("Apagar a configuração deste aparelho? Você vai precisar do código de acesso do GitHub de novo.")) { ls.del(CHAVE); tela("#tela-config"); } };
  $("#sair").onclick = () => { S = null; location.reload(); };
  let tIdle; const idle = () => { clearTimeout(tIdle); tIdle = setTimeout(() => { S = null; location.reload(); }, 15 * 60000); };
  ["pointerdown", "keydown"].forEach(ev => addEventListener(ev, idle));

  /* ---------- abas ---------- */
  $("#abas").onclick = e => { const b = e.target.closest("button"); if (!b) return; document.querySelectorAll("#abas button").forEach(x => x.classList.toggle("ativo", x === b)); document.querySelectorAll(".aba").forEach(a => a.hidden = a.dataset.a !== b.dataset.a); };

  const DIAS = ["domingo", "segunda", "terca", "quarta", "quinta", "sexta", "sabado"], NDIAS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  let musicas = [];
  async function carregar() {
    const { dados } = await lerConteudo();
    const dir = await gh("musica").catch(() => null);
    musicas = (dir || []).filter(f => /\.mp3$/i.test(f.name)).map(f => f.name);
    $("#m-lista").innerHTML = musicas.length ? musicas.map(n => `<div class="p-item"><span>${esc(n)}${dados.musicaDeHoje && dados.musicaDeHoje.arquivo === n ? " · <b>tocando hoje</b>" : ""}</span><button class="usar" data-m="${esc(n)}">Tocar hoje</button></div>`).join("") : "<p>Nenhuma música enviada ainda.</p>";
    const op = ['<option value="">Trilha ambiente do site</option>'].concat(musicas.map(n => `<option>${esc(n)}</option>`)).join("");
    $("#m-semana").innerHTML = DIAS.map((d, i) => `<label>${NDIAS[i]}<select data-d="${d}">${op}</select></label>`).join("");
    DIAS.forEach(d => { const v = (dados.programacaoSemanal[d] || {}).arquivo || ""; const s = document.querySelector(`[data-d="${d}"]`); s.value = musicas.includes(v) ? v : ""; });
    $("#a-texto").value = dados.aviso || "";
    $("#p-lista").innerHTML = (dados.projetosExtras || []).map((p, i) => `<div class="p-item"><img src="${esc(p.img)}" alt=""><span>${esc(p.titulo)}</span><button data-rp="${i}">Remover</button></div>`).join("") || "<p>Nenhum projeto adicionado pelo painel.</p>";
    $("#r-lista").innerHTML = (dados.respostasExtras || []).map((r, i) => `<div class="p-item"><span><b>${esc(r.pergunta)}</b><br>${esc(r.resposta).slice(0, 140)}…</span><button data-rr="${i}">Remover</button></div>`).join("") || "<p>Nenhuma resposta ensinada ainda.</p>";
    const P = Object.assign({}, window.BC_CONFIG.precos, dados.precos || {});
    $("#pr-m2").innerHTML = ["essencial", "conforto", "premium"].map(k => `<label>${k[0].toUpperCase() + k.slice(1)} · mín.<input type="number" data-m2="${k}" data-x="0" value="${P.execucaoM2[k][0]}"></label><label>${k[0].toUpperCase() + k.slice(1)} · máx.<input type="number" data-m2="${k}" data-x="1" value="${P.execucaoM2[k][1]}"></label>`).join("");
    $("#pr-cont").innerHTML = Object.keys(P.container).map(k => `<label>${k} · mín.<input type="number" data-ct="${k}" data-x="0" value="${P.container[k][0]}"></label><label>${k} · máx.<input type="number" data-ct="${k}" data-x="1" value="${P.container[k][1]}"></label>`).join("");
  }
  async function entrarPainel() { tela("#tela-painel"); $("#sair").hidden = false; idle(); aviso("Carregando…"); try { await carregar(); aviso("Pronto.", "ok"); } catch (e) { aviso("Erro ao carregar: " + e.message, "erro"); } }

  /* ---------- ações ---------- */
  $("#m-enviar").onclick = () => {
    const f = $("#m-arquivo").files[0]; if (!f) return aviso("Escolha um arquivo MP3.", "erro");
    if (f.size > 15 * 1024 * 1024) return aviso("Arquivo acima de 15 MB.", "erro");
    const nome = nomeSeguro(f.name.replace(/\.mp3$/i, "")) + ".mp3", tit = $("#m-titulo").value.trim() || f.name.replace(/\.mp3$/i, "");
    acao(async () => { await enviarArquivo("musica/" + nome, f); await gravarConteudo(d => d.musicaDeHoje = { arquivo: nome, titulo: tit }, "Música de hoje"); $("#m-arquivo").value = ""; }, "Música publicada!");
  };
  $("#m-lista").onclick = e => { const b = e.target.closest("[data-m]"); if (!b) return; const n = b.dataset.m; acao(() => gravarConteudo(d => d.musicaDeHoje = { arquivo: n, titulo: n.replace(/\.mp3$/, "").replace(/-/g, " ") }, "Música de hoje"), "Música de hoje definida!"); };
  $("#m-semana-salvar").onclick = () => acao(() => gravarConteudo(d => { d.programacaoSemanal = {}; DIAS.forEach(x => { const v = document.querySelector(`[data-d="${x}"]`).value; d.programacaoSemanal[x] = { arquivo: v, titulo: v.replace(/\.mp3$/, "").replace(/-/g, " ") }; }); d.musicaDeHoje = { arquivo: "", titulo: "" }; }, "Programação semanal"), "Programação salva!");
  $("#m-ambiente").onclick = () => acao(() => gravarConteudo(d => { d.musicaDeHoje = { arquivo: "", titulo: "" }; }, "Trilha ambiente"), "Trilha ambiente ativada!");
  $("#a-salvar").onclick = () => acao(() => gravarConteudo(d => d.aviso = $("#a-texto").value.trim().slice(0, 140), "Aviso do topo"), "Aviso publicado!");
  $("#p-enviar").onclick = () => {
    const f = $("#p-img").files[0], t = $("#p-titulo").value.trim();
    if (!f || !t) return aviso("Informe o título e escolha a imagem.", "erro");
    if (f.size > 4 * 1024 * 1024) return aviso("Imagem acima de 4 MB.", "erro");
    const ext = /webp/.test(f.type) ? ".webp" : ".jpg", nome = "img/galeria/" + nomeSeguro(t) + "-" + Date.now().toString(36) + ext;
    acao(async () => { await enviarArquivo(nome, f); await gravarConteudo(d => { d.projetosExtras = d.projetosExtras || []; d.projetosExtras.push({ img: nome, titulo: t.slice(0, 70), txt: $("#p-txt").value.trim().slice(0, 260), tag: ($("#p-tag").value.trim() || "Projeto").slice(0, 20) }); }, "Novo projeto na galeria"); ["#p-img", "#p-titulo", "#p-txt", "#p-tag"].forEach(s => $(s).value = ""); }, "Projeto publicado!");
  };
  $("#p-lista").onclick = e => { const b = e.target.closest("[data-rp]"); if (b && confirm("Remover este projeto da galeria?")) acao(() => gravarConteudo(d => d.projetosExtras.splice(+b.dataset.rp, 1), "Remove projeto"), "Projeto removido."); };
  $("#r-salvar").onclick = () => {
    const p = $("#r-perg").value.trim(), r = $("#r-resp").value.trim(); if (!p || !r) return aviso("Escreva a pergunta e a resposta.", "erro");
    const pal = $("#r-pal").value.split(",").map(x => x.trim()).filter(Boolean).slice(0, 20);
    acao(async () => { await gravarConteudo(d => { d.respostasExtras = d.respostasExtras || []; d.respostasExtras.push({ pergunta: p, palavras: pal, resposta: r }); }, "Nova resposta do atendimento"); ["#r-perg", "#r-pal", "#r-resp"].forEach(s => $(s).value = ""); }, "Resposta ensinada!");
  };
  $("#r-lista").onclick = e => { const b = e.target.closest("[data-rr]"); if (b && confirm("Remover esta resposta?")) acao(() => gravarConteudo(d => d.respostasExtras.splice(+b.dataset.rr, 1), "Remove resposta"), "Resposta removida."); };
  $("#pr-salvar").onclick = () => acao(() => gravarConteudo(d => {
    const P = JSON.parse(JSON.stringify(window.BC_CONFIG.precos)); Object.assign(P, d.precos || {});
    document.querySelectorAll("[data-m2]").forEach(i => { P.execucaoM2[i.dataset.m2][+i.dataset.x] = Math.max(0, +i.value || 0); });
    document.querySelectorAll("[data-ct]").forEach(i => { P.container[i.dataset.ct][+i.dataset.x] = Math.max(0, +i.value || 0); });
    d.precos = { execucaoM2: P.execucaoM2, container: P.container };
  }, "Preços do simulador"), "Preços salvos!");

  /* ---------- início ---------- */
  if (!window.crypto || !crypto.subtle) { document.querySelector("main").innerHTML = "<p class='p-cartao'>Abra o painel pelo endereço com https.</p>"; return; }
  tela(ls.get(CHAVE) ? "#tela-login" : "#tela-config");
})();
