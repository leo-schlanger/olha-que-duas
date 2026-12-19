/**
 * Reads the body of a recipe piece (already passed through sanitizeArticleHtml) as a recipe.
 * The body stays plain semantic HTML, so the admin editor and the crawler page keep working:
 *   <p><strong>Tempo:</strong> … · <strong>Doses:</strong> …</p>   → time/servings strip
 *   <h2>…</h2> + <h3>group</h3>? + <ul>                             → ingredients card
 *   <h2>…</h2> + <ol>                                               → numbered steps
 *   <li><strong>Title.</strong> text</li> or <li><p><strong>Title</strong></p><p>text</p></li>
 *   <img> + <p><em>caption</em></p>                                 → photo with caption
 *   <blockquote><p><strong>O segredo:</strong> …</p></blockquote>  → highlighted secret box
 * Returns null when the body has no ingredients list or no steps; the page then falls back
 * to the generic article layout.
 */

export interface RecipeMeta {
  label: string;
  value: string;
}

export interface RecipeFigure {
  src: string;
  alt: string;
  caption: string | null;
}

export type RecipeBlock =
  | { kind: "html"; html: string }
  | { kind: "figures"; figures: RecipeFigure[] }
  | { kind: "secret"; label: string | null; html: string };

export interface RecipeStep {
  title: string | null;
  html: string;
}

export interface RecipeIngredientGroup {
  title: string | null;
  items: string[];
}

export type RecipeSection =
  | { kind: "ingredients"; title: string; groups: RecipeIngredientGroup[]; notes: RecipeBlock[] }
  | { kind: "steps"; title: string; lead: RecipeBlock[]; steps: RecipeStep[]; blocks: RecipeBlock[] }
  | { kind: "other"; title: string; blocks: RecipeBlock[] };

export interface Recipe {
  intro: RecipeBlock[];
  meta: RecipeMeta[];
  sections: RecipeSection[];
}

const text = (node: Node | null | undefined) => (node?.textContent ?? "").replace(/\s+/g, " ").trim();

const elementsOf = (root: ParentNode): Element[] =>
  Array.from(root.childNodes).filter((node): node is Element => {
    if (node.nodeType === Node.ELEMENT_NODE) return true;
    // Stray text between blocks is kept by wrapping it later; whitespace is dropped.
    return false;
  });

function wrapStrayText(root: HTMLElement) {
  Array.from(root.childNodes).forEach((node) => {
    if (node.nodeType === Node.TEXT_NODE && text(node)) {
      const p = root.ownerDocument.createElement("p");
      p.textContent = node.textContent;
      root.replaceChild(p, node);
    }
  });
}

/** `<p><strong>Tempo:</strong> 30 min · <strong>Doses:</strong> 4</p>` → [{Tempo, 30 min}, …] */
function readMeta(p: Element): RecipeMeta[] | null {
  const strongs = Array.from(p.children).filter((el) => el.tagName === "STRONG");
  if (strongs.length === 0 || !strongs.every((el) => /:\s*$/.test(el.textContent ?? ""))) return null;
  if (p.firstElementChild !== strongs[0] || text(p).indexOf(text(strongs[0])) !== 0) return null;
  const items: RecipeMeta[] = [];
  let current: RecipeMeta | null = null;
  p.childNodes.forEach((node) => {
    if (node instanceof Element && node.tagName === "STRONG") {
      current = { label: text(node).replace(/:\s*$/, ""), value: "" };
      items.push(current);
    } else if (current) {
      current.value += node.textContent ?? "";
    }
  });
  const clean = items
    .map((item) => ({ label: item.label, value: item.value.replace(/\s+/g, " ").replace(/^[\s·|]+|[\s·|]+$/g, "") }))
    .filter((item) => item.label && item.value);
  return clean.length > 0 ? clean : null;
}

function imageOf(el: Element): HTMLImageElement | null {
  if (el.tagName === "IMG") return el as HTMLImageElement;
  if (el.tagName === "P") {
    const children = elementsOf(el);
    const onlyImage = children.length === 1 && children[0].tagName === "IMG";
    if (onlyImage && !text(el)) return children[0] as HTMLImageElement;
  }
  return null;
}

function captionOf(el: Element | undefined): string | null {
  if (!el || el.tagName !== "P") return null;
  const children = elementsOf(el);
  if (children.length !== 1 || children[0].tagName !== "EM") return null;
  if (text(el) !== text(children[0])) return null;
  return text(el) || null;
}

/** Visible title of the secret box when the text has no «Label:» prefix of its own. */
export function secretHeading(label: string | null, plain: string): string | null {
  if (label) return label;
  return /^o segredo\b/i.test(plain.trim()) ? null : "O segredo";
}

function secretOf(el: Element): RecipeBlock {
  const clone = el.cloneNode(true) as Element;
  const first = clone.firstElementChild;
  const host = first && first.tagName === "P" ? first : clone;
  const lead = host.firstChild;
  let label: string | null = null;
  if (lead instanceof Element && lead.tagName === "STRONG" && /:\s*$/.test(lead.textContent ?? "")) {
    // <p><strong>O segredo:</strong> …</p>
    label = text(lead).replace(/:\s*$/, "") || null;
    lead.remove();
  } else if (lead && lead.nodeType === Node.TEXT_NODE) {
    // «Truque: …», «O segredo é o vapor: …» — a short lead before the first colon is the label.
    const match = /^\s*([^:.!?]{2,40}):\s+/.exec(lead.textContent ?? "");
    if (match) {
      label = match[1].trim();
      lead.textContent = (lead.textContent ?? "").slice(match[0].length);
    }
  }
  const after = host.firstChild;
  if (after && after.nodeType === Node.TEXT_NODE) after.textContent = (after.textContent ?? "").replace(/^\s+/, "");
  const body = clone.innerHTML.trim();
  return { kind: "secret", label: secretHeading(label, text(clone)), html: body };
}

/** Turns a run of top-level nodes into blocks: photos (with captions), secret box, plain HTML. */
function readBlocks(nodes: Element[]): RecipeBlock[] {
  const blocks: RecipeBlock[] = [];
  for (let i = 0; i < nodes.length; i += 1) {
    const el = nodes[i];
    const img = imageOf(el);
    if (img) {
      const caption = captionOf(nodes[i + 1]);
      if (caption !== null) i += 1;
      const figure = { src: img.getAttribute("src") ?? "", alt: img.getAttribute("alt") ?? "", caption };
      const last = blocks[blocks.length - 1];
      if (last && last.kind === "figures") last.figures.push(figure);
      else blocks.push({ kind: "figures", figures: [figure] });
      continue;
    }
    if (el.tagName === "BLOCKQUOTE") {
      blocks.push(secretOf(el));
      continue;
    }
    if (el.tagName === "P" && !text(el)) continue;
    blocks.push({ kind: "html", html: el.outerHTML });
  }
  return blocks;
}

function readStep(li: Element): RecipeStep {
  const clone = li.cloneNode(true) as Element;
  const first = clone.firstElementChild;
  const leadingText = clone.firstChild && clone.firstChild.nodeType === Node.TEXT_NODE ? text(clone.firstChild) : "";
  // <li><p><strong>Title</strong></p><p>text</p></li>
  if (first && first.tagName === "P" && !leadingText) {
    const kids = elementsOf(first);
    if (kids.length === 1 && kids[0].tagName === "STRONG" && text(first) === text(kids[0]) && first.nextElementSibling) {
      first.remove();
      return { title: text(kids[0]), html: clone.innerHTML.trim() };
    }
  }
  // <li><strong>Title.</strong> text</li>
  if (first && first.tagName === "STRONG" && !leadingText && first === clone.firstChild) {
    const title = text(first);
    first.remove();
    if (clone.firstChild && clone.firstChild.nodeType === Node.TEXT_NODE) {
      clone.firstChild.textContent = (clone.firstChild.textContent ?? "").replace(/^\s+/, "");
    }
    if (text(clone)) return { title, html: clone.innerHTML.trim() };
    return { title: null, html: li.innerHTML.trim() };
  }
  return { title: null, html: clone.innerHTML.trim() };
}

function readSection(title: string, nodes: Element[]): RecipeSection {
  const olIndex = nodes.findIndex((el) => el.tagName === "OL");
  if (olIndex >= 0) {
    return {
      kind: "steps",
      title,
      lead: readBlocks(nodes.slice(0, olIndex)),
      steps: elementsOf(nodes[olIndex]).filter((el) => el.tagName === "LI").map(readStep),
      blocks: readBlocks(nodes.slice(olIndex + 1)),
    };
  }
  if (nodes.some((el) => el.tagName === "UL")) {
    const groups: RecipeIngredientGroup[] = [];
    const notes: Element[] = [];
    let pendingTitle: string | null = null;
    nodes.forEach((el) => {
      if (el.tagName === "H3") {
        pendingTitle = text(el);
      } else if (el.tagName === "UL") {
        const items = elementsOf(el)
          .filter((li) => li.tagName === "LI")
          .map((li) => li.innerHTML.trim());
        groups.push({ title: pendingTitle, items });
        pendingTitle = null;
      } else {
        notes.push(el);
      }
    });
    return { kind: "ingredients", title, groups, notes: readBlocks(notes) };
  }
  return { kind: "other", title, blocks: readBlocks(nodes) };
}

/** Parses sanitized article HTML. Pure apart from DOMParser (browser and jsdom). */
export function parseRecipe(html: string): Recipe | null {
  const doc = new DOMParser().parseFromString(`<div id="r">${html}</div>`, "text/html");
  const root = doc.getElementById("r");
  if (!root) return null;
  wrapStrayText(root);
  const nodes = elementsOf(root);

  const firstH2 = nodes.findIndex((el) => el.tagName === "H2");
  if (firstH2 < 0) return null;

  let meta: RecipeMeta[] = [];
  const introNodes: Element[] = [];
  nodes.slice(0, firstH2).forEach((el) => {
    const found = meta.length === 0 && el.tagName === "P" ? readMeta(el) : null;
    if (found) meta = found;
    else introNodes.push(el);
  });

  const sections: RecipeSection[] = [];
  let title = "";
  let bucket: Element[] = [];
  const flush = () => sections.push(readSection(title, bucket));
  nodes.slice(firstH2).forEach((el) => {
    if (el.tagName === "H2") {
      if (bucket.length || title) flush();
      title = text(el);
      bucket = [];
    } else {
      bucket.push(el);
    }
  });
  flush();

  const ingredients = sections.filter((s) => s.kind === "ingredients");
  const steps = sections.filter((s) => s.kind === "steps");
  if (ingredients.length !== 1 || steps.length !== 1) return null;
  if (ingredients[0].kind === "ingredients" && ingredients[0].groups.every((g) => g.items.length === 0)) return null;
  if (steps[0].kind === "steps" && steps[0].steps.length === 0) return null;

  return { intro: readBlocks(introNodes), meta, sections };
}

/** Drops the first intro paragraph when it repeats the excerpt already shown under the title. */
export function introWithoutExcerpt(blocks: RecipeBlock[], excerpt?: string | null): RecipeBlock[] {
  const first = blocks[0];
  if (!excerpt || !first || first.kind !== "html") return blocks;
  const plain = first.html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
  return plain === excerpt.replace(/\s+/g, " ").trim() ? blocks.slice(1) : blocks;
}

/** Programs whose pieces use the recipe layout. */
export const RECIPE_PROGRAMS = new Set(["receitas-olha-que-duas"]);
