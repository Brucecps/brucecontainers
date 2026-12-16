/* ============================================================
   BRUCE CONTAINERS · CONFIGURAÇÃO DO SITE
   Este é o único arquivo que você precisa editar no dia a dia.
   Edite pelo celular (app do GitHub) ou pelo computador e salve:
   o site se atualiza sozinho em cerca de 1 minuto.
   ============================================================ */
window.BC_CONFIG = {

  /* ---------- CONTATOS ---------- */
  whatsapp: "5519982811576",              // só números: 55 + DDD + número
  whatsappExibicao: "(19) 9 8281-1576",
  email: "brucecontainers@outlook.com",
  responsavel: "Eng. Bruce Flôres",
  titulo: "Engenheiro Civil",
  crea: "CREA-SP 507.121.XX.XX",
  cidadeBase: "Campinas-SP",
  atendimento: "Projetos para todo o Brasil · execução e entrega de containers em Campinas, RMC e estado de São Paulo (demais regiões sob consulta)",
  instagram: "",                          // ex.: "https://instagram.com/brucecontainers"

  /* ---------- MÚSICA DE FUNDO ----------
     O site toca automaticamente a música do dia da semana.
     Para trocar: coloque o arquivo MP3 na pasta /musica e escreva o nome aqui.
     "musicaDeHoje" (opcional) tem prioridade sobre a programação semanal.
     Deixe "" para usar a trilha ambiente própria do site (gerada no navegador). */
  musicaDeHoje: { arquivo: "", titulo: "" },
  programacaoSemanal: {
    domingo: { arquivo: "", titulo: "" },
    segunda: { arquivo: "", titulo: "" },
    terca:   { arquivo: "", titulo: "" },
    quarta:  { arquivo: "", titulo: "" },
    quinta:  { arquivo: "", titulo: "" },
    sexta:   { arquivo: "", titulo: "" },
    sabado:  { arquivo: "", titulo: "" }
  },
  volumeMusica: 0.35,

  /* ---------- AVISOS NO CELULAR (opcional, gratuito) ----------
     Instale o app "ntfy" no celular, assine um tópico secreto
     (ex.: bruce-containers-leads-8x2k) e escreva o mesmo nome aqui.
     Cada orçamento, croqui ou pedido de contato vira notificação no seu celular. */
  ntfyTopico: "",

  /* ---------- FORMULÁRIOS ----------
     Os croquis e pedidos chegam no e-mail acima, com o arquivo anexado.
     Na primeira mensagem, o serviço envia um e-mail de ativação: clique em "Activate". */
  formEndpoint: "https://formsubmit.co/brucecontainers@outlook.com",

  /* ---------- ATENDIMENTO TÉCNICO AVANÇADO (opcional) ----------
     Endereço do seu módulo de atendimento técnico (pasta /cerebro do pacote).
     Com ele ligado, o atendimento responde qualquer pergunta fora da base técnica.
     Deixe "" para usar só a base técnica própria do site. */
  cerebroURL: "",

  /* ---------- ESBOÇO DO MEU PROJETO (envio por e-mail com anexos) ----------
     Endereço do módulo de envio (Worker). Vazio = ficha e levantamento chegam pelo formulário
     do site e o cliente baixa o anteprojeto na tela. */
  esbocoEnvio: "https://bruce-containers-envio.brucecontainers.workers.dev/",
  vozBase: "https://cdn.jsdelivr.net/gh/Brucecps/brucecontainers@main/voz4/", // falas da Avrill

  /* ---------- PRÉ-AVALIAÇÃO ORÇAMENTÁRIA INDICATIVA (R$) ----------
     Referências não vinculantes. O orçamento definitivo é sempre do Eng. Bruce Flôres.
     Containers: valores em reais fixados na PTAX-base abaixo; o site corrige todo dia
     pela PTAX do Banco Central (fator = PTAX do dia ÷ PTAX-base). */
  precos: {
    cambio: { base: 5.7868, data: "15/12/2026" },   // PTAX de venda (BCB) da data em que os valores foram fixados
    execucaoM2: { essencial: [1300, 1700], conforto: [1700, 2300], premium: [2300, 3000] },
    container: {           // usado com vistoria técnica (classes A/B), saída do pátio, sem frete
      "10DC": [5200, 6400], "20DC": [7000, 8400], "20HC": [7800, 9200],
      "40DC": [8400, 9800], "40HC": [9000, 10400], "20RF": [11500, 15000],
      "40RF": [16500, 23000], "20OT": [9800, 12500], "40OT": [13500, 17500]
    },
    containerNovo: {       // novo (one trip), saída do pátio, sem frete — modelos sem valor = sob consulta
      "20DC": [15000, 17500], "20HC": [16500, 19000], "40DC": [19500, 23000], "40HC": [22000, 25500]
    },
    projeto: null,         // ex.: { estudo: 0, anteprojeto: 0, legal: 0, executivo: 0 } — null = "sob consulta"
    extras: { deck: [600, 900], pergolado: [650, 1000], cobertura: [350, 560], solar: [15000, 24000], piscina: [36000, 60000], fundacao: [3200, 8000] }
  }
};

/* ---------- cotação oficial do dólar (PTAX · Banco Central) ---------- */
(function () {
  const C = window.BC_CONFIG, P = C.precos, base = P.cambio.base;
  const st = { valor: base, data: P.cambio.data, fonte: "PTAX · Banco Central", ok: false };
  try { const s = JSON.parse(localStorage.getItem("bc_cambio") || "null"); if (s && s.d && Date.now() - s.t < 4 * 3600e3) Object.assign(st, s.d, { ok: true }); } catch (e) { }
  const dd = d => String(d.getDate()).padStart(2, "0") + "/" + String(d.getMonth() + 1).padStart(2, "0") + "/" + d.getFullYear();
  const us = d => String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") + "-" + d.getFullYear();
  const limite = (pr, ms) => Promise.race([pr, new Promise((_, n) => setTimeout(() => n(new Error("tempo")), ms))]);
  async function ptax() {
    const fim = new Date(), ini = new Date(Date.now() - 10 * 864e5);
    const u = "https://olinda.bcb.gov.br/olinda/servico/PTAX/versao/v1/odata/CotacaoDolarPeriodo(dataInicial=@dataInicial,dataFinalCotacao=@dataFinalCotacao)?@dataInicial='" + us(ini) + "'&@dataFinalCotacao='" + us(fim) + "'&$format=json&$orderby=dataHoraCotacao%20desc&$top=1";
    const j = await (await fetch(u)).json(), v = j.value && j.value[0];
    return v ? { valor: +v.cotacaoVenda, data: dd(new Date(v.dataHoraCotacao.slice(0, 10) + "T12:00:00")), fonte: "PTAX · Banco Central" } : null;
  }
  async function reserva() {
    const j = await (await fetch("https://economia.awesomeapi.com.br/json/last/USD-BRL")).json(), v = j.USDBRL;
    return v ? { valor: +v.bid, data: dd(new Date(+v.timestamp * 1000)), fonte: "dólar comercial" } : null;
  }
  const pronto = (async () => {
    if (st.ok) return st;
    for (const f of [ptax, reserva]) {
      try { const r = await limite(f(), 6000); if (r && r.valor > 3 && r.valor < 15) { Object.assign(st, r, { ok: true }); try { localStorage.setItem("bc_cambio", JSON.stringify({ t: Date.now(), d: r })); } catch (e) { } break; } } catch (e) { }
    }
    return st;
  })();
  const arred = v => Math.round(v / 50) * 50;
  const brl = n => "R$ " + Math.round(n).toLocaleString("pt-BR");
  window.BC_CAMBIO = {
    estado: st, pronto,
    fator: () => st.valor / base,
    container(id, novo) { const t = (novo ? P.containerNovo : P.container) || {}, r = t[id]; if (!r) return null; const f = st.valor / base; return [arred(r[0] * f), arred(r[1] * f)]; },
    faixa(r) { return r ? brl(r[0]) + " a " + brl(r[1]) : "sob consulta"; },
    dolar() { return "R$ " + st.valor.toFixed(4).replace(".", ",") + " (" + st.fonte + ", " + st.data + ")"; }
  };
})();
