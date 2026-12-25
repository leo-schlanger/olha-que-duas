import { siteConfig } from "../config/site";

/**
 * Questions and answers of /faq: ONE source for the page (FAQ.tsx) and for the HTML that
 * search engines get (middleware.ts), so plain data and no JSX.
 */

/** A string is a text; a string[] is a bullet list. Inside: **bold** and [label](url). */
export type FAQBlock = string | string[];

export interface FAQItem {
  question: string;
  answer: string | FAQBlock[];
}

export interface FAQCategory {
  title: string;
  icon: string;
  items: FAQItem[];
}

export interface Inline {
  text: string;
  bold?: boolean;
  href?: string;
}

export const answerBlocks = (answer: FAQItem["answer"]): FAQBlock[] => (typeof answer === "string" ? [answer] : answer);

/** "a **b** [c](/d)" -> its parts, in order. */
export function inlineParts(text: string): Inline[] {
  return text
    .split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/)
    .filter(Boolean)
    .map((part) => {
      const bold = part.match(/^\*\*(.+)\*\*$/);
      if (bold) return { text: bold[1], bold: true };
      const link = part.match(/^\[(.+)\]\((.+)\)$/);
      return link ? { text: link[1], href: link[2] } : { text: part };
    });
}

export const faqData: FAQCategory[] = [
  {
    title: "Sobre a Aplicação",
    icon: "📱",
    items: [
      {
        question: "O que é o Olha que Duas?",
        answer: "O Olha que Duas é uma aplicação móvel e rádio online portuguesa que oferece entretenimento, bem-estar e conversas autênticas. Temos uma programação diversificada com programas sobre nutrição, motivação, empreendedorismo e muito mais, 24 horas por dia.",
      },
      {
        question: "Onde posso descarregar a aplicação?",
        answer: [
          "A aplicação está disponível para dispositivos Android na [Google Play Store](https://play.google.com/store/apps/details?id=com.olhaqueduas.app). A versão para iOS (iPhone/iPad) estará disponível em breve na App Store.",
        ],
      },
      {
        question: "A aplicação é gratuita?",
        answer: "Sim, a aplicação é totalmente gratuita para descarregar e utilizar. A versão gratuita inclui anúncios. Se preferir uma experiência sem anúncios, pode adquirir a versão premium através de uma compra única dentro da aplicação.",
      },
      {
        question: "A aplicação funciona offline?",
        answer: "A rádio e as notícias requerem ligação à internet para funcionar. No entanto, algumas funcionalidades como as definições e preferências ficam guardadas localmente no seu dispositivo.",
      },
      {
        question: "Quais são os requisitos mínimos para usar a aplicação?",
        answer: "Para Android, é necessário a versão 6.0 (Marshmallow) ou superior. Para iOS, será necessário iOS 13 ou superior. Recomendamos uma ligação à internet estável para a melhor experiência de streaming.",
      },
    ],
  },
  {
    title: "Rádio e Streaming",
    icon: "📻",
    items: [
      {
        question: "Como posso ouvir a rádio?",
        answer: "Basta abrir a aplicação e tocar no botão de play na página principal. A rádio começará a transmitir automaticamente. Pode ajustar o volume usando o controlo deslizante abaixo do botão de play.",
      },
      {
        question: "Posso ouvir a rádio em segundo plano?",
        answer: "Sim! A aplicação suporta reprodução em segundo plano. Pode minimizar a aplicação ou bloquear o ecrã e a rádio continuará a tocar. Os controlos de reprodução também aparecem no ecrã de bloqueio e na área de notificações.",
      },
      {
        question: "A rádio está a cortar ou sem som. O que fazer?",
        answer: [
          "Se estiver a ter problemas com o streaming, experimente:",
          [
            "Verificar a sua ligação à internet",
            "Tocar no botão de atualizar (ícone de seta circular)",
            "Fechar e reabrir a aplicação",
            "Verificar se o volume do dispositivo não está em silêncio",
            "Verificar se não tem outras aplicações de áudio em conflito",
          ],
        ],
      },
      {
        question: "Qual é a qualidade do streaming?",
        answer: "O streaming é transmitido em 192kbps, oferecendo uma qualidade de áudio alta e clara. O consumo de dados é aproximadamente 86MB por hora de escuta.",
      },
      {
        question: "Posso ver que música está a tocar?",
        answer: "Sim! Quando uma música está a tocar, a aplicação mostra o título e artista da música atual, incluindo a capa do álbum quando disponível. Esta informação também aparece no ecrã de bloqueio.",
      },
    ],
  },
  {
    title: "Programação e Lembretes",
    icon: "🔔",
    items: [
      {
        question: "Onde posso ver a programação da rádio?",
        answer: "A programação semanal está disponível na página principal da aplicação, na secção 'Programação Semanal'. Também pode aceder através do botão de informação (i) no topo da página da rádio.",
      },
      {
        question: "Como ativo lembretes para os meus programas favoritos?",
        answer: "Na lista de programação, cada programa tem um ícone de sininho ao lado. Toque no sininho para ativar o lembrete. Receberá uma notificação antes do programa começar. Pode configurar a antecedência do lembrete nas Definições.",
      },
      {
        question: "Com que antecedência recebo os lembretes?",
        answer: "Por defeito, os lembretes são enviados 15 minutos antes do programa começar. Pode alterar para 5, 15, 30 ou 60 minutos nas Definições da aplicação, na secção 'Notificações'.",
      },
      {
        question: "Como desativo os lembretes?",
        answer: "Pode desativar lembretes individuais tocando novamente no sininho do programa. Para desativar todos os lembretes de uma vez, vá às Definições e desative a opção 'Notificações'.",
      },
      {
        question: "Porque não estou a receber os lembretes?",
        answer: [
          "Se não estiver a receber lembretes, verifique:",
          [
            "Se as notificações estão ativadas nas Definições da aplicação",
            "Se as notificações estão permitidas nas definições do dispositivo",
            "Se o modo 'Não Incomodar' está desativado",
            "Se a aplicação não está a ser otimizada/restringida pelo sistema",
          ],
        ],
      },
    ],
  },
  {
    title: "Previsão Meteorológica",
    icon: "🌤️",
    items: [
      {
        question: "Como funciona a previsão do tempo?",
        answer: "A aplicação mostra a previsão meteorológica para a sua localização atual, incluindo temperatura, condições atmosféricas, previsão horária e previsão para os próximos dias.",
      },
      {
        question: "Porque me pede autorização de localização?",
        answer: "Para mostrar a previsão do tempo da sua área, a aplicação precisa de aceder à sua localização. Esta informação é usada apenas para obter os dados meteorológicos e não é armazenada nem partilhada.",
      },
      {
        question: "Posso usar o clima sem dar acesso à localização?",
        answer: "Sim! Se não autorizar o acesso à localização, a aplicação mostrará a previsão meteorológica de Lisboa como localização predefinida. Pode alterar esta preferência a qualquer momento nas definições do dispositivo.",
      },
      {
        question: "Com que frequência os dados são atualizados?",
        answer: "Os dados meteorológicos são atualizados automaticamente quando abre a aplicação ou a página do clima. Também pode atualizar manualmente puxando o ecrã para baixo (pull-to-refresh) ou tocando no botão de atualizar.",
      },
      {
        question: "Os dados meteorológicos são precisos?",
        answer: "Os dados são obtidos de serviços meteorológicos profissionais. No entanto, como qualquer previsão do tempo, podem haver variações. Para informações críticas, recomendamos consultar também o IPMA (Instituto Português do Mar e da Atmosfera).",
      },
    ],
  },
  {
    title: "Premium e Compras",
    icon: "⭐",
    items: [
      {
        question: "O que inclui a versão premium?",
        answer: "A versão premium remove todos os anúncios da aplicação, oferecendo uma experiência limpa e sem interrupções. Todas as funcionalidades da aplicação (rádio, notícias, clima, lembretes) estão disponíveis tanto na versão gratuita como na premium.",
      },
      {
        question: "Quanto custa a versão premium?",
        answer: "A versão premium está disponível através de um pagamento único. O preço atual pode ser consultado na secção 'Premium' dentro das Definições da aplicação. O pagamento é processado de forma segura através da Google Play Store ou Apple App Store.",
      },
      {
        question: "É uma subscrição ou pagamento único?",
        answer: "É um pagamento único! Não há mensalidades nem renovações automáticas. Após a compra, a remoção de anúncios é permanente.",
      },
      {
        question: "Mudei de telemóvel. Como recupero a minha compra?",
        answer: "Se reinstalar a aplicação ou mudar de dispositivo, pode restaurar a sua compra nas Definições, tocando em 'Restaurar compra anterior'. Certifique-se de que está a usar a mesma conta Google ou Apple ID com que fez a compra original.",
      },
      {
        question: "Como posso pedir um reembolso?",
        answer: [
          "Os reembolsos são processados pela loja onde efetuou a compra:",
          [
            "**Google Play:** Aceda a play.google.com/store/account/orderhistory",
            "**App Store:** Aceda a reportaproblem.apple.com",
          ],
          "Os pedidos de reembolso estão sujeitos às políticas de cada loja.",
        ],
      },
    ],
  },
  {
    title: "Privacidade e Dados",
    icon: "🔒",
    items: [
      {
        question: "Que dados a aplicação recolhe?",
        answer: [
          "Recolhemos apenas os dados necessários para o funcionamento da aplicação:",
          [
            "Localização (apenas com a sua autorização, para o clima)",
            "Identificador de anúncios (para exibir publicidade)",
            "Preferências da aplicação (armazenadas localmente no dispositivo)",
          ],
          "Para mais detalhes, consulte a nossa [Política de Privacidade](/privacidade).",
        ],
      },
      {
        question: "Os meus dados são vendidos a terceiros?",
        answer: "Não. Os seus dados pessoais nunca são vendidos. Utilizamos serviços de terceiros (Google AdMob para anúncios, serviço de meteorologia) que podem processar dados de acordo com as suas próprias políticas, mas não vendemos nem partilhamos os seus dados para fins de marketing.",
      },
      {
        question: "Como posso controlar os anúncios personalizados?",
        answer: "Quando instala a aplicação pela primeira vez, é apresentado um ecrã de consentimento onde pode escolher entre anúncios personalizados ou não personalizados. Pode alterar esta preferência a qualquer momento nas Definições, na secção 'Privacidade'.",
      },
      {
        question: "Como posso eliminar os meus dados?",
        answer: `As preferências e dados da aplicação são armazenados localmente no seu dispositivo. Para os eliminar, basta desinstalar a aplicação. Para cancelar a newsletter, use a ligação incluída em cada envio. Para pedir o acesso ou a eliminação de mensagens que nos tenha enviado, ou de quaisquer outros dados, contacte-nos através do email ${siteConfig.contact.email}.`,
      },
      {
        question: "A aplicação cumpre o RGPD?",
        answer: "Sim, a aplicação está em total conformidade com o Regulamento Geral de Proteção de Dados (RGPD). Respeitamos todos os seus direitos, incluindo o direito de acesso, retificação, eliminação e portabilidade dos dados.",
      },
    ],
  },
  {
    title: "Problemas Técnicos",
    icon: "🔧",
    items: [
      {
        question: "A aplicação está a crashar. O que fazer?",
        answer: [
          "Se a aplicação estiver a fechar inesperadamente:",
          [
            "Certifique-se de que tem a versão mais recente da aplicação",
            "Reinicie o dispositivo",
            "Limpe a cache da aplicação nas definições do sistema",
            "Se o problema persistir, desinstale e reinstale a aplicação",
          ],
        ],
      },
      {
        question: "A aplicação está a gastar muita bateria?",
        answer: "O streaming de áudio em segundo plano consome alguma bateria, mas otimizamos ao máximo. Se notar consumo excessivo, verifique se não tem outras aplicações em conflito e se a ligação à internet está estável (ligações instáveis consomem mais bateria).",
      },
      {
        question: "Os dados móveis estão a ser consumidos rapidamente?",
        answer: "O streaming de rádio consome aproximadamente 86MB por hora. Para poupar dados, recomendamos utilizar Wi-Fi quando possível. A previsão meteorológica e as notícias consomem dados mínimos.",
      },
      {
        question: "A aplicação não abre ou fica bloqueada no loading?",
        answer: [
          "Experimente:",
          [
            "Verificar a ligação à internet",
            "Forçar o encerramento da aplicação e reabrir",
            "Reiniciar o dispositivo",
            "Verificar se há atualizações disponíveis",
            "Limpar cache e dados da aplicação",
          ],
        ],
      },
      {
        question: "Como reporto um bug ou problema?",
        answer: [
          "Agradecemos o seu feedback! Pode reportar problemas:",
          [
            `Por email: ${siteConfig.contact.email}`,
            "Através das redes sociais (Instagram, Facebook)",
            "Deixando um comentário na Google Play Store",
          ],
          "Por favor, inclua o modelo do dispositivo, versão do sistema operativo e uma descrição detalhada do problema.",
        ],
      },
    ],
  },
  {
    title: "Contacto e Suporte",
    icon: "💬",
    items: [
      {
        question: "Como posso contactar a equipa?",
        answer: [
          "Pode contactar-nos através de:",
          [
            `**Email:** ${siteConfig.contact.email}`,
            "**Instagram:** @olhaqueduas",
            "**Facebook:** Olha que Duas",
          ],
        ],
      },
      {
        question: "Qual é o tempo de resposta do suporte?",
        answer: "Fazemos o nosso melhor para responder a todas as questões no prazo de 48 horas úteis. Questões mais complexas podem demorar um pouco mais.",
      },
      {
        question: "Posso sugerir novos programas ou funcionalidades?",
        answer: "Claro que sim! Adoramos ouvir as sugestões da nossa comunidade. Envie as suas ideias por email ou através das redes sociais. Todas as sugestões são lidas e consideradas pela equipa.",
      },
      {
        question: "Como posso participar nos programas da rádio?",
        answer: "Alguns dos nossos programas aceitam participação dos ouvintes! Siga-nos nas redes sociais para saber quando há oportunidades de participação, ou envie-nos uma mensagem a manifestar o seu interesse.",
      },
      {
        question: "Posso anunciar na Olha que Duas?",
        answer: `Sim, temos várias opções de publicidade e parcerias. Para mais informações sobre oportunidades comerciais, envie um email para ${siteConfig.contact.email} com o assunto 'Publicidade'.`,
      },
    ],
  },
];
