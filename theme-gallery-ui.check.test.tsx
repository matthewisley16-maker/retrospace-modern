/**
 * Interactive verification of the theme gallery:
 *  - typing filters the catalogue immediately, without pressing Enter
 *  - a suggestion opens the exact theme's preview
 *  - previewing does not apply anything
 *  - only the explicit Apply action calls the host's apply handler
 */
import { JSDOM } from "jsdom";

const dom = new JSDOM("<!doctype html><html><body></body></html>", {
  url: "https://retrospace.test/themes",
  pretendToBeVisual: true,
});
const g = globalThis as unknown as Record<string, unknown>;
g.window = dom.window;
g.document = dom.window.document;
g.navigator = dom.window.navigator;
g.HTMLElement = dom.window.HTMLElement;
g.HTMLInputElement = dom.window.HTMLInputElement;
g.MouseEvent = dom.window.MouseEvent;
g.Event = dom.window.Event;
g.Node = dom.window.Node;
g.IS_REACT_ACT_ENVIRONMENT = true;

const { test, expect } = await import("bun:test");
const React = (await import("react")).default;
const { act } = await import("react");
const { createRoot } = await import("react-dom/client");
const { MemoryRouter } = await import("react-router");
const { ThemeGallery } = await import("@/components/ThemeGallery");
const { PRESETS, presetById } = await import("@/convex/lib/themeCore");

async function renderGallery(onApply: (preset: { id: string }) => void) {
  const container = document.createElement("div");
  document.body.appendChild(container);
  const root = createRoot(container);
  await act(async () => {
    root.render(
      React.createElement(
        MemoryRouter,
        null,
        React.createElement(ThemeGallery, { onApply } as never),
      ),
    );
  });
  return { container, root };
}

test("typing filters instantly, suggestions preview, and Apply is explicit", async () => {
  const applied: string[] = [];
  const { container, root } = await renderGallery((preset) => applied.push(preset.id));

  expect(container.querySelectorAll("article")).toHaveLength(PRESETS.length);

  const input = container.querySelector(
    'input[aria-label="Search profile themes"]',
  ) as HTMLInputElement;
  const setValue = Object.getOwnPropertyDescriptor(
    dom.window.HTMLInputElement.prototype,
    "value",
  )!.set!;
  await act(async () => {
    setValue.call(input, "glitch");
    input.dispatchEvent(new dom.window.Event("input", { bubbles: true }));
  });

  // no Enter, no search button: the cards changed on the input event
  const filtered = [...container.querySelectorAll("article")];
  expect(filtered.length).toBeLessThan(PRESETS.length);
  expect(filtered.length).toBeGreaterThan(0);
  expect(container.textContent).toContain("Digital Glitch");
  expect(applied).toEqual([]);

  // a real suggestion, opening the exact theme's preview
  const suggestion = [...container.querySelectorAll(".theme-gallery-suggestion")].find(
    (node) => node.textContent?.trim() === "Digital Glitch",
  ) as HTMLButtonElement | undefined;
  expect(suggestion).toBeTruthy();
  await act(async () => {
    suggestion!.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
  });
  const dialog = container.querySelector('[role="dialog"]');
  expect(dialog).toBeTruthy();
  expect(dialog?.textContent).toContain("Digital Glitch");
  // previewing still has not applied or saved anything
  expect(applied).toEqual([]);

  // applying is a separate, explicit click
  const applyButton = [...container.querySelectorAll("button")].find((node) =>
    node.textContent?.includes("Apply theme"),
  ) as HTMLButtonElement | undefined;
  expect(applyButton).toBeTruthy();
  await act(async () => {
    applyButton!.dispatchEvent(new dom.window.MouseEvent("click", { bubbles: true }));
  });
  expect(applied).toEqual([presetById("digital-glitch")!.id]);

  await act(async () => root.unmount());
});
