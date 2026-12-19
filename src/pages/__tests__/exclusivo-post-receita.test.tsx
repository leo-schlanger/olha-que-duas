import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import fixtures from "@/lib/__fixtures__/receitas.json";
import { sanitizeArticleHtml } from "@/lib/articleHtml";

// Recipe layout only for the recipe program; every other program keeps the article body.
const state = vi.hoisted(() => ({ post: null as Record<string, unknown> | null }));
vi.mock("@/hooks/useVinagrePosts", () => ({
  useVinagrePost: () => ({ data: state.post, isLoading: false, isError: false }),
  useProgramPosts: () => ({ data: [] }),
  useLatestExclusivePosts: () => ({ data: [] }),
}));
vi.mock("@/hooks/useMetaTags", () => ({ useMetaTags: () => undefined }));
vi.mock("@/components/Header", () => ({ default: () => null }));
vi.mock("@/components/Footer", () => ({ default: () => null }));
vi.mock("@/components/BackToTop", () => ({ default: () => null }));
vi.mock("@/components/exclusivo/ProgramTabs", () => ({ ProgramTabs: () => null }));
window.scrollTo = () => undefined;

import ExclusivoPost from "../ExclusivoPost";

const PROGRAMS = [
  "receitas-olha-que-duas",
  "noticias-olha-que-duas",
  "curtas-biografias",
  "pimenta-na-lingua",
  "mente-aberta",
  "lendas-de-portugal",
  "ceu-de-cada-mes",
  "cantinho-da-pequenada",
];

function show(programSlug: string, content: string) {
  state.post = {
    id: "1",
    slug: "peca",
    title: "Peça",
    excerpt: "",
    content,
    cover_url: "https://example.com/capa.jpg",
    og_image_url: "",
    published_at: "2026-12-19T15:00:00Z",
    updated_at: "2026-12-19T15:00:00Z",
    program_id: "p",
    author: "Alexandra Serra",
    program: { slug: programSlug, title: "Programa", author: "Alexandra Serra", portrait_url: "", portrait_focus: "center" },
  };
  return render(
    <MemoryRouter initialEntries={[`/programas/${programSlug}/peca`]}>
      <Routes>
        <Route path="/programas/:programSlug/:postSlug" element={<ExclusivoPost />} />
      </Routes>
    </MemoryRouter>,
  );
}

afterEach(() => cleanup());

const bodies = [...Object.entries(fixtures.atual), ...Object.entries(fixtures.v2)];

describe("ExclusivoPost: recipe layout per program", () => {
  it.each(PROGRAMS.flatMap((program) => bodies.map(([slug, body]) => [program, slug, body] as const)))(
    "%s + %s",
    (program, _slug, body) => {
      const { container } = show(program, body);
      const article = container.querySelector(".vinagre-article");
      const recipe = container.querySelector(".receita");
      if (program === "receitas-olha-que-duas") {
        expect(recipe).not.toBeNull();
        expect(article).toBeNull();
        expect(container.querySelectorAll(".receita-numero").length).toBeGreaterThan(3);
        expect(container.querySelector(".receita-ingredientes")).not.toBeNull();
        expect(container.querySelector(".receita-segredo")).not.toBeNull();
        expect(container.textContent).not.toMatch(/\d+ min$/m);
      } else {
        expect(recipe).toBeNull();
        expect(article?.innerHTML).toBe(sanitizeArticleHtml(body));
      }
    },
  );

  it("a recipe-program piece without ingredients/steps keeps the article layout", () => {
    const body = "<p>Uma nota sobre o programa.</p><h2>Porquê</h2><p>Texto.</p>";
    const { container } = show("receitas-olha-que-duas", body);
    expect(container.querySelector(".receita")).toBeNull();
    expect(container.querySelector(".vinagre-article")?.innerHTML).toBe(sanitizeArticleHtml(body));
  });
});
