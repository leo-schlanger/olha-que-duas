import { routeMeta } from "@/lib/routeMeta";
import { Fragment, useState } from "react";
import { Link } from "react-router-dom";
import { useMetaTags, getPageBreadcrumbJsonLd } from "@/hooks/useMetaTags";
import { siteConfig } from "@/config/site";
import { answerBlocks, faqData, inlineParts, type FAQItem } from "@/lib/faqContent";

const linkClass = "text-[#FFD700] hover:underline";

const InlineText = ({ text }: { text: string }) => (
  <>
    {inlineParts(text).map((part, i) =>
      part.href?.startsWith("/") ? (
        <Link key={i} to={part.href} className={linkClass}>{part.text}</Link>
      ) : part.href ? (
        <a key={i} href={part.href} target="_blank" rel="noopener noreferrer" className={linkClass}>{part.text}</a>
      ) : part.bold ? (
        <strong key={i}>{part.text}</strong>
      ) : (
        <Fragment key={i}>{part.text}</Fragment>
      ),
    )}
  </>
);

const Answer = ({ answer }: { answer: FAQItem["answer"] }) => (
  <>
    {answerBlocks(answer).map((block, i) =>
      typeof block === "string" ? (
        <InlineText key={i} text={block} />
      ) : (
        <ul key={i} className="list-disc list-inside mt-2 space-y-1">
          {block.map((item) => (
            <li key={item}><InlineText text={item} /></li>
          ))}
        </ul>
      ),
    )}
  </>
);

const FAQAccordion = ({ item, isOpen, onToggle }: { item: FAQItem; isOpen: boolean; onToggle: () => void }) => {
  return (
    <div className="border-b border-gray-700 last:border-b-0">
      <button
        onClick={onToggle}
        className="w-full py-4 flex items-start justify-between text-left hover:bg-[#2a2a2a] transition-colors px-4 -mx-4"
      >
        <span className="text-white font-medium pr-4">{item.question}</span>
        <span className={`text-[#FFD700] text-xl transform transition-transform ${isOpen ? 'rotate-45' : ''}`}>
          +
        </span>
      </button>
      {/* Closed answers stay in the page (hidden): search engines read them in the raw HTML too */}
      <div hidden={!isOpen} className="pb-4 text-gray-300 leading-relaxed">
        <Answer answer={item.answer} />
      </div>
    </div>
  );
};

const FAQ = () => {
  const [openItems, setOpenItems] = useState<Record<string, boolean>>({});

  // SEO Meta Tags
  useMetaTags({
    ...routeMeta("/faq"),
    jsonLd: getPageBreadcrumbJsonLd('FAQ', 'https://www.olhaqueduas.com/faq'),
  });

  const toggleItem = (categoryIndex: number, itemIndex: number) => {
    const key = `${categoryIndex}-${itemIndex}`;
    setOpenItems(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const expandAll = () => {
    const allOpen: Record<string, boolean> = {};
    faqData.forEach((category, catIndex) => {
      category.items.forEach((_, itemIndex) => {
        allOpen[`${catIndex}-${itemIndex}`] = true;
      });
    });
    setOpenItems(allOpen);
  };

  const collapseAll = () => {
    setOpenItems({});
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white">
      <div className="container mx-auto px-4 py-12 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <Link to="/" className="text-[#FFD700] hover:underline mb-4 inline-block">
            ← Voltar ao início
          </Link>
          <h1 className="text-4xl font-bold text-[#FFD700] mb-2">
            Perguntas Frequentes
          </h1>
          <p className="text-gray-400 mb-6">
            Encontre respostas para as dúvidas mais comuns sobre a aplicação Olha que Duas.
          </p>

          {/* Expand/Collapse buttons */}
          <div className="flex gap-4">
            <button
              onClick={expandAll}
              className="text-sm text-[#FFD700] hover:underline"
            >
              Expandir todas
            </button>
            <span className="text-gray-600">|</span>
            <button
              onClick={collapseAll}
              className="text-sm text-[#FFD700] hover:underline"
            >
              Recolher todas
            </button>
          </div>
        </div>

        {/* Quick Navigation */}
        <div className="bg-[#2a2a2a] rounded-lg p-6 mb-8">
          <h2 className="text-lg font-semibold text-white mb-4">Navegação Rápida</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {faqData.map((category, index) => (
              <a
                key={index}
                href={`#category-${index}`}
                className="flex items-center gap-2 text-gray-300 hover:text-[#FFD700] transition-colors"
              >
                <span>{category.icon}</span>
                <span className="text-sm">{category.title}</span>
              </a>
            ))}
          </div>
        </div>

        {/* FAQ Categories */}
        <div className="space-y-8">
          {faqData.map((category, categoryIndex) => (
            <section key={categoryIndex} id={`category-${categoryIndex}`} className="scroll-mt-8">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">{category.icon}</span>
                <h2 className="text-2xl font-semibold text-white">{category.title}</h2>
              </div>

              <div className="bg-[#242424] rounded-lg p-4">
                {category.items.map((item, itemIndex) => (
                  <FAQAccordion
                    key={itemIndex}
                    item={item}
                    isOpen={openItems[`${categoryIndex}-${itemIndex}`] || false}
                    onToggle={() => toggleItem(categoryIndex, itemIndex)}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>

        {/* Still need help section */}
        <div className="mt-12 bg-gradient-to-r from-[#d6402e] to-[#FFD700] rounded-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-white mb-4">
            Ainda tem dúvidas?
          </h2>
          <p className="text-white/90 mb-6">
            Se não encontrou a resposta que procurava, não hesite em contactar-nos.
            Estamos sempre disponíveis para ajudar!
          </p>
          <a
            href={`mailto:${siteConfig.contact.email}`}
            className="inline-block bg-white text-[#1a1a1a] font-semibold px-8 py-3 rounded-full hover:bg-gray-100 transition-colors"
          >
            Enviar Email
          </a>
        </div>

        {/* Footer Links */}
        <div className="mt-12 pt-8 border-t border-gray-700 text-center space-x-4">
          <Link to="/privacidade" className="text-[#FFD700] hover:underline">
            Política de Privacidade
          </Link>
          <span className="text-gray-600">|</span>
          <Link to="/termos" className="text-[#FFD700] hover:underline">
            Termos de Utilização
          </Link>
          <span className="text-gray-600">|</span>
          <Link to="/" className="text-[#FFD700] hover:underline">
            Voltar ao início
          </Link>
        </div>
      </div>
    </div>
  );
};

export default FAQ;
