/**
 * Readable HTML of a route for search engines (soft 404, 25/12/2026): the SPA shell has an
 * empty #root, so a failed or deferred render left Google with no content at all. Fixed
 * pages only carry title and description; lists carry the page's links. createRoot replaces it.
 */
const SITE = "https://www.olhaqueduas.com";

export interface BodyLink {
  href: string;
  label: string;
  text?: string;
}

export interface BodyInput {
  h1: string;
  paragraphs?: (string | null | undefined)[];
  sections?: { title: string; links: BodyLink[] }[];
}

const NAV: BodyLink[] = [
  { href: "/", label: "Início" },
  { href: "/programas", label: "Programas" },
  { href: "/noticias", label: "Notícias" },
  { href: "/galeria", label: "Galeria" },
  { href: "/servicos", label: "Serviços" },
  { href: "/kids", label: "Kids" },
  { href: "/faq", label: "Perguntas frequentes" },
];

const esc = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const link = ({ href, label }: BodyLink) => `<a href="${esc(SITE + href)}">${esc(label)}</a>`;

export function pageBody({ h1, paragraphs = [], sections = [] }: BodyInput): string {
  const text = paragraphs
    .flatMap((p) => String(p ?? "").split(/\n{2,}/))
    .filter((p) => p.trim())
    .map((p) => `<p>${esc(p.trim())}</p>`)
    .join("");
  const lists = sections
    .filter((s) => s.links.length)
    .map(
      (s) =>
        `<section><h2>${esc(s.title)}</h2><ul>${s.links
          .map((l) => `<li>${link(l)}${l.text ? `<p>${esc(l.text)}</p>` : ""}</li>`)
          .join("")}</ul></section>`,
    )
    .join("");
  return `<main><h1>${esc(h1)}</h1>${text}${lists}<nav aria-label="Secções">${NAV.map(link).join(" · ")}</nav></main>`;
}

/** Puts the body inside the empty #root of the built index.html. */
export function injectBody(shell: string, body: string): string {
  // Function replacement: database text may contain "$".
  return shell.replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
}
