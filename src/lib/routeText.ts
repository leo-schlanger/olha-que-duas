import type { BodyLink } from "./crawlerBody";

/**
 * Visible text of the fixed routes for search engines (middleware.ts): the h1 and texts the
 * visitor reads, never the meta description. robotEqualsPage.test.tsx renders every page and
 * fails when a line here is not on it: change both together.
 */
export interface RouteText {
  h1: string;
  intro: string[];
  /** Links in the page's own content. */
  links?: BodyLink[];
  /** Pages without the site header do not show its menu. */
  noMenu?: true;
}

const GAMES: Record<string, string> = {
  "/kids/jogos/quiz": "Quiz",
  "/kids/jogos/memoria": "Memória",
  "/kids/jogos/pacman": "Baby Shark",
  "/kids/jogos/snake": "Cobra",
};

/** «Queres outro jogo?» of each game page. */
const otherGames = (current: string): BodyLink[] =>
  Object.entries(GAMES).filter(([href]) => href !== current).map(([href, label]) => ({ href, label }));

export const ROUTE_TEXT: Record<string, RouteText> = {
  "/": {
    h1: "Olha que Duas, rádio online 24 horas com música, programas e histórias",
    intro: [
      "Música, conversas e programas feitos com afeto, de Portugal para o mundo. Carregue no play e ouça já, sem registo.",
      "Duas comunicadoras luso-brasileiras que juntaram a rádio, a escrita e a estratégia de marca num só projeto, com quem as ajuda a pô-lo no ar.",
    ],
  },
  "/programas": {
    h1: "Programas",
    intro: ["Notícias, biografias, opinião e reflexão que não saem em mais lado nenhum."],
  },
  "/noticias": {
    h1: "Últimas Notícias",
    intro: ["Acompanhe as principais notícias de política, empreendedorismo e acontecimentos em Portugal, Brasil e no mundo."],
  },
  "/galeria": {
    h1: "Momentos Especiais",
    intro: ["Explore a nossa coleção de fotos de entrevistas, eventos e bastidores. Cada imagem conta uma história."],
  },
  "/servicos": {
    h1: "Comunicação para o seu negócio: consultoria, redes sociais, rádio e vídeo",
    intro: [
      "Agência de comunicação com rádio própria",
      "Dizemos-lhe o que comunicar e tratamos de o pôr nas redes, no ar e em vídeo. Fale connosco e fazemos um orçamento à medida.",
      "Parceiros oficiais do Rock in Rio Lisboa 2026 · Rádio online 24 horas",
      "Diga-nos o que faz e o que precisa. Respondemos com um orçamento à medida, sem compromisso.",
    ],
    links: [{ href: "/auditoria-gratuita", label: "Auditoria gratuita de 15 min" }],
  },
  "/kids": {
    h1: "O Olha que Duas tem Espaço Kids!",
    intro: [
      "Música, histórias, brincadeiras e muita imaginação para a pequenada!",
      "Um cantinho especial cheio de música, histórias e surpresas. Conhece o primeiro programa que já está no ar:",
      "Um programa pensado para os mais pequenos: música, histórias, convidados especiais e muita imaginação. A Leonor leva a pequenada numa viagem cheia de cor, alegria e descoberta — todos os dias na rádio Olha que Duas.",
    ],
  },
  "/kids/historias": {
    h1: "Histórias Encantadas",
    intro: [
      "Aconchega-te e prepara-te para ouvir histórias incríveis!",
      "Mais uma história encantada narrada no Cantinho da Pequenada com a Leonor!",
      "O Rexy descobre que a verdadeira força está no coração. Uma história da Enseada Carnívora!",
      "O Baby Shark e os amigos entram numa maratona de dança cheia de ritmo e diversão!",
    ],
    links: [{ href: "/kids", label: "Voltar ao Kids" }],
  },
  "/kids/jogos": {
    h1: "Vamos jogar no Cantinho!",
    intro: ["Quatro brincadeiras com a Alexandra, a Marluce, o Leo e o Micro — o mascote da rádio."],
    links: [
      { href: "/kids/jogos/quiz", label: "Quiz do Cantinho", text: ["Perguntas da rádio, das Duas e do Cantinho da Pequenada."] },
      { href: "/kids/jogos/memoria", label: "Memória das Duas", text: ["Encontra os pares da Alexandra, da Marluce, do Leo e do Micro."] },
      { href: "/kids/jogos/pacman", label: "Baby Shark", text: ["Nada com o Baby Shark, apanha bolhas musicais e foge das águas-vivas!"] },
      { href: "/kids/jogos/snake", label: "Cobra Arco-Íris", text: ["Uma cobrinha fofa e colorida. Apanha estrelas e cresce sem parar!"] },
    ],
  },
  "/kids/jogos/quiz": { h1: "Quiz do Cantinho", intro: ["Perguntas da rádio, das Duas e da pequenada.", "Queres outro jogo?"], links: otherGames("/kids/jogos/quiz") },
  "/kids/jogos/memoria": { h1: "Memória das Duas", intro: ["Encontra os pares da família do Cantinho!", "Queres outro jogo?"], links: otherGames("/kids/jogos/memoria") },
  "/kids/jogos/pacman": {
    h1: "Baby Shark",
    intro: [
      "Doo doo doo doo — apanha as bolhas e foge das águas-vivas!",
      "Apanha todas as bolhas do oceano.",
      "Tens 3 vidas para a família toda.",
      "Setas, WASD ou desliza no ecrã. As bolhas douradas dão super-poder!",
    ],
    links: otherGames("/kids/jogos/pacman"),
  },
  "/kids/jogos/snake": {
    h1: "Cobra Arco-Íris",
    intro: [
      "A cobrinha mais fofa e colorida do Cantinho.",
      "Uma cobrinha fofa que adora estrelas de açúcar.",
      "Apanha as estrelas para crescer e ficar ainda mais colorida.",
      "Setas, WASD ou desliza no ecrã. Apanha as estrelas e não bates nas paredes!",
    ],
    links: otherGames("/kids/jogos/snake"),
  },
  "/rockinrio": {
    h1: "Rock in Rio Lisboa 2026",
    intro: [
      "Foram 4 dias inesquecíveis no maior festival de música do mundo. 5 palcos, 80 000 pessoas por dia — e nós vivemos tudo.",
      "O palco principal e maior do festival, com novo espetáculo audiovisual para 2026. Aqui atuam os headliners e os maiores nomes da música mundial perante 80 000 pessoas.",
      "O vale dos sons diversos — reuniões lendárias, artistas emergentes e descobertas inesperadas. Com 20 000 lugares e 50 metros de palco, é onde nascem as surpresas do festival.",
    ],
    links: [{ href: "/galeria/rock-in-rio-lisboa-20260620", label: "Ver a Galeria" }],
  },
  "/auditoria-gratuita": {
    h1: "Quer pôr a sua marca no mapa? Comece com uma Auditoria Gratuita",
    intro: [
      "Descubra em 15 minutos o que está a travar o crescimento da sua marca — e como resolvê-lo.",
      "Descubra o nosso propósito e como podemos dar voz à sua marca.",
      "Uma análise clara, direta e personalizada sobre a sua marca. Sem compromisso. Sem vendas agressivas. Só valor real.",
      "A maioria das marcas comunica às cegas. Nós mostramos-lhe onde está, para onde pode ir e como chegar lá.",
      "Preencha o formulário e receba contacto em menos de 24 horas.",
    ],
    links: [
      { href: "/privacidade", label: "Política de Privacidade" },
      { href: "/termos", label: "Termos" },
    ],
    noMenu: true,
  },
  // Questions and answers come from faqContent.ts (middleware.ts).
  "/faq": {
    h1: "Perguntas Frequentes",
    intro: ["Encontre respostas para as dúvidas mais comuns sobre a aplicação Olha que Duas."],
    links: [
      { href: "/privacidade", label: "Política de Privacidade" },
      { href: "/termos", label: "Termos de Utilização" },
      { href: "/", label: "Voltar ao início" },
    ],
    noMenu: true,
  },
  "/newsletter": {
    h1: "Olha que Duas",
    intro: [
      "Newsletter Exclusiva",
      "Junta-te a milhares de pessoas inspiradoras",
      "Recebe em primeira mão novidades, descontos exclusivos e conteúdo que não partilhamos em mais lado nenhum.",
      "Sê a primeira a saber sobre novos episódios, entrevistas exclusivas e eventos especiais.",
    ],
    links: [{ href: "/privacidade", label: "Política de Privacidade" }],
    noMenu: true,
  },
  "/privacidade": {
    h1: "Política de Privacidade",
    intro: [
      'A Olha que Duas ("nós", "nosso" ou "nossa") está comprometida em proteger a sua privacidade. Esta Política de Privacidade explica como recolhemos, usamos e protegemos as suas informações quando utiliza a nossa aplicação móvel e website.',
      "Ao utilizar os nossos serviços, concorda com a recolha e utilização de informações de acordo com esta política. Esta política está em conformidade com o Regulamento Geral de Proteção de Dados (RGPD) da União Europeia.",
    ],
    links: [{ href: "/", label: "Voltar ao início" }],
    noMenu: true,
  },
  "/termos": {
    h1: "Termos de Utilização",
    intro: [
      'Ao descarregar, instalar ou utilizar a aplicação Olha que Duas ("Aplicação"), concorda em ficar vinculado a estes Termos de Utilização ("Termos"). Se não concordar com estes Termos, não utilize a Aplicação.',
    ],
    links: [
      { href: "/privacidade", label: "Política de Privacidade" },
      { href: "/", label: "Voltar ao início" },
    ],
    noMenu: true,
  },
};
