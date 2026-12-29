/**
 * Configuração centralizada do site
 * Todas as variáveis que podem mudar frequentemente estão aqui
 */

export const siteConfig = {
  // Informações de contato
  contact: {
    // Visual: mailto e texto no site.
    // Temporário — Gmail da assessoria enquanto a direção testa o oficial.
    // LEMBRETE: no fim do teste, apagar a linha ativa e descomentar a de baixo. Ver TODO.md.
    email: "olhaqueduas.assessoria@gmail.com",
    // email: "geral@olhaqueduas.com",

    // Formulários (FormSubmit) e JSON-LD. Ficam no oficial durante o teste.
    deliveryEmail: "geral@olhaqueduas.com",
  },

  // Links de redes sociais
  social: {
    instagram: "https://www.instagram.com/olhaqueduas2025",
    facebook: "https://www.facebook.com/share/17npXT7nNb/",
    tiktok: "https://www.tiktok.com/@olha.que.duas_?_r=1&_t=ZG-93XRaLNGROL",
    youtube: "https://youtube.com/@olhaqueduas-l9m?si=hKFnzKpluIODLFFk",
  },

  // Links de navegação (20/11/2026: sem Loja e Viagens; «Especiais» passou a
  // «Programas»; sem o menu «Mais»: os 8 itens na barra, pedido do Leo).
  navLinks: [
    { href: "#inicio", label: "Início" },
    { href: "#sobre", label: "Sobre" },
    { href: "#radio", label: "Rádio" },
    { href: "/programas", label: "Programas", isRoute: true, accent: true },
    { href: "/noticias", label: "Notícias", isRoute: true },
    { href: "/servicos", label: "Serviços", isRoute: true },
    // { href: "/historias", label: "Histórias", isRoute: true }, — standby temporário
    { href: "/galeria", label: "Trabalhos", isRoute: true },
    { href: "/kids", label: "Kids", isRoute: true },
  ],

  // App móvel
  app: {
    androidPackage: "com.olhaqueduas.app",
    androidUrl: "https://play.google.com/store/apps/details?id=com.olhaqueduas.app",
    iosAvailable: false, // Em breve
    iosUrl: "",
  },

  // Informações gerais
  info: {
    name: "Olha que Duas",
    tagline: "Comunicação, Voz e Negócios com Propósito.",
    developerName: "Leo Schlanger",
    developerUrl: "https://leoschlanger.com",
  },

  // Vídeo de apresentação
  video: {
    youtubeId: "vwpPd8hhSvs",
    url: "https://www.youtube.com/watch?v=vwpPd8hhSvs",
    title: "Conheça Olha que Duas",
  },

  // Rádio / Stream - AzuraCast
  radio: {
    name: "Rádio Olha que Duas",
    // URL do stream AzuraCast
    streamUrl: "https://radio.olhaqueduas.com/listen/olha_que_duas/radio.mp3",
    isLive: true, // Rádio ativa
    tagline: "A sua companhia, 24 horas por dia",
    /**
     * Padrões de nomes de playlist (case-insensitive, parcial) que devem
     * ser tratados como ANÚNCIO/DESTAQUE no player — mostram capa + título
     * sem artista/álbum.
     *
     * Adicionar aqui sempre que criares uma playlist no AzuraCast cujo
     * conteúdo seja institucional (vinhetas longas, identidades de programa,
     * promos especiais, etc) em vez de música regular.
     *
     * Exemplos que cobrem o setup actual:
     *  - "Especiais Infantil - Abertura/Identidade/Fecho" → bate "Especiais"
     *  - "Anúncios Eventos" → bate "Anúncios"
     */
    announcementPlaylists: [
      "Especiais Infantil",  // cobre Abertura/Identidade/Fecho (54/55/56)
      // NÃO incluir "Especial" genérico — "Especial do Dia" é rotation
      // de música real, não anúncio.
    ],
  },

  // Parceiros gerais
  partners: [
    {
      name: "Oriflame",
      logo: "/partners/oriflame.jpg",
      url: "https://shop.oriflame.com/PT-alexandraserra/bGOLVwKh5",
    },
    {
      name: "O Boticário",
      logo: "/partners/boticario2.jpg",
      url: "#",
    },
    {
      name: "GeekPop & Toys",
      logo: "/partners/geektoys.jpg",
      url: "https://geekpoptoys.com.br/",
    },
    {
      name: "Casa da Guia",
      logo: "/partners/casadaguia.jpg",
      url: "https://casadaguiacascais.pt/",
    },
    {
      name: "R.Rodyner Gallery",
      logo: "/partners/rrodynergallery.jpg",
      url: "https://www.instagram.com/rrodynergallery/",
    },
    {
      name: "Motivar",
      logo: "/partners/motivar-lotus.jpg",
      url: "https://motivar.pt",
    },
    {
      name: "ClickSaber",
      logo: "/partners/clicksaber.jpg",
      url: "https://clicksaber.org",
    },
    {
      name: "Astral Vita",
      logo: "/partners/astralvita.jpg",
      url: "https://astralvita.com/",
    },
  ],
  // Rock in Rio Lisboa — Festival Mode
  // enabled: true → decorações festivas em todo o site (durante o festival)
  // enabled: false → modo recordação: faixa + overlay + logo no footer desligados;
  //   fica só o card de parceria (permanente) na Home + a página /rockinrio como memória.
  // Festival terminou (28 Jun 2026) → modo recordação ativo.
  rockInRio: {
    enabled: false,
    partnerName: "Rock in Rio Lisboa",
    partnerUrl: "https://rockinriolisboa.pt/",
    partnerPageUrl: "/rockinrio",
    partnerLogo: "/partners/rockinrio.png",
    partnerLogoWhite: "/rock-in-rio-branco.png",
    partnerLetteringWhite: "/rock-in-rio-lettering-branco.png",
  },
  // Dia das Bruxas + Pão-por-Deus — tema sazonal (src/components/seasonal/halloween/).
  // Liga e desliga sozinho pela janela [start, end); enabled:false desliga já.
  // Lisboa está em WET (UTC+0) desde 25/10/2026, por isso as horas são UTC.
  halloween: {
    enabled: true,
    start: "2026-10-27T00:00:00+00:00",
    end: "2026-11-02T00:00:00+00:00",
    paoPorDeus: "2026-11-01T00:00:00+00:00",
  },
  // Natal / Boas Festas — tema sazonal (src/components/seasonal/natal/).
  // Janela [start, end): o dia 26/12 inteiro ainda é natalino. Lisboa em WET = UTC.
  natal: {
    enabled: true,
    start: "2026-11-13T00:00:00+00:00",
    end: "2026-12-27T00:00:00+00:00",
    christmas: "2026-12-25T00:00:00+00:00",
  },
  // Ano Novo — tema sazonal (src/components/seasonal/anonovo/).
  // Janela [start, end): o dia 2/1 inteiro ainda é de festa. Lisboa em WET = UTC.
  anonovo: {
    enabled: true,
    start: "2026-12-29T00:00:00+00:00",
    end: "2027-01-03T00:00:00+00:00",
    newYear: "2027-01-01T00:00:00+00:00",
  },
  // Homenagem (luto) — faixa sóbria no topo da home a ligar à peça (src/components/homenagem/).
  // Janela [start, end) em UTC, desliga sozinha; enabled:false desliga já. Lisboa em WET = UTC.
  homenagem: {
    enabled: true,
    start: "2026-12-18T00:00:00+00:00",
    end: "2026-12-25T00:00:00+00:00",
    label: "Homenagem · Judite Sousa (1960–2026)",
    href: "/programas/noticias-olha-que-duas/homenagem-judite-sousa",
  },
} as const;
