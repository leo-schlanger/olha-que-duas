/**
 * Subject preselected in the home contact form. Internal links go to "/#contacto"
 * (no ?assunto=, which Google lists as an alternate of the home; Search Console,
 * 05/12/2026) and remember the subject here; ?assunto= still works for old links.
 */
const KEY = "oqd:contact-subject";

export function rememberContactSubject(subject: string): void {
  try {
    sessionStorage.setItem(KEY, subject);
  } catch {
    // storage blocked: the event below still covers a mounted form
  }
  window.dispatchEvent(new CustomEvent("select-contact-subject", { detail: subject }));
}

/** ?assunto= first, then a subject remembered by a link; read once. */
export function takeContactSubject(search: string): string | null {
  const fromQuery = new URLSearchParams(search).get("assunto");
  let stored: string | null = null;
  try {
    stored = sessionStorage.getItem(KEY);
    sessionStorage.removeItem(KEY);
  } catch {
    // storage blocked
  }
  return fromQuery || stored;
}
