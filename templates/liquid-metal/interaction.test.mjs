import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { Showroom } from "./src/Showroom.tsx";

async function mount(t) {
  const { window } = new JSDOM('<div id="root"></div>', {
    pretendToBeVisual: true,
  });
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const one = (s) => document.querySelector(s);
  const root = createRoot(one("#root"));
  const media = new window.EventTarget();
  media.matches = true;
  window.matchMedia = () => media;
  await act(() => root.render(createElement(Showroom)));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  const button = (name) => one(`button[aria-label="${name}"]`);
  const click = (name) => act(() => button(name).click());
  return { one, button, click, media, window };
}
test("comparison pins the selected finish and keeps the new one on exit", async (t) => {
  const { one, click, button } = await mount(t);
  await click("Graphite");
  const compare = one(".liquid-metal-compare");
  await act(() => compare.click());
  assert.equal(button("Graphite").disabled, true);
  assert.equal(one("[aria-live]").textContent, "Graphite / Chrome");
  await click("Graphite");
  await click("Champagne");
  assert.equal(one("[aria-live]").textContent, "Graphite / Champagne");
  await act(() => compare.click());
  assert.equal(button("Graphite").disabled, false);
  assert.equal(button("Champagne").getAttribute("aria-pressed"), "true");
  assert.equal(one(".liquid-metal-divider"), null);
  await click("Chrome");
  assert.equal(one("[aria-live]").textContent, "Finish — Chrome");
});
test("rotation wraps with keys and buttons and exposes the rear in SVG fallback", async (t) => {
  const { one, window, click } = await mount(t);
  const slider = one('[role="slider"]');
  const key = (key) =>
    act(() => {
      slider.dispatchEvent(
        new window.KeyboardEvent("keydown", { key, bubbles: true }),
      );
    });
  const angle = () => slider.getAttribute("aria-valuenow");
  await key("Home");
  await key("ArrowLeft");
  assert.equal(angle(), "355");
  await click("Rotate right");
  assert.equal(angle(), "10");
  await click("Rotate left");
  await key("ArrowUp");
  assert.equal(angle(), "0");
  for (let i = 0; i < 6; i++) await key("PageUp");
  assert.equal(angle(), "180");
  assert.ok(one('svg circle[fill="coral"]'));
  await key("End");
  await key("Enter");
  assert.equal(angle(), "359");
});
test("reduced motion starts paused and changing the preference stops a manual restart", async (t) => {
  const { button, click, media, window } = await mount(t);
  assert.ok(button("Play liquid motion"));
  await click("Play liquid motion");
  assert.ok(button("Pause liquid motion"));
  await act(() => media.dispatchEvent(new window.Event("change")));
  assert.ok(button("Play liquid motion"));
});
