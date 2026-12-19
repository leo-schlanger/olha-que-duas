import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { RecipeArticle, RECIPE_PALETTE } from "@/components/exclusivo/RecipeArticle";
import { sanitizeArticleHtml } from "./articleHtml";
import { introWithoutExcerpt, parseRecipe, secretHeading, type Recipe, type RecipeBlock } from "./recipeContent";
import fixtures from "./__fixtures__/receitas.json";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const css = readFileSync(resolve(__dirname, "../index.css"), "utf8");

// Every recipe body of the program, as it is in the base today and after receitas-v2.sql.
const BODIES: [string, string][] = [
  ...Object.entries(fixtures.atual).map(([slug, html]) => [`atual/${slug}`, html] as [string, string]),
  ...Object.entries(fixtures.v2).map(([slug, html]) => [`v2/${slug}`, html] as [string, string]),
];

const words = (html: string) => {
  const div = document.createElement("div");
  // Space between tags: block elements glue their words together in textContent.
  div.innerHTML = html.replace(/></g, "> <");
  return (div.textContent ?? "").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
};

const count = (list: string[]) =>
  list.reduce((acc, word) => acc.set(word, (acc.get(word) ?? 0) + 1), new Map<string, number>());

const blocksOf = (recipe: Recipe): RecipeBlock[] => [
  ...recipe.intro,
  ...recipe.sections.flatMap((s) =>
    s.kind === "ingredients" ? s.notes : s.kind === "steps" ? [...s.lead, ...s.blocks] : s.blocks,
  ),
];

describe("parseRecipe: every real body (family)", () => {
  it.each(BODIES)("%s reads as a recipe and loses no text", (_name, body) => {
    const clean = sanitizeArticleHtml(body);
    const recipe = parseRecipe(clean);
    expect(recipe).not.toBeNull();
    if (!recipe) return;

    const source = new DOMParser().parseFromString(clean, "text/html").body;
    const ingredients = recipe.sections.filter((s) => s.kind === "ingredients");
    const steps = recipe.sections.filter((s) => s.kind === "steps");
    expect(ingredients).toHaveLength(1);
    expect(steps).toHaveLength(1);

    // Same number of ingredients, steps and photos as the HTML has.
    const items = ingredients.flatMap((s) => (s.kind === "ingredients" ? s.groups.flatMap((g) => g.items) : []));
    expect(items).toHaveLength(source.querySelectorAll("ul > li").length);
    const stepList = steps.flatMap((s) => (s.kind === "steps" ? s.steps : []));
    expect(stepList).toHaveLength(source.querySelectorAll("ol > li").length);
    const figures = blocksOf(recipe).flatMap((b) => (b.kind === "figures" ? b.figures : []));
    expect(figures).toHaveLength(source.querySelectorAll("img").length);
    figures.forEach((figure) => {
      expect(figure.src).toMatch(/^https:\/\/.+\.jpg$/);
      expect(figure.alt.length).toBeGreaterThan(10);
      expect(figure.caption).toMatch(/^Passos? \d/);
    });

    // Time/servings strip comes out of the <strong>Label:</strong> line.
    expect(recipe.meta.length).toBeGreaterThan(0);
    recipe.meta.forEach((m) => {
      expect(m.label).toMatch(/^(Tempo|Doses|Rende)$/);
      expect(m.value).not.toMatch(/^[\s·]|[\s·]$/);
    });

    // Exactly one secret box.
    expect(blocksOf(recipe).filter((b) => b.kind === "secret")).toHaveLength(1);

    // Invariant: every word of the body is on the rendered page, as many times.
    const rendered = renderToStaticMarkup(createElement(RecipeArticle, { recipe, cover: null, title: "t" }));
    const have = count(words(rendered));
    count(words(clean)).forEach((n, word) => expect(have.get(word) ?? 0, word).toBeGreaterThanOrEqual(n));
  });

  it("v2 bodies have no reel link left and keep the rest byte for byte", () => {
    Object.entries(fixtures.v2).forEach(([slug, body]) => {
      expect(body, slug).not.toMatch(/instagram|reel|vídeo/i);
      const before = (fixtures.atual as Record<string, string>)[slug];
      if (before) expect(before.startsWith(body), slug).toBe(true);
    });
  });

  it("mexidos: groups, titled steps, the extra section and the servings", () => {
    const recipe = parseRecipe(sanitizeArticleHtml(fixtures.v2["mexidos-de-natal"]))!;
    const ing = recipe.sections.find((s) => s.kind === "ingredients");
    expect(ing?.kind === "ingredients" && ing.groups.map((g) => [g.title, g.items.length])).toEqual([
      ["Para a base de pão e mel", 9],
      ["Para os frutos e o acabamento", 4],
    ]);
    expect(ing?.kind === "ingredients" && ing.notes).toHaveLength(1);
    const steps = recipe.sections.find((s) => s.kind === "steps");
    expect(steps?.kind === "steps" && steps.steps.map((s) => s.title)).toEqual([
      "Preparar o pão e os frutos",
      "Fazer a calda aromática",
      "Juntar os frutos",
      "Envolver o pão",
      "Cozinhar e desfazer o pão",
      "Acertar a consistência",
      "Colocar na travessa",
      "Deixar assentar e servir",
    ]);
    expect(recipe.meta).toEqual([{ label: "Rende", value: "8 pequenas porções" }]);
    expect(recipe.sections.map((s) => s.kind)).toEqual(["ingredients", "steps", "other"]);
    expect(recipe.sections[2].title).toBe("Conservação");
  });

  it("castanhas: inline step titles; queijadas: titled and untitled steps mixed", () => {
    const castanhas = parseRecipe(sanitizeArticleHtml(fixtures.atual["castanhas-assadas"]))!;
    const c = castanhas.sections.find((s) => s.kind === "steps");
    expect(c?.kind === "steps" && c.steps[0]).toEqual({
      title: "Lava, escolhe e corta.",
      html: expect.stringMatching(/^Rejeita as castanhas/),
    });
    const queijadas = parseRecipe(sanitizeArticleHtml(fixtures.atual["queijadas-de-leite"]))!;
    const q = queijadas.sections.find((s) => s.kind === "steps");
    expect(q?.kind === "steps" && q.steps.map((s) => s.title !== null)).toEqual([
      true, true, false, false, true, false, false, false,
    ]);
  });
});

describe("secret box label", () => {
  const secretOf = (body: string) =>
    blocksOf(parseRecipe(sanitizeArticleHtml(body))!).find((b) => b.kind === "secret") as Extract<
      RecipeBlock,
      { kind: "secret" }
    >;

  it.each([
    ["folhados-de-pera-com-chocolate", "Truque", /^mantém a massa fria/],
    ["bifanas-de-cebolada-com-mostarda", "O segredo", /^usa bifanas bem fininhas/],
    ["castanhas-assadas", "O segredo é o vapor", /^embrulhadas no pano/],
    ["queijadas-de-leite", "O segredo", /^usa formas metálicas/],
  ])("%s → «%s», text without the label", (slug, label, rest) => {
    const box = secretOf((fixtures.atual as Record<string, string>)[slug]);
    expect(box.label).toBe(label);
    expect(box.html.replace(/<[^>]+>/g, "")).toMatch(rest);
  });

  it("mexidos starts with «O segredo está…»: no label on top of it", () => {
    const box = secretOf(fixtures.v2["mexidos-de-natal"]);
    expect(box.label).toBeNull();
    expect(box.html).toMatch(/O segredo está em deixar/);
  });

  it("<strong>Label:</strong> wins; a sentence without a short lead gets «O segredo»", () => {
    expect(secretOf("<h2>I</h2><ul><li>a</li></ul><h2>P</h2><ol><li>b</li></ol><blockquote><p><strong>Dica:</strong> x</p></blockquote>").label).toBe("Dica");
    expect(secretHeading(null, "Usa sempre manteiga fria, é o que faz a diferença.")).toBe("O segredo");
    // A long first clause is prose, not a label.
    expect(
      secretOf("<h2>I</h2><ul><li>a</li></ul><h2>P</h2><ol><li>b</li></ol><blockquote><p>Quando a massa está muito fria e o forno muito quente: cresce.</p></blockquote>").label,
    ).toBe("O segredo");
  });
});

describe("parseRecipe falls back to the article layout", () => {
  it.each([
    ["no lists", "<p>Uma crónica.</p><h2>Título</h2><p>Texto.</p>"],
    ["no headings", "<ul><li>a</li></ul><ol><li>b</li></ol>"],
    ["ingredients but no steps", "<h2>Ingredientes</h2><ul><li>a</li></ul>"],
    ["steps but no ingredients", "<h2>Preparação</h2><ol><li>a</li></ol>"],
    ["empty", ""],
  ])("%s → null", (_name, body) => {
    expect(parseRecipe(sanitizeArticleHtml(body))).toBeNull();
  });
});

// WCAG 2.x contrast of every text/background pair the layout uses (all set explicitly).
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
};
const ratio = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

describe("recipe palette contrast", () => {
  const P = RECIPE_PALETTE;
  it.each([
    ["accent on soft (ingredients title, groups)", P.accent, P.soft],
    ["accent on paper (secret label)", P.accent, P.paper],
    ["mustard on accent (step numbers)", P.mustard, P.accent],
    ["mustard on wood (strip labels)", P.mustard, P.wood],
    ["soft on wood (strip values)", P.soft, P.wood],
    ["mustard on the darkest wood stop", P.mustard, "#3f160a"],
    ["soft on the lightest wood stop", P.soft, "#6e2c16"],
    ["mustard on the lightest wood stop", P.mustard, "#6e2c16"],
    ["body on soft", P.body, P.soft],
    ["body on white", P.body, "#ffffff"],
    ["ink on paper", P.ink, P.paper],
    ["caption on white", "#4a372c", "#ffffff"],
  ])("%s ≥ 4.5:1", (_name, fg, bg) => {
    expect(ratio(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it("the CSS only uses text colours checked above", () => {
    const rules = css.match(/\.receita[^{]*\{[^}]*\}/g) ?? [];
    expect(rules.length).toBeGreaterThan(10);
    const colours = new Set(rules.flatMap((rule) => [...rule.matchAll(/(?:^|[\s;{])color:\s*(#[0-9a-f]{6})/gi)].map((m) => m[1].toLowerCase())));
    const checked = new Set([P.accent, P.ink, P.body, P.soft, P.mustard, "#4a372c"]);
    expect([...colours].filter((c) => !checked.has(c as never))).toEqual([]);
  });
});

describe("intro paragraph that repeats the excerpt", () => {
  const introOf = (slug: string) => parseRecipe(sanitizeArticleHtml((fixtures.v2 as Record<string, string>)[slug]))!.intro;

  it("is dropped only when it is the same text (folhados, mexidos)", () => {
    expect(introWithoutExcerpt(introOf("folhados-de-pera-com-chocolate"), "Crocantes por fora, com pera macia e chocolate derretido no interior.")).toHaveLength(0);
    const mexidos = introOf("mexidos-de-natal");
    const kept = introWithoutExcerpt(
      mexidos,
      "Um doce de colher com pão macio, mel, vinho do Porto e canela, enriquecido com nozes, pinhões e passas. Serve-se numa travessa, para partilhar em pequenas colheradas.",
    );
    expect(kept).toHaveLength(mexidos.length - 1);
  });

  it("stays when the excerpt says something else (castanhas) or there is none", () => {
    const castanhas = introOf("castanhas-assadas");
    expect(
      introWithoutExcerpt(castanhas, "A película fica agarrada? O segredo vem depois do forno: castanhas assadas no forno e o truque do pano para as descascar."),
    ).toEqual(castanhas);
    expect(introWithoutExcerpt(castanhas, "")).toEqual(castanhas);
  });
});
