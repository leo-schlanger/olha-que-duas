import { documentTitle, metaDescription } from './src/lib/seo';
import { articleVideo, videoObjectJsonLd, type ArticleVideo } from './src/lib/articleVideo';
import { MOVED_ALBUMS, ROUTE_META, routeMeta } from './src/lib/routeMeta';
import { EVENT_SELECT, eventKeepsProgram, featuredCount } from './src/lib/programRadio';
import { anchor, escapeHtml, injectBody, pageBody, paragraphsHtml, type BodyLink, type BodySection } from './src/lib/crawlerBody';
import { ROUTE_TEXT } from './src/lib/routeText';
import { answerBlocks, faqData, inlineParts } from './src/lib/faqContent';
import { pieceArticleJsonLd, pieceAuthor, pieceBreadcrumbJsonLd, type PieceLd } from './src/lib/pieceJsonLd';
export const config = {
  matcher: ['/', '/servicos', '/faq', '/newsletter', '/privacidade', '/termos', '/galeria', '/galeria/:path*', '/noticias', '/noticias/:path*', '/programas', '/programas/:path*', '/exclusivo', '/exclusivo/:path*',
    // Any case (/Exclusivo/Mente-Aberta): vercel.json rules are case-sensitive.
    '/:legacy([Ee][Xx][Cc][Ll][Uu][Ss][Ii][Vv][Oo])', '/:legacy([Ee][Xx][Cc][Ll][Uu][Ss][Ii][Vv][Oo])/:path*',
    // Loja and Viagens left on 2026-11-20: any case, with or without the final slash.
    '/:moved([Gg][Aa][Ll][Ee][Rr][Ii][Aa])/:path*',
    '/:gone([Ll][Oo][Jj][Aa])', '/:gone([Ll][Oo][Jj][Aa])/:path*',
    '/:gone([Vv][Ii][Aa][Gg][Ee][Nn][Ss])', '/:gone([Vv][Ii][Aa][Gg][Ee][Nn][Ss])/:path*',
    '/kids', '/kids/:path*', '/auditoria-gratuita', '/rockinrio',
    // Trailing slash and /index.html get one 301 here too (Search Console, 27/11/2026).
    '/index.html', '/404.html',
    // Any case: /Programas/Mente-Aberta -> one 301 to lower case (qa r1, 27/11/2026). Keep in step with CASE_FOLDED.
    '/:any([Ss][Ee][Rr][Vv][Ii][Cc][Oo][Ss])', '/:any([Ss][Ee][Rr][Vv][Ii][Cc][Oo][Ss])/:path*',
    '/:any([Nn][Oo][Tt][Ii][Cc][Ii][Aa][Ss])', '/:any([Nn][Oo][Tt][Ii][Cc][Ii][Aa][Ss])/:path*',
    '/:any([Pp][Rr][Oo][Gg][Rr][Aa][Mm][Aa][Ss])', '/:any([Pp][Rr][Oo][Gg][Rr][Aa][Mm][Aa][Ss])/:path*',
    '/:any([Kk][Ii][Dd][Ss])', '/:any([Kk][Ii][Dd][Ss])/:path*',
    '/:any([Nn][Ee][Ww][Ss][Ll][Ee][Tt][Tt][Ee][Rr])', '/:any([Nn][Ee][Ww][Ss][Ll][Ee][Tt][Tt][Ee][Rr])/:path*',
    '/:any([Pp][Rr][Ii][Vv][Aa][Cc][Ii][Dd][Aa][Dd][Ee])', '/:any([Pp][Rr][Ii][Vv][Aa][Cc][Ii][Dd][Aa][Dd][Ee])/:path*',
    '/:any([Tt][Ee][Rr][Mm][Oo][Ss])', '/:any([Tt][Ee][Rr][Mm][Oo][Ss])/:path*',
    '/:any([Aa][Uu][Dd][Ii][Tt][Oo][Rr][Ii][Aa]-[Gg][Rr][Aa][Tt][Uu][Ii][Tt][Aa])', '/:any([Aa][Uu][Dd][Ii][Tt][Oo][Rr][Ii][Aa]-[Gg][Rr][Aa][Tt][Uu][Ii][Tt][Aa])/:path*',
    '/:any([Ff][Aa][Qq])', '/:any([Ff][Aa][Qq])/:path*',
    '/:any([Rr][Oo][Cc][Kk][Ii][Nn][Rr][Ii][Oo])', '/:any([Rr][Oo][Cc][Kk][Ii][Nn][Rr][Ii][Oo])/:path*'],
};

const SUPABASE_URL = process.env.VITE_SUPABASE_URL || '';

// Pieces that lived at /exclusivo/:slug before programs existed; now in Notícias.
// All redirects live here (not in vercel.json): one hop, any case (qa 20/11).
const LEGACY_NEWS_SLUGS = new Set([
  'abel-dias-o-ze-nunca-bateu-na-betty',
  'ronaldo-nao-voltara-a-ser-cr7',
  'biografia-diogo-jota-livro-oficial-liverpool',
  'cristina-ferreira-joao-monteiro-realizam-sonho-fabio-marques-np4game',
  'susana-da-silva-tribunal-antonio-pedro-cerdeira-romance-comandante-melides',
  'papa-leao-xiv-nodulo-pulmao-vai-ser-operado',
  'pedro-mourinho-fora-do-now',
  'david-antunes-morte-netinho',
]);
const SITE = 'https://www.olhaqueduas.com';

function moved(location: string): Response {
  return new Response(null, { status: 301, headers: { Location: `${SITE}${location}`, 'Cache-Control': 's-maxage=86400' } });
}

/**
 * One hop to the final address. ?assunto= and ?tipo= are not a second page
 * (Search Console «alternate with canonical», 07/12/2026): they move to the hash.
 * Other queries (utm, …) stay, so analytics still sees them.
 */
export function requestDestination(path: string, search: string): string | null {
  let dest = legacyRedirect(path, '') ?? path;
  if (path === '/index.html') dest = '/';
  dest = caseFolded(dest.length > 1 ? dest.replace(/\/+$/, '') : dest);

  const raw = search.startsWith('?') ? search.slice(1) : search;
  const params = new URLSearchParams(raw);
  const assunto = params.get('assunto');
  const tipo = params.get('tipo');
  const assuntoOk = !!assunto && /^[a-z0-9-]{1,40}$/.test(assunto);
  const tipoOk = dest === '/programas' && (tipo === 'ler' || tipo === 'radio');
  params.delete('assunto');
  params.delete('tipo');
  const qs = params.toString();
  const hash = assuntoOk ? `#assunto=${assunto}` : tipoOk ? `#tipo=${tipo}` : '';
  const next = `${dest}${qs ? `?${qs}` : ''}${hash}`;
  const current = `${path}${search.startsWith('?') || search === '' ? search : `?${search}`}`;
  return next === current ? null : next;
}

/** 301 target for an old address (/loja, /viagens, /exclusivo/...), or null. */
export function legacyRedirect(path: string, search = ''): string | null {
  if (/\.[a-z0-9]+$/i.test(path)) return null; // files (covers under /exclusivo/) stay
  const lower = path.toLowerCase().replace(/\/+$/, '') || '/';
  if (/^\/(loja|viagens)(\/|$)/.test(lower)) return '/';
  const album = lower.match(/^\/galeria\/([^/]+)$/);
  if (album && MOVED_ALBUMS[album[1]]) return MOVED_ALBUMS[album[1]];
  const old = lower.match(/^\/(?:exclusivo|programas)\/olha-que-duas-e-eu(\/[^/]+)?$/);
  if (old) return `/programas/noticias-olha-que-duas${old[1] ?? ''}`;
  if (!/^\/exclusivo(\/|$)/.test(lower)) return null;
  const rest = lower.slice('/exclusivo'.length);
  const one = rest.match(/^\/([^/]+)$/);
  if (one && LEGACY_NEWS_SLUGS.has(one[1])) return `/programas/noticias-olha-que-duas/${one[1]}`;
  return `/programas${rest}${search}`;
}
/** SPA sections whose address is folded to lower case (the matcher has an any-case entry for each). */
export const CASE_FOLDED = ['servicos', 'noticias', 'programas', 'galeria', 'kids', 'newsletter', 'privacidade', 'termos', 'auditoria-gratuita', 'faq', 'rockinrio'];
export function caseFolded(path: string): string {
  // Percent-escapes keep their case (%C3%A7 and %c3%a7 are the same address).
  const lower = path.replace(/%[0-9a-f]{2}|[^%]+/gi, (m) => (m.startsWith('%') ? m.toUpperCase() : m.toLowerCase()));
  const first = path.toLowerCase().split('/')[1] ?? '';
  return CASE_FOLDED.includes(first) ? lower : path;
}
const SUPABASE_ANON_KEY = process.env.VITE_SUPABASE_ANON_KEY || '';

const CRAWLERS = ['facebookexternalhit', 'Facebot', 'Twitterbot', 'WhatsApp', 'LinkedInBot', 'Slackbot', 'TelegramBot', 'Discordbot'];

// Motores de busca na coluna Exclusivo. O site é uma SPA; sem este HTML o
// Google fica dias com o título da homepage. O texto é o mesmo que o leitor vê.
const SEARCH_CRAWLERS = ['googlebot', 'google-inspectiontool', 'bingbot', 'duckduckbot', 'applebot', 'yandexbot'];

// /** Remove o que nunca deve chegar a um crawler vindo da base de dados. */
// function stripScripts(html: string): string {
  // return html
    // .replace(/<script[\s\S]*?<\/script>/gi, '')
    // .replace(/<style[\s\S]*?<\/style>/gi, '')
    // .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
// }

const SLUG_REGEX = /^[a-z0-9][a-z0-9-]*[a-z0-9]$/;
const NEWS_SLUG_REGEX = /^[a-z0-9][a-z0-9-]*$/;

const DEFAULT_IMAGE = 'https://www.olhaqueduas.com/og-image.jpg';
const NEWS_ROBOTS = 'noindex, follow';
// As many as the pages show: BlogList.tsx (12 per page), Exclusivo.tsx (lead + 6).
const NEWS_PER_PAGE = 12;
const HUB_PIECES = 7;

const longDate = (iso: string) => new Date(iso).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', year: 'numeric' });

/**
 * Capa de um álbum em 1200x630 para os crawlers sociais. Espelha o preset
 * `og` do src/lib/cloudinary.ts — se um lado mudar, o outro tem de
 * acompanhar. Conta com a foto `01` estar em formato horizontal: é aí que a
 * regra vive, no ficheiro, não na transformação (ver CLAUDE.md).
 */
function albumCoverUrl(slug: string): string {
  return (
    'https://res.cloudinary.com/dfljesvj7/image/upload/' +
    'w_1200,h_630,c_fill,g_auto,q_auto,f_auto' +
    `/olhaqueduas/galeria/${slug}/01`
  );
}

interface Meta {
  title: string;
  /** Título curto para o Google; sem ele, documentTitle corta o título. */
  seoTitle?: string;
  description: string;
  image: string;
  url: string;
  /** Corpo já em HTML. O texto é o mesmo que o leitor vê. */
  body?: string;
  type?: 'website' | 'article';
  publishedTime?: string;
  imageAlt?: string;
  imageWidth?: number;
  imageHeight?: number;
  author?: string;
  section?: string;
  jsonLd?: unknown;
  /** Reel 9:16 da peça: og:video para as redes. */
  video?: ArticleVideo | null;
  /** Robots value; default index (aggregated news: 'noindex, follow'). */
  robots?: string;
  /** Base text because the database failed: search engines get it on the SPA shell, pieces included. */
  fallback?: true;
}

function stripScripts(value: string): string {
  return value
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '');
}

function shareImage(post: { cover_url?: unknown; og_image_url?: unknown }): string {
  const og = String(post.og_image_url || '').trim();
  const cover = String(post.cover_url || '').trim();
  const absolute = (value: string) =>
    value.startsWith('http')
      ? value
      : `https://www.olhaqueduas.com${value.startsWith('/') ? value : `/${value}`}`;
  if (og) return absolute(og);
  if (cover.includes('abel-dias-betty')) return 'https://www.olhaqueduas.com/exclusivo/abel-dias-betty-og.jpg';
  if (cover) return absolute(cover);
  return 'https://www.olhaqueduas.com/exclusivo/abel-dias-betty-og.jpg';
}

// Meta of each html() response, so search engines can get it on the SPA shell.
const SHELL_META = new WeakMap<Response, Meta>();
const INDEX_ROBOTS = 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

/**
 * Search engines (20/11/2026, SEO): the SPA's own index.html with this route's
 * title, description, canonical and OG/Twitter tags. Same page and content as
 * people get (the JS renders it); only the head is right in the raw HTML.
 */
export function withHead(shell: string, meta: Meta): string {
  const title = escapeHtml(documentTitle(meta.seoTitle || meta.title));
  const ogTitle = escapeHtml(meta.title);
  const description = escapeHtml(metaDescription(meta.description));
  const url = escapeHtml(meta.url);
  const image = escapeHtml(meta.image);
  const alt = escapeHtml(meta.imageAlt || meta.title);
  const tag = (attr: 'name' | 'property', key: string, value: string) => (doc: string) =>
    doc.replace(new RegExp(`<meta\\s+${attr}="${key.replace(/[.:]/g, '\\$&')}"[\\s\\S]*?\\/?>`), `<meta ${attr}="${key}" content="${value}" />`);
  const steps = [
    (d: string) => d.replace(/<title>[\s\S]*?<\/title>/, `<title>${title}</title>`),
    (d: string) => d.replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${url}" />`),
    tag('name', 'title', title),
    tag('name', 'robots', escapeHtml(meta.robots || INDEX_ROBOTS)),
    tag('name', 'googlebot', escapeHtml(meta.robots || INDEX_ROBOTS)),
    tag('name', 'description', description),
    tag('property', 'og:type', meta.type || 'website'),
    tag('property', 'og:url', url),
    tag('property', 'og:title', ogTitle),
    tag('property', 'og:description', description),
    tag('property', 'og:image', image),
    tag('property', 'og:image:secure_url', image),
    tag('property', 'og:image:alt', alt),
    tag('name', 'twitter:url', url),
    tag('name', 'twitter:title', ogTitle),
    tag('name', 'twitter:description', description),
    tag('name', 'twitter:image', image),
    tag('name', 'twitter:image:alt', alt),
  ];
  return steps.reduce((doc, step) => step(doc), shell);
}

function html(meta: Meta): Response {
  const title = escapeHtml(meta.title);
  const docTitle = escapeHtml(documentTitle(meta.seoTitle || meta.title));
  const description = escapeHtml(metaDescription(meta.description));
  const image = escapeHtml(meta.image);
  const url = escapeHtml(meta.url);
  const type = meta.type || 'website';

  const res = new Response(`<!DOCTYPE html><html lang="pt-PT"><head>
    <meta charset="utf-8">
    <title>${docTitle}</title>
    <meta name="description" content="${description}">
    <link rel="canonical" href="${url}">
    <meta name="robots" content="${escapeHtml(meta.robots || INDEX_ROBOTS)}">
    <meta property="og:title" content="${title}">
    <meta property="og:description" content="${description}">
    <meta property="og:image" content="${image}">
    <meta property="og:image:alt" content="${escapeHtml(meta.imageAlt || meta.title)}">
    <meta property="og:image:width" content="${meta.imageWidth ?? 1200}">
    <meta property="og:image:height" content="${meta.imageHeight ?? 630}">
    <meta property="og:url" content="${url}">
    <meta property="og:type" content="${type}">
    <meta property="og:site_name" content="Olha que Duas">
    <meta property="og:locale" content="pt_PT">
    ${meta.video && meta.video.kind === 'mp4' ? `<meta property="og:video" content="${escapeHtml(meta.video.src)}">
    <meta property="og:video:secure_url" content="${escapeHtml(meta.video.src)}">
    <meta property="og:video:type" content="video/mp4">
    <meta property="og:video:width" content="720">
    <meta property="og:video:height" content="1280">` : ''}
    ${meta.publishedTime ? `<meta property="article:published_time" content="${escapeHtml(meta.publishedTime)}">` : ''}
    ${meta.author ? `<meta property="article:author" content="${escapeHtml(meta.author)}">` : ''}
    ${meta.section ? `<meta property="article:section" content="${escapeHtml(meta.section)}">` : ''}
    ${meta.jsonLd ? `<script type="application/ld+json">${JSON.stringify(meta.jsonLd).replace(/</g, '\\u003c')}</script>` : ''}
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${title}">
    <meta name="twitter:description" content="${description}">
    <meta name="twitter:image" content="${image}">
    <meta name="twitter:image:alt" content="${escapeHtml(meta.imageAlt || meta.title)}">
  </head><body>${meta.body || ''}</body></html>`, {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 's-maxage=3600' },
  });
  SHELL_META.set(res, meta);
  return res;
}

// Exclusivo slug that does not exist: a real 404 for crawlers instead of the
// SPA's 200 (soft 404).
function notFound(_url: string, back = '/programas', label = 'Ver os Programas'): Response {
  return new Response(`<!DOCTYPE html><html lang="pt-PT"><head>
    <meta charset="utf-8">
    <title>Página não encontrada | Olha que Duas</title>
    <meta name="robots" content="noindex, nofollow">
  </head><body><h1>Página não encontrada</h1><p><a href="https://www.olhaqueduas.com${back}">${label}</a></p></body></html>`, {
    status: 404,
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 's-maxage=300' },
  });
}

// ===== Database. A failure is never read as «does not exist» and never makes the visitor or robot wait. =====
const DB_BUDGET_MS = 2500; // for ALL the queries of one request
const SHELL_BUDGET_MS = 2500;

// Loose row shape: every caller picks the columns it asked for.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;
type Db = (table: string, query: string) => Promise<Row[]>;

/** Rows, or throws: only a valid (possibly empty) list may decide a 404. */
async function fetchSupabase(table: string, query: string, signal: AbortSignal): Promise<Row[]> {
  const res = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${query}`, {
    headers: { apikey: SUPABASE_ANON_KEY, Authorization: `Bearer ${SUPABASE_ANON_KEY}` },
    signal,
  });
  if (!res.ok) throw new Error(`${table}: ${res.status}`);
  const rows = await res.json();
  if (!Array.isArray(rows)) throw new Error(`${table}: not a list`);
  return rows;
}

/** `late` rejects when the time is up, even if the fetch ignores the signal. */
function deadline(ms: number) {
  const controller = new AbortController();
  const late = new Promise<never>((_, reject) => {
    setTimeout(() => {
      controller.abort();
      reject(new Error('timeout'));
    }, ms);
  });
  late.catch(() => undefined); // nobody waiting any more: not an unhandled rejection
  return { signal: controller.signal, late };
}

/** Queries of one request, all under one deadline that starts with the first. */
function openDb(): Db {
  let limit: ReturnType<typeof deadline> | undefined;
  return (table, query) => {
    limit ??= deadline(DB_BUDGET_MS);
    return Promise.race([fetchSupabase(table, query, limit.signal), limit.late]);
  };
}

export default async function middleware(request: Request): Promise<Response | undefined> {
  const ua = (request.headers.get('user-agent') || '').toLowerCase();
  const { pathname: path, search } = new URL(request.url);
  const isSocial = CRAWLERS.some((c) => ua.includes(c.toLowerCase()));
  const isSearch = !isSocial && SEARCH_CRAWLERS.some((c) => ua.includes(c));
  const isPiece = /^\/programas\/[^/]+\/[^/]+$/.test(path); // keeps the article text (same as the SPA)
  let loading: ReturnType<typeof loadShell> | undefined;
  const shell = () => (loading ??= loadShell(request));
  const query = openDb();
  const db: Db = (table, params) => {
    if (isSearch && !isPiece) void shell(); // in parallel with the queries, so the two waits do not add up
    return query(table, params);
  };

  const res = await handle(request, db);
  const meta = res ? SHELL_META.get(res) : undefined;
  // Search engines, except on a piece (which gets the article text): the SPA
  // shell with the right head and the route's text. Social previews keep the small meta page.
  if (meta && isSearch && (!isPiece || meta.fallback)) {
    return onShell(shell(), (doc) => injectBody(withHead(doc, meta), meta.body || ''));
  }
  // The home keeps the head of index.html; only the text is added.
  if (!res && isSearch && path === '/' && !search) {
    const programs = await listOrNothing(programRows(db));
    const featured = programs.slice(0, featuredCount(programs.length)).map((p) => programLink(p, [p.author]));
    return onShell(shell(), (doc) => injectBody(doc, routeBody('/', [{ links: featured }])));
  }
  return res;
}

async function loadShell(request: Request): Promise<string | null> {
  const { signal, late } = deadline(SHELL_BUDGET_MS);
  const load = async () => {
    const res = await fetch(new URL('/', request.url).toString(), { signal });
    return res.ok ? await res.text() : null;
  };
  return Promise.race([load(), late]).catch(() => null);
}

/** The edited shell; without a shell, the plain SPA. */
async function onShell(shell: Promise<string | null>, edit: (shell: string) => string): Promise<Response | undefined> {
  const doc = await shell;
  if (!doc) return undefined;
  return new Response(edit(doc), {
    headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'private, no-store', Vary: 'User-Agent' },
  });
}

// ===== Text for search engines: only what the visitor sees, in the same order and number =====
// (src/lib/robotEqualsPage.test.tsx renders the pages and compares).
const liveFilter = () => `or=(published_at.is.null,published_at.lte.${new Date().toISOString()})`;

/** For lists only: a failed query leaves the list out, never the page. Never decide a 404 with it. */
const listOrNothing = (rows: Promise<Row[]>): Promise<Row[]> => rows.catch(() => []);

function routeBody(path: string, sections: BodySection[] = []): string {
  const text = ROUTE_TEXT[path];
  return pageBody({ h1: text.h1, paragraphs: text.intro, sections: [...sections, { links: text.links }], noMenu: text.noMenu });
}

const pieceLink = (programSlug: string, post: Row): BodyLink => ({
  href: `/programas/${programSlug}/${post.slug}`,
  label: String(post.title),
  text: [post.excerpt],
});

const programLink = (program: Row, text: BodyLink['text']): BodyLink => ({
  href: `/programas/${program.slug}`,
  label: String(program.title),
  text,
});

/** Programs on the site: a live piece OR an active radio event, in the page's order. */
async function programRows(db: Db): Promise<Row[]> {
  const [programs, pieces] = await Promise.all([
    db('exclusive_programs', 'is_published=eq.true&order=sort_order.asc,title.asc&select=slug,title,author,tagline,description,event_id'),
    db('vinagre_posts', `select=exclusive_programs!inner(slug)&is_published=eq.true&${liveFilter()}`),
  ]);
  const withPieces = new Set(pieces.map((p) => p.exclusive_programs?.slug));
  const ids = programs.map((p) => p.event_id).filter(Boolean);
  const events = ids.length ? await listOrNothing(db('events', `select=${EVENT_SELECT}&id=in.(${ids.join(',')})`)) : [];
  return programs.filter((p) => withPieces.has(p.slug) || eventKeepsProgram(events.find((e) => e.id === p.event_id) as never));
}

/** /faq: the questions and answers of the page, one section per category. */
const faqSections = (): BodySection[] =>
  faqData.map(({ title, items }) => ({
    title,
    html: items
      .map(({ question, answer }) => {
        const inline = (text: string) =>
          inlineParts(text)
            .map((part) => (part.href ? anchor({ href: part.href, label: part.text }) : escapeHtml(part.text)))
            .join('');
        const blocks = answerBlocks(answer)
          .map((b) => (typeof b === 'string' ? `<p>${inline(b)}</p>` : `<ul>${b.map((li) => `<li>${inline(li)}</li>`).join('')}</ul>`))
          .join('');
        return `<h3>${escapeHtml(question)}</h3>${blocks}`;
      })
      .join(''),
  }));

/**
 * The database failed on an address that needs it: 200 with the section's text, indexable
 * and with its own canonical. News keep the noindex they always have (Leo, 21/11/2026).
 */
function unavailable(path: string, section: '/programas' | '/galeria' | '/noticias', robots?: string): Response {
  const m = routeMeta(section);
  return html({ ...m, url: `${SITE}${path}`, image: m.image ?? DEFAULT_IMAGE, body: routeBody(section), robots, fallback: true });
}

async function handle(request: Request, db: Db): Promise<Response | undefined> {
  const ua = (request.headers.get('user-agent') || '').toLowerCase();
  const isSocialCrawler = CRAWLERS.some(c => ua.includes(c.toLowerCase()));
  const isSearchCrawler = SEARCH_CRAWLERS.some(c => ua.includes(c));

  const url = new URL(request.url);
  const path = url.pathname;

  // One hop: old addresses, trailing slash, case, and ?assunto=/?tipo= (not a second page).
  const target = requestDestination(path, url.search);
  if (target) return moved(target);
  // Home stays the static index.html. A query on / already 301'd above.
  if (path === '/') return;
  // Asked for directly, the 404 page is a 404 too.
  if (path === '/404.html') return notFound(`${SITE}${path}`, '/', 'Ir para o início');

  // // ========== HISTÓRIAS ==========
  // // Único sítio onde os motores de busca recebem HTML pré-renderizado: o
  // // site é uma SPA e o Googlebot só executa JS dias depois, o que atrasaria
  // // a indexação de conteúdo cujo valor todo está em ser encontrado. O texto
  // // servido é o mesmo que o leitor vê — dynamic rendering, não cloaking.
  // if (path === '/historias' || path.startsWith('/historias/')) {
    // if (!isSocialCrawler && !isSearchCrawler) return;
    // return handleStories(path, isSearchCrawler);
  // }

  if (!isSocialCrawler && !isSearchCrawler) return;
  const forSearch = isSearchCrawler && !isSocialCrawler;

  // ========== FIXED ROUTES (one source with the pages: src/lib/routeMeta.ts) ==========
  if (ROUTE_META[path] && path !== '/galeria' && path !== '/programas') {
    const m = routeMeta(path);
    let body: string | undefined;
    if (forSearch) {
      const sections: BodySection[] =
        path === '/faq' ? faqSections()
        : path === '/noticias' ? [{
            links: (await listOrNothing(db('blog_posts', `select=slug,title&is_published=eq.true&order=published_at.desc&limit=${NEWS_PER_PAGE}`)))
              .map((p) => ({ href: `/noticias/${p.slug}`, label: String(p.title) })),
          }]
        : [];
      body = routeBody(path, sections);
    }
    return html({ ...m, image: m.image ?? DEFAULT_IMAGE, body });
  }

  // ========== GALERIA ==========
  if (path === '/galeria') {
    const albums = await listOrNothing(db('gallery_albums', `is_published=eq.true&order=event_date.desc${forSearch ? '' : '&limit=1'}`));
    const m = routeMeta('/galeria');
    const links = albums.map((a) => ({
      href: `/galeria/${a.slug}`,
      label: String(a.title),
      text: [a.description, longDate(a.event_date), a.location],
    }));
    return html({
      ...m,
      image: albums[0] ? albumCoverUrl(albums[0].slug) : DEFAULT_IMAGE,
      body: forSearch ? routeBody('/galeria', [{ links }]) : undefined,
    });
  }

  const galleryMatch = path.match(/^\/galeria\/([^/]+)$/);
  if (galleryMatch) {
    const slug = galleryMatch[1];
    // No real slug fails these checks (all 9/10/56/15 387 slugs checked, 27/11/2026): a 404, not the SPA's 200.
    if (!SLUG_REGEX.test(slug) || slug.length > 100) return notFound(`https://www.olhaqueduas.com${path}`, '/galeria', 'Ver a Galeria');
    try {
      const [album] = await db('gallery_albums', `slug=eq.${encodeURIComponent(slug)}&is_published=eq.true`);
      if (!album) return notFound(`https://www.olhaqueduas.com${path}`, '/galeria', 'Ver a Galeria');

      const image = albumCoverUrl(slug);

      const date = longDate(album.event_date);

      // A descrição do álbum, quando existe, ganha sempre: é escrita para ser
      // lida. Sem ela, montamos uma a partir dos campos que há — e `location`
      // é opcional, por isso não pode entrar às cegas ou o crawler recebe a
      // palavra "null" no meio da frase.
      const parts = [album.title, album.location, date].filter(Boolean);

      let body: string | undefined;
      if (forSearch) {
        const videos = album.id ? await listOrNothing(db('gallery_videos', `album_id=eq.${album.id}&order=display_order.asc`)) : [];
        const cover = `<img src="${escapeHtml(image)}" alt="${escapeHtml(String(album.title))}" width="1200" height="630">`;
        body = pageBody({
          h1: String(album.title),
          paragraphs: [`${Number(album.photo_count) || 0} fotos`, album.location, album.description, date],
          sections: [
            { html: cover },
            { html: videos.filter((v) => v.youtube_url).map((v) => `<p>${anchor({ href: String(v.youtube_url), label: String(v.title || album.title) })}</p>`).join('') },
          ],
        });
      }

      return html({
        title: album.title,
        description: album.description || parts.join(' - '),
        body,
        image,
        url: `https://www.olhaqueduas.com/galeria/${slug}`,
      });
    } catch { return forSearch ? unavailable(path, '/galeria') : undefined; }
  }

  if (path === '/programas') {
    const [pieces, programs] = await Promise.all([
      listOrNothing(db(
        'vinagre_posts',
        `select=slug,title,excerpt,cover_url,og_image_url,exclusive_programs!inner(slug,is_published)&is_published=eq.true&exclusive_programs.is_published=eq.true&${liveFilter()}&order=published_at.desc&limit=${forSearch ? HUB_PIECES : 1}`,
      )),
      forSearch ? listOrNothing(programRows(db)) : [],
    ]);
    return html({
      ...routeMeta('/programas'),
      image: pieces[0] ? shareImage(pieces[0]) : 'https://www.olhaqueduas.com/exclusivo/curtas-biografias-og.jpg',
      imageWidth: 1200,
      imageHeight: 630,
      section: 'Programas',
      body: forSearch
        ? routeBody('/programas', [
            { links: pieces.map((p) => pieceLink(String(p.exclusive_programs?.slug), p)) },
            { title: 'Os programas', links: programs.map((p) => programLink(p, [p.author, p.tagline || p.description])) },
          ])
        : undefined,
    });
  }

  const postMatch = path.match(/^\/programas\/([^/]+)\/([^/]+)$/);
  if (postMatch) {
    const programSlug = postMatch[1];
    const postSlug = postMatch[2];
    if (!SLUG_REGEX.test(programSlug) || !SLUG_REGEX.test(postSlug) || programSlug.length > 140 || postSlug.length > 140) return notFound(`https://www.olhaqueduas.com${path}`);
    try {
      const [post] = await db(
        'vinagre_posts',
        `select=*,exclusive_programs!inner(slug,title,author)&slug=eq.${encodeURIComponent(postSlug)}&is_published=eq.true&exclusive_programs.slug=eq.${encodeURIComponent(programSlug)}&${liveFilter()}`,
      );
      if (!post) {
        // The piece may have moved to another program (Rute Cardoso → Notícias): 301 there.
        const [row] = await db(
          'vinagre_posts',
          `select=slug,exclusive_programs!inner(slug,is_published)&slug=eq.${encodeURIComponent(postSlug)}&is_published=eq.true&exclusive_programs.is_published=eq.true&${liveFilter()}`,
        );
        const embeddedOwner = row && row.exclusive_programs;
        const owner = Array.isArray(embeddedOwner) ? embeddedOwner[0] : embeddedOwner;
        if (owner && owner.slug && owner.slug !== programSlug) {
          return new Response(null, {
            status: 301,
            headers: {
              Location: `https://www.olhaqueduas.com/programas/${owner.slug}/${row.slug}`,
              'Cache-Control': 's-maxage=86400',
            },
          });
        }
        return notFound(`https://www.olhaqueduas.com${path}`);
      }
      const embedded = post.exclusive_programs;
      const program = Array.isArray(embedded) ? embedded[0] : embedded;
      const author = post.author
        ? String(post.author)
        : program && program.author ? String(program.author) : 'Olha que Duas';
      const section = program && program.title ? String(program.title) : 'Programas';
      const image = shareImage(post);
      const pageUrl = `https://www.olhaqueduas.com/programas/${programSlug}/${postSlug}`;
      const video = articleVideo(post);
      const description = String(post.seo_description || post.excerpt || post.title);
      const videoTag = !video
        ? ''
        : video.kind === 'youtube'
          ? `<iframe src="${escapeHtml(video.embedUrl)}" title="${escapeHtml(String(post.title))}" width="360" height="640" loading="lazy" allowfullscreen></iframe>`
          : `<video src="${escapeHtml(video.src)}"${video.poster ? ` poster="${escapeHtml(video.poster)}"` : ''} controls playsinline preload="none"></video>`;
      const programUrl = `https://www.olhaqueduas.com/programas/${programSlug}`;
      // Same JSON-LD as the SPA (src/lib/pieceJsonLd.ts).
      const ld: PieceLd = {
        title: String(post.title),
        seoTitle: post.seo_title ? String(post.seo_title) : undefined,
        description,
        image,
        publishedAt: post.published_at,
        updatedAt: post.updated_at,
        section,
        author: pieceAuthor(post.author && String(post.author), program && program.author && String(program.author)),
        pageUrl,
        programUrl,
      };
      const article = pieceArticleJsonLd(ld);
      const crumbs = `<nav aria-label="Caminho"><ol><li><a href="https://www.olhaqueduas.com/">Início</a></li><li><a href="https://www.olhaqueduas.com/programas">Programas</a></li><li><a href="${escapeHtml(programUrl)}">${escapeHtml(section)}</a></li></ol></nav>`;
      return html({
        title: String(post.title),
        seoTitle: post.seo_title ? String(post.seo_title) : undefined,
        description,
        image,
        imageAlt: String(post.title),
        imageWidth: 1200,
        imageHeight: 630,
        url: pageUrl,
        type: 'article',
        publishedTime: post.published_at || undefined,
        author,
        section,
        video,
        body: `${crumbs}<article><h1>${escapeHtml(String(post.title))}</h1>${videoTag}${stripScripts(String(post.content || ''))}</article>`,
        jsonLd: [
          article,
          ...(video ? [videoObjectJsonLd(video, { name: String(post.title), description, pageUrl, uploadDate: post.published_at, fallbackThumbnail: image })] : []),
          pieceBreadcrumbJsonLd(ld),
        ],
      });
    } catch { return forSearch ? unavailable(path, '/programas') : undefined; }
  }

  const programMatch = path.match(/^\/programas\/([^/]+)$/);
  if (programMatch) {
    const slug = programMatch[1];
    if (!SLUG_REGEX.test(slug) || slug.length > 140) return notFound(`https://www.olhaqueduas.com${path}`);
    try {
      // Both at once; `leads` is null when its query failed (unknown, not «no pieces»).
      const [[program], leads] = await Promise.all([
        db(
          'exclusive_programs',
          `select=title,author,tagline,description,long_description,cover_url,event_id&slug=eq.${encodeURIComponent(slug)}&is_published=eq.true`,
        ),
        db(
          'vinagre_posts',
          `select=slug,title,excerpt,cover_url,og_image_url,exclusive_programs!inner(slug)&is_published=eq.true&exclusive_programs.slug=eq.${encodeURIComponent(slug)}&${liveFilter()}&order=published_at.desc&limit=100`,
        ).catch(() => null),
      ]);
      if (program) {
        const radioOnly = leads?.length === 0;
        // Listed with a live piece OR an active radio event (src/lib/programRadio.ts); else 404.
        // A failed events query proves nothing: the page stays.
        if (radioOnly) {
          const events = program.event_id
            ? await db('events', `select=${EVENT_SELECT}&id=eq.${encodeURIComponent(String(program.event_id))}`).catch(() => null)
            : [];
          if (events && !eventKeepsProgram(events[0] as never)) return notFound(`https://www.olhaqueduas.com${path}`);
        }
        const [lead, ...rest] = leads ?? [];
        // The program's own description; the latest post only lends its 1200×630 image.
        const image = lead
          ? shareImage(lead)
          : program.cover_url
            ? shareImage({ cover_url: program.cover_url })
            : 'https://www.olhaqueduas.com/exclusivo/curtas-biografias-og.jpg';
        const links = (posts: Row[]) => posts.filter((p) => p.slug).map((p) => pieceLink(slug, p));
        return html({
          title: String(program.title).includes(String(program.author))
            ? String(program.title)
            : `${program.title} — ${program.author}`,
          description: String(program.description || program.tagline || program.title),
          image,
          imageAlt: String(program.title),
          imageWidth: 1200,
          imageHeight: 630,
          url: `https://www.olhaqueduas.com/programas/${slug}`,
          author: String(program.author),
          section: 'Programas',
          body: forSearch
            ? pageBody({
                h1: String(program.title),
                paragraphs: [program.author, program.tagline, program.description === program.tagline ? null : program.description],
                sections: [
                  { links: links(lead ? [lead] : []) },
                  { title: `Mais de ${program.title}`, links: links(rest) },
                  // The page shows the long text only when there are no pieces (ExclusivoPrograma.tsx).
                  ...(radioOnly && program.long_description
                    ? [{ title: 'Sobre o programa', html: paragraphsHtml([program.long_description]) }]
                    : []),
                ],
              })
            : undefined,
        });
      }

      const [oldPost] = await db(
        'vinagre_posts',
        `select=slug,exclusive_programs!inner(slug)&slug=eq.${encodeURIComponent(slug)}&is_published=eq.true&${liveFilter()}`,
      );
      const embedded = oldPost && oldPost.exclusive_programs;
      const owner = Array.isArray(embedded) ? embedded[0] : embedded;
      if (oldPost && owner && owner.slug) {
        return new Response(null, {
          status: 301,
          headers: {
            Location: `https://www.olhaqueduas.com/programas/${owner.slug}/${oldPost.slug}`,
            'Cache-Control': 's-maxage=86400',
          },
        });
      }
      return notFound(`https://www.olhaqueduas.com${path}`);
    } catch { return forSearch ? unavailable(path, '/programas') : undefined; }
  }

  const newsMatch = path.match(/^\/noticias\/([^/]+)$/);
  if (newsMatch) {
    const slug = newsMatch[1];
    // News slugs: 96 end in '-' (cut by the cron) and 3 are 106-107 chars long (21/11/2026).
    if (!NEWS_SLUG_REGEX.test(slug) || slug.length > 140) return notFound(`https://www.olhaqueduas.com${path}`, '/noticias', 'Ver as Notícias');
    try {
      const [post] = await db('blog_posts', `slug=eq.${encodeURIComponent(slug)}&is_published=eq.true`);
      if (!post) return notFound(`https://www.olhaqueduas.com${path}`, '/noticias', 'Ver as Notícias');

      const description = post.meta_description || post.summary || `${post.title} - Olha que Duas`;
      const image = post.image_url || DEFAULT_IMAGE;

      return html({
        title: post.title,
        description,
        image,
        url: `https://www.olhaqueduas.com/noticias/${slug}`,
        // Aggregated third-party news: out of the index, links still followed (Leo, 21/11/2026).
        robots: NEWS_ROBOTS,
      });
    } catch { return forSearch ? unavailable(path, '/noticias', NEWS_ROBOTS) : undefined; }
  }

  return;
}

// ===== HISTÓRIAS EM STANDBY TEMPORÁRIO — descomentar para reactivar =====
// // ============================================================
// // Histórias em episódios
// // ============================================================

// const STORIES_LIST_META = {
  // title: 'Histórias',
  // description: 'Histórias em episódios para ler de uma sentada. Ficção original do Olha que Duas, publicada por capítulos — comece pelo primeiro e siga até ao fim.',
  // image: DEFAULT_IMAGE,
  // url: 'https://www.olhaqueduas.com/historias',
// };

// const liveFilter = () => `or=(published_at.is.null,published_at.lte.${new Date().toISOString()})`;

// async function handleStories(path: string, withBody: boolean): Promise<Response | undefined> {
  // if (path === '/historias') {
    // if (!withBody) return html(STORIES_LIST_META);

    // try {
      // const stories = await fetchSupabase('stories', `is_published=eq.true&${liveFilter()}&order=published_at.desc`);
      // const items = (stories || []).map((s: Record<string, string>) =>
        // `<li><h2><a href="https://www.olhaqueduas.com/historias/${escapeHtml(s.slug)}">${escapeHtml(s.title)}</a></h2><p>${escapeHtml(s.tagline || '')}</p></li>`
      // ).join('');
      // return html({ ...STORIES_LIST_META, body: `<h1>Histórias</h1><ul>${items}</ul>` });
    // } catch {
      // return html(STORIES_LIST_META);
    // }
  // }

  // const episodeMatch = path.match(/^\/historias\/([^/]+)\/(\d{1,4})$/);
  // const storyMatch = path.match(/^\/historias\/([^/]+)$/);

  // const slug = episodeMatch?.[1] || storyMatch?.[1];
  // if (!slug || !SLUG_REGEX.test(slug) || slug.length > 100) return;

  // try {
    // const [story] = await fetchSupabase(
      // 'stories',
      // `slug=eq.${encodeURIComponent(slug)}&is_published=eq.true&${liveFilter()}`
    // );
    // if (!story) return;

    // const storyUrl = `https://www.olhaqueduas.com/historias/${slug}`;

    // // ----- Página da história -----
    // if (storyMatch) {
      // const meta = {
        // title: story.title,
        // description: story.tagline || (story.synopsis || '').slice(0, 200) || `${story.title} — uma história em episódios.`,
        // image: story.cover_url || DEFAULT_IMAGE,
        // url: storyUrl,
      // };
      // if (!withBody) return html(meta);

      // const episodes = await fetchSupabase(
        // 'story_episodes',
        // `story_id=eq.${story.id}&is_published=eq.true&${liveFilter()}&order=number.asc&select=number,title,excerpt`
      // );
      // const items = (episodes || []).map((e: Record<string, string>) =>
        // `<li><a href="${storyUrl}/${e.number}">Episódio ${e.number}: ${escapeHtml(e.title)}</a> — ${escapeHtml(e.excerpt || '')}</li>`
      // ).join('');

      // return html({
        // ...meta,
        // body: `<article><h1>${escapeHtml(story.title)}</h1><p>${escapeHtml(story.tagline || '')}</p><div>${escapeHtml(story.synopsis || '')}</div><h2>Episódios</h2><ol>${items}</ol></article>`,
      // });
    // }

    // // ----- Página do episódio -----
    // const number = Number(episodeMatch![2]);
    // const [episode] = await fetchSupabase(
      // 'story_episodes',
      // `story_id=eq.${story.id}&number=eq.${number}&is_published=eq.true&${liveFilter()}`
    // );
    // if (!episode) return;

    // const meta = {
      // title: `${story.title} — Episódio ${episode.number}`,
      // description: episode.excerpt || episode.cliffhanger || `Episódio ${number} de ${story.title}.`,
      // image: episode.cover_url || story.cover_url || DEFAULT_IMAGE,
      // url: `${storyUrl}/${number}`,
      // type: 'article' as const,
      // publishedTime: episode.published_at || undefined,
    // };
    // if (!withBody) return html(meta);

    // return html({
      // ...meta,
      // body: `<article>
        // <h1>${escapeHtml(episode.title)}</h1>
        // <p>${escapeHtml(story.title)} — Episódio ${episode.number}</p>
        // ${stripScripts(episode.content || '')}
        // ${episode.cliffhanger ? `<p>${escapeHtml(episode.cliffhanger)}</p>` : ''}
        // <p><a href="${storyUrl}">Todos os episódios de ${escapeHtml(story.title)}</a></p>
      // </article>`,
    // });
  // } catch {
    // return;
  // }
// }
