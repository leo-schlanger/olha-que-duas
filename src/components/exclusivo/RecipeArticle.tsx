import { ChefHat, Clock, Users, UtensilsCrossed } from "lucide-react";
import { introWithoutExcerpt, type Recipe, type RecipeBlock, type RecipeFigure, type RecipeSection } from "@/lib/recipeContent";

/**
 * Recipe layout of the «Receitas Olha que Duas» program: cover, time/servings strip,
 * ingredients card, numbered steps, step photos and the «O segredo» box.
 * Every surface sets its own background and text colour (see RECIPE_PALETTE), so nothing
 * depends on the page colour; the accent is only used as text on light surfaces.
 */
export const RECIPE_PALETTE = {
  accent: "#7a2a12",
  mustard: "#f6c23a",
  soft: "#fbefd6",
  ink: "#1c0a10",
  body: "#3b2a22",
  paper: "#fffaf0",
  wood: "#561f0f",
} as const;

function metaIcon(label: string) {
  if (/tempo|prepara|forno/i.test(label)) return Clock;
  if (/dose|rende|por[çc][õo]es|pessoas/i.test(label)) return Users;
  return UtensilsCrossed;
}

function Html({ html, className = "" }: { html: string; className?: string }) {
  return <div className={`receita-texto ${className}`} dangerouslySetInnerHTML={{ __html: html }} />;
}

// One photo per row at its own proportions: step photos come in 4:3, 5:4 and 16:9.
function Figures({ figures }: { figures: RecipeFigure[] }) {
  return (
    <div className="my-10 grid gap-6">
      {figures.map((figure, index) => (
        <figure key={`${figure.src}-${index}`} className="receita-foto min-w-0">
          <img
            src={figure.src}
            alt={figure.alt}
            loading="lazy"
            decoding="async"
            width={1440}
            height={1080}
            className="block h-auto max-h-[80vh] w-full rounded-xl object-contain"
          />
          {figure.caption && <figcaption>{figure.caption}</figcaption>}
        </figure>
      ))}
    </div>
  );
}

function Secret({ label, html }: { label: string | null; html: string }) {
  return (
    <aside className="receita-segredo my-10" aria-label={label ?? "O segredo"}>
      <div className="receita-azulejo receita-segredo-azulejo" aria-hidden />
      <div className="min-w-0 px-5 py-5 sm:px-7 sm:py-6">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em]">
          <ChefHat className="h-4 w-4 shrink-0" aria-hidden />
          {label}
        </p>
        <div className="receita-segredo-texto mt-2" dangerouslySetInnerHTML={{ __html: html }} />
      </div>
    </aside>
  );
}

function Blocks({ blocks }: { blocks: RecipeBlock[] }) {
  return (
    <>
      {blocks.map((block, index) => {
        if (block.kind === "figures") return <Figures key={index} figures={block.figures} />;
        if (block.kind === "secret") return <Secret key={index} label={block.label} html={block.html} />;
        return <Html key={index} html={block.html} />;
      })}
    </>
  );
}

function SectionTitle({ id, children }: { id: string; children: string }) {
  return (
    <h2 id={id} className="receita-titulo font-display">
      {children}
    </h2>
  );
}

function Section({ section, index }: { section: RecipeSection; index: number }) {
  const id = `receita-${section.kind}-${index}`;
  if (section.kind === "ingredients") {
    return (
      <section className="receita-ingredientes mt-10" aria-labelledby={id}>
        <div className="receita-azulejo h-6" aria-hidden />
        <div className="px-5 pb-6 pt-5 sm:px-8 sm:pb-8">
          <h2 id={id} className="font-display text-3xl leading-tight sm:text-4xl">
            {section.title}
          </h2>
          {section.groups.map((group, groupIndex) => (
            <div key={groupIndex} className="mt-5">
              {group.title && <h3 className="receita-grupo">{group.title}</h3>}
              <ul className="receita-lista">
                {group.items.map((item, itemIndex) => (
                  <li key={itemIndex} dangerouslySetInnerHTML={{ __html: item }} />
                ))}
              </ul>
            </div>
          ))}
          {section.notes.length > 0 && (
            <div className="receita-notas mt-6">
              <Blocks blocks={section.notes} />
            </div>
          )}
        </div>
      </section>
    );
  }
  if (section.kind === "steps") {
    return (
      <section className="mt-12" aria-labelledby={id}>
        <SectionTitle id={id}>{section.title}</SectionTitle>
        <Blocks blocks={section.lead} />
        <ol className="receita-passos mt-6">
          {section.steps.map((step, stepIndex) => (
            <li key={stepIndex} className="receita-passo">
              <span className="receita-numero" aria-hidden>
                {stepIndex + 1}
              </span>
              <div className="min-w-0">
                {step.title && <p className="receita-passo-titulo">{step.title}</p>}
                <div className="receita-passo-texto" dangerouslySetInnerHTML={{ __html: step.html }} />
              </div>
            </li>
          ))}
        </ol>
        <Blocks blocks={section.blocks} />
      </section>
    );
  }
  return (
    <section className="mt-12" aria-labelledby={id}>
      <SectionTitle id={id}>{section.title}</SectionTitle>
      <Blocks blocks={section.blocks} />
    </section>
  );
}

export function RecipeArticle({
  recipe,
  cover,
  title,
  excerpt,
}: {
  recipe: Recipe;
  cover?: string | null;
  title: string;
  excerpt?: string | null;
}) {
  const intro = introWithoutExcerpt(recipe.intro, excerpt);
  return (
    <div className="receita mt-8">
      {cover && (
        <figure className="receita-capa">
          {/* Covers are 1600×1000: the attributes reserve 16:10 before the image loads (CLS) */}
          {/* The program covers already end in a tile band (admin scripts/capas). */}
          <img src={cover} alt={title} width={1600} height={1000} className="block h-auto w-full" />
        </figure>
      )}

      {recipe.meta.length > 0 && (
        <dl className="receita-faixa">
          {recipe.meta.map((item) => {
            const Icon = metaIcon(item.label);
            return (
              <div key={item.label} className="flex min-w-0 items-start gap-3">
                <Icon className="mt-0.5 h-5 w-5 shrink-0 text-[#f6c23a]" aria-hidden />
                <div className="min-w-0">
                  <dt className="text-xs font-bold uppercase tracking-[0.16em] text-[#f6c23a]">{item.label}</dt>
                  <dd className="mt-0.5 text-base leading-snug text-[#fbefd6]">{item.value}</dd>
                </div>
              </div>
            );
          })}
        </dl>
      )}

      {intro.length > 0 && (
        <div className="mt-8">
          <Blocks blocks={intro} />
        </div>
      )}

      {recipe.sections.map((section, index) => (
        <Section key={index} section={section} index={index} />
      ))}
    </div>
  );
}
