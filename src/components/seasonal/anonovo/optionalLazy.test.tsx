import { Suspense } from "react";
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { optionalLazy } from "./optionalLazy";

it("a decorative chunk that fails to load does not take the page down", async () => {
  const Broken = optionalLazy<object>(() => Promise.reject(new Error("Failed to fetch dynamically imported module")), () => <i>sem arte</i>);
  render(
    <main>
      <h1>Página</h1>
      <Suspense fallback={null}>
        <Broken />
      </Suspense>
    </main>,
  );
  expect(await screen.findByText("sem arte")).toBeTruthy();
  expect(screen.getByText("Página")).toBeTruthy();
});
