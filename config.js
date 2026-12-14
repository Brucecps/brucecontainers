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
  email: "brucengenhariamodular@outlook.com",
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
  formEndpoint: "https://formsubmit.co/brucengenhariamodular@outlook.com",

  /* ---------- ATENDIMENTO TÉCNICO AVANÇADO (opcional) ----------
     Endereço do seu módulo de atendimento técnico (pasta /cerebro do pacote).
     Com ele ligado, o atendimento responde qualquer pergunta fora da base técnica.
     Deixe "" para usar só a base técnica própria do site. */
  cerebroURL: "",
  vozBase: "https://cdn.jsdelivr.net/gh/Brucecps/brucecontainers@main/voz3/", // falas da Avrill

  /* ---------- PREÇOS DE REFERÊNCIA DO SIMULADOR (R$) ----------
     Faixas de mercado usadas só para a estimativa inicial do site.
     Ajuste quando quiser: o valor final sempre sai da análise do croqui. */
  precos: {
    execucaoM2: { essencial: [1500, 1900], conforto: [2000, 2600], premium: [2700, 3600] },
    container: {           // venda de container (unidade, sem frete)
      "10DC": [6500, 9500], "20DC": [8000, 12000], "20HC": [9500, 14000],
      "40DC": [13000, 19000], "40HC": [15000, 22000], "20RF": [16000, 26000],
      "40RF": [24000, 38000], "20OT": [11000, 17000], "40OT": [17000, 26000]
    },
    projeto: null,         // ex.: { estudo: 0, anteprojeto: 0, legal: 0, executivo: 0 } — null = "sob consulta"
    extras: { deck: [650, 950], pergolado: [700, 1100], cobertura: [380, 620], solar: [16000, 26000], piscina: [38000, 65000], fundacao: [3500, 9000] },
    freteKm: [9, 14],      // carreta/munck por km rodado (referência)
    freteMinimo: 1800
  }
};
