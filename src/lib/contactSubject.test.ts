import { afterEach, describe, expect, it, vi } from "vitest";
import { rememberContactSubject, takeContactSubject } from "./contactSubject";

afterEach(() => sessionStorage.clear());

describe("contact subject without ?assunto= in internal links", () => {
  it("a link remembers the subject and tells a mounted form", () => {
    const seen = vi.fn();
    window.addEventListener("select-contact-subject", (e) => seen((e as CustomEvent<string>).detail), { once: true });
    rememberContactSubject("dedicatorias-kids");
    expect(seen).toHaveBeenCalledWith("dedicatorias-kids");
    expect(takeContactSubject("")).toBe("dedicatorias-kids");
  });

  it("is read once", () => {
    rememberContactSubject("dedicatorias");
    takeContactSubject("");
    expect(takeContactSubject("")).toBeNull();
  });

  it("?assunto= from old or external links still wins", () => {
    rememberContactSubject("dedicatorias");
    expect(takeContactSubject("?assunto=redes")).toBe("redes");
  });
});
