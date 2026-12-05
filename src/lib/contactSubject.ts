/**
 * Subject preselected in the home contact form. Internal links go to "/#contacto"
 * (no ?assunto=, which Google lists as an alternate of the home; Search Console,
 * 05/12/2026) and remember the subject here; ?assunto= still works for old links.
 */
const KEY = "oqd:contact-subject";

export function rememberContactSubject(subject: string): void {
  // A mounted form takes it now (and cancels the event); only otherwise keep it for the
  // next mount, so it does not leak into a later, unrelated form.
  const event = new CustomEvent("select-contact-subject", { detail: subject, cancelable: true });
  if (!window.dispatchEvent(event)) return;
  try {
    sessionStorage.setItem(KEY, subject);
  } catch {
    // storage blocked
  }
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
