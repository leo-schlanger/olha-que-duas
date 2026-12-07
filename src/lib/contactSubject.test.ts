import { afterEach, describe, expect, it, vi } from "vitest";
import { rememberContactSubject, takeContactSubject } from "./contactSubject";

afterEach(() => sessionStorage.clear());

describe("contact subject without ?assunto= in internal links", () => {
  it("no form mounted: the subject waits for the next mount", () => {
    rememberContactSubject("dedicatorias-kids");
    expect(takeContactSubject("")).toBe("dedicatorias-kids");
  });

  it("a mounted form takes it: nothing is left for a later form (e.g. /servicos)", () => {
    const seen = vi.fn();
    const take = (e: Event) => {
      e.preventDefault();
      seen((e as CustomEvent<string>).detail);
    };
    window.addEventListener("select-contact-subject", take);
    rememberContactSubject("dedicatorias");
    window.removeEventListener("select-contact-subject", take);
    expect(seen).toHaveBeenCalledWith("dedicatorias");
    expect(takeContactSubject("")).toBeNull();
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

  it("#assunto= after the 301 still wins", () => {
    expect(takeContactSubject("", "#assunto=redes")).toBe("redes");
  });
});
