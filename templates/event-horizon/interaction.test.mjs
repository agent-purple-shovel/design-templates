import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";

const hooks = registerHooks({
  load(url, context, next) {
    return url.endsWith(".css")
      ? { format: "module", shortCircuit: true, source: "" }
      : next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
hooks.deregister();

async function open(t) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  window.matchMedia = () => ({
    matches: true,
    addEventListener() {},
    removeEventListener() {},
  });
  window.HTMLCanvasElement.prototype.getContext = () => null;
  const root = createRoot(document.querySelector("#root"));
  await act(() => root.render(createElement(App)));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  const get = (selector) => document.querySelector(selector);
  const viewport = get('[role="group"]');
  const fire = (event) =>
    act(() => {
      viewport.dispatchEvent(event);
    });
  const key = (key) =>
    fire(new window.KeyboardEvent("keydown", { key, bubbles: true }));
  const click = (selector) => act(() => get(selector).click());
  const chapter = () => get('[aria-current="step"]').textContent.slice(2);
  return { window, get, viewport, fire, key, click, chapter };
}
test("camera controls, chapter bounds and return still work without a graphics context", async (t) => {
  const { get, chapter, key, click } = await open(t);
  assert.ok(get('[data-renderer="static"]'));
  assert.ok(get('[aria-label="Play animation"]'));
  await click('[aria-label="Play animation"]');
  assert.ok(get('[aria-label="Pause animation"]'));
  await key("ArrowUp");
  assert.equal(chapter(), "Approach");
  await key("ArrowRight");
  assert.match(get(".event-horizon-orbit").textContent, /Reset/);
  await click(".event-horizon-orbit button");
  assert.match(get(".event-horizon-orbit").textContent, /Drag/);
  await click("section button");
  assert.equal(chapter(), "Lensing");
  await key("ArrowDown");
  assert.equal(chapter(), "Accretion");
  await click("nav button:last-child");
  await key("PageDown");
  assert.equal(chapter(), "Shadow");
  await click("section button");
  assert.equal(chapter(), "Approach");
});
test("trackpad inertia cannot skip chapters and browser zoom is untouched", async (t) => {
  const { window, fire, chapter } = await open(t);
  const wheel = (deltaY, ctrlKey = false) =>
    new window.WheelEvent("wheel", {
      deltaY,
      ctrlKey,
      cancelable: true,
      bubbles: true,
    });
  const zoom = wheel(50, true);
  await fire(zoom);
  assert.equal(zoom.defaultPrevented, false);
  const edge = wheel(-50);
  await fire(edge);
  assert.equal(edge.defaultPrevented, false);
  await fire(wheel(10));
  assert.equal(chapter(), "Approach");
  await fire(wheel(29));
  await fire(wheel(70));
  assert.equal(chapter(), "Lensing");
});
test("a touch swipe changes observation while a horizontal drag orbits", async (t) => {
  const { window, get, viewport, fire, chapter } = await open(t);
  viewport.setPointerCapture = () => {};
  const send = (type, x, y) =>
    fire(
      new window.PointerEvent("pointer" + type, {
        isPrimary: true,
        pointerType: "touch",
        pointerId: 1,
        clientX: x,
        clientY: y,
        bubbles: true,
      }),
    );
  await send("down", 70, 200);
  await send("move", 180, 211);
  await send("up", 180, 211);
  assert.ok(get(".event-horizon-orbit button"));
  assert.equal(chapter(), "Approach");
  await send("down", 50, 200);
  await send("up", 55, 110);
  assert.equal(chapter(), "Lensing");
  assert.equal(get(".event-horizon-orbit button"), null);
});
test("continuous scrolling reaches Shadow and can reverse without a pause", async (t) => {
  const { window, fire, chapter } = await open(t);
  let time = 0;
  async function scroll(deltaY) {
    const event = new window.WheelEvent("wheel", {
      deltaY,
      bubbles: true,
      cancelable: true,
    });
    Object.defineProperty(event, "timeStamp", { value: time });
    time += 100;
    await fire(event);
  }
  await scroll(60);
  assert.equal(chapter(), "Lensing");
  time += 200;
  await scroll(60);
  assert.equal(chapter(), "Accretion");
  for (let i = 0; i < 6; i++) await scroll(60);
  assert.equal(chapter(), "Shadow");
  for (let i = 0; i < 6; i++) await scroll(-60);
  assert.equal(chapter(), "Accretion");
});
