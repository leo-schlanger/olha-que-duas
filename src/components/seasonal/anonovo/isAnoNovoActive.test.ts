import { describe, it, expect } from "vitest";
import { daysToNewYear, getAnoNovoPhase, isAnoNovoActive, nextBoundary } from "./isAnoNovoActive";
import { siteConfig } from "@/config/site";

const cfg = {
  enabled: true,
  start: "2026-12-29T00:00:00+00:00",
  end: "2027-01-03T00:00:00+00:00",
  newYear: "2027-01-01T00:00:00+00:00",
};
const at = (iso: string) => new Date(iso);

describe("isAnoNovoActive", () => {
  it("runs from 29 Dec 00:00 to the end of 2 Jan, Lisbon (WET = UTC)", () => {
    expect(isAnoNovoActive(at("2026-12-28T23:59:59.999Z"), cfg)).toBe(false);
    expect(isAnoNovoActive(at("2026-12-29T00:00:00Z"), cfg)).toBe(true);
    expect(isAnoNovoActive(at("2027-01-01T00:00:00Z"), cfg)).toBe(true);
    expect(isAnoNovoActive(at("2027-01-02T23:59:59.999Z"), cfg)).toBe(true);
    expect(isAnoNovoActive(at("2027-01-03T00:00:00Z"), cfg)).toBe(false);
    expect(isAnoNovoActive(at("2027-12-31T12:00:00Z"), cfg)).toBe(false);
  });

  it("is off when disabled or with an invalid date", () => {
    expect(isAnoNovoActive(at("2026-12-31T12:00:00Z"), { ...cfg, enabled: false })).toBe(false);
    expect(isAnoNovoActive(at("2026-12-31T12:00:00Z"), { ...cfg, end: "nope" })).toBe(false);
  });

  it("the site config has these dates", () => {
    expect(siteConfig.anonovo).toEqual(cfg);
  });
});

describe("getAnoNovoPhase and daysToNewYear", () => {
  it.each([
    ["2026-12-29T00:00:00Z", "countdown", 3],
    ["2026-12-29T23:59:59Z", "countdown", 3],
    ["2026-12-30T00:00:00Z", "countdown", 2],
    ["2026-12-30T23:59:59Z", "countdown", 2],
    ["2026-12-31T00:00:00Z", "vespera", 1],
    ["2026-12-31T23:59:59.999Z", "vespera", 1],
    ["2027-01-01T00:00:00Z", "anoNovo", 0],
    ["2027-01-02T23:59:59Z", "anoNovo", 0],
  ])("%s is %s, %i days left", (iso, phase, days) => {
    expect(getAnoNovoPhase(at(iso), cfg)).toBe(phase);
    expect(daysToNewYear(at(iso), cfg)).toBe(days);
  });
});

describe("nextBoundary", () => {
  it.each([
    ["2026-12-28T12:00:00Z", "2026-12-29T00:00:00Z"],
    ["2026-12-29T00:00:00Z", "2026-12-30T00:00:00Z"],
    ["2026-12-30T18:00:00Z", "2026-12-31T00:00:00Z"],
    ["2026-12-31T23:59:59.999Z", "2027-01-01T00:00:00Z"],
    ["2027-01-01T00:00:00Z", "2027-01-02T00:00:00Z"],
    ["2027-01-02T10:00:00Z", "2027-01-03T00:00:00Z"],
  ])("after %s comes %s", (now, next) => {
    expect(nextBoundary(at(now), cfg)).toBe(Date.parse(next));
  });

  it("is null after the end, when disabled and with invalid dates", () => {
    expect(nextBoundary(at("2027-01-03T00:00:00Z"), cfg)).toBeNull();
    expect(nextBoundary(at("2026-12-30T00:00:00Z"), { ...cfg, enabled: false })).toBeNull();
    expect(nextBoundary(at("2026-12-30T00:00:00Z"), { ...cfg, start: "nope" })).toBeNull();
  });
});
