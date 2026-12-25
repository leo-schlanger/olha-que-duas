import { siteConfig } from "../config/site";

/**
 * Readable HTML of a route for search engines (soft 404, 25/12/2026): the SPA shell has an
 * empty #root, so a failed or deferred render left Google with no content at all. Only what
 * the visitor sees goes in, one element per visible text. createRoot replaces it.
 */
const SITE = "https://www.olhaqueduas.com";

export interface BodyLink {
  href: string;
  label: string;
  text?: (string | null | undefined)[];
}

export interface BodySection {
  /** Heading shown on the page; without one the list stands alone. */
  title?: string;
  /** Already escaped HTML, before the links. */
  html?: string;
  links?: BodyLink[];
}

export interface BodyInput {
  h1: string;
  paragraphs?: (string | null | undefined)[];
  sections?: BodySection[];
  noMenu?: boolean;
}

// The header menu, minus its home anchors.
const MENU: BodyLink[] = [
  { href: "/", label: "Início" },
  ...siteConfig.navLinks.filter((l) => "isRoute" in l).map(({ href, label }) => ({ href, label })),
  { href: "/faq", label: "Ajuda (FAQ)" }, // footer
];

export const escapeHtml = (value: string) =>
  value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const absolute = (href: string) => (href.startsWith("/") ? SITE + href : href);

export const anchor = ({ href, label }: BodyLink) => `<a href="${escapeHtml(absolute(href))}">${escapeHtml(label)}</a>`;

export const paragraphsHtml = (texts: (string | null | undefined)[]) =>
  texts
    .flatMap((p) => String(p ?? "").split(/\n{2,}/))
    .filter((p) => p.trim())
    .map((p) => `<p>${escapeHtml(p.trim())}</p>`)
    .join("");

const list = (links: BodyLink[]) =>
  links.length ? `<ul>${links.map((l) => `<li>${anchor(l)}${paragraphsHtml(l.text ?? [])}</li>`).join("")}</ul>` : "";

export function pageBody({ h1, paragraphs = [], sections = [], noMenu }: BodyInput): string {
  const lists = sections
    .filter((s) => s.html || s.links?.length)
    .map((s) => `<section>${s.title ? `<h2>${escapeHtml(s.title)}</h2>` : ""}${s.html ?? ""}${list(s.links ?? [])}</section>`)
    .join("");
  return `<main><h1>${escapeHtml(h1)}</h1>${paragraphsHtml(paragraphs)}${lists}${noMenu ? "" : `<nav>${list(MENU)}</nav>`}</main>`;
}

/** Puts the body inside the empty #root of the built index.html. */
export function injectBody(shell: string, body: string): string {
  // Function replacement: database text may contain "$".
  return shell.replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
}
