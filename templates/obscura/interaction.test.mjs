import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { createElement, act } from "react";
import { createRoot } from "react-dom/client";
import { Gallery } from "./src/Gallery.tsx";

async function mount(t) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  let tick;
  window.setInterval = (fn) => {
    tick = fn;
    return 12;
  };
  window.clearInterval = (id) => {
    assert.equal(id, 12);
    tick = undefined;
  };
  const root = createRoot(document.querySelector("#root"));
  const unmount = async () => {
    await act(() => root.unmount());
    window.close();
  };
  t.after(unmount);
  await act(() => root.render(createElement(Gallery)));
  const one = (selector) => document.querySelector(selector);
  const click = (selector) => act(() => one(selector).click());
  const key = (key) =>
    act(() =>
      document.activeElement.dispatchEvent(
        new window.KeyboardEvent("keydown", { key, bubbles: true }),
      ),
    );
  const pointer = (event, x, id = 1) =>
    act(() =>
      one('.obscura-frame[aria-hidden="false"]').dispatchEvent(
        new window.PointerEvent("pointer" + event, {
          pointerId: id,
          clientX: x,
          bubbles: true,
        }),
      ),
    );
  return {
    one,
    click,
    key,
    pointer,
    title: () => one("h1").textContent,
    interval: () => tick,
    unmount,
  };
}
test("keyboard wraps, expands, closes and restores focus without canvas or animation support", async (t) => {
  const { one, key, title, click } = await mount(t);
  const frame = () => one('.obscura-frame[aria-hidden="false"]');
  frame().focus();
  await key("ArrowLeft");
  assert.equal(title(), "Low Cloud");
  assert.equal(document.activeElement, frame());
  await key("ArrowRight");
  assert.equal(title(), "Last Light");
  await click('[aria-label="View Last Light"]');
  assert.equal(document.activeElement, one(".obscura-close"));
  await key("ArrowRight");
  assert.equal(title(), "Soft Divide");
  await key("Escape");
  assert.equal(one(".obscura-close"), null);
  assert.equal(document.activeElement, frame());
});
test("shortlist is reversible, with an empty route back to the index", async (t) => {
  const { one, click, title } = await mount(t);
  await click(".obscura-save");
  await click(".obscura-list");
  assert.equal(one("article strong").textContent, "Last Light");
  await click('[aria-label="Remove Last Light"]');
  assert.equal(one("article"), null);
  await click(".obscura-empty button");
  assert.equal(title(), "Index");
  await click('[aria-label="Save Still Water"]');
  await click(".obscura-list");
  await click("article button");
  assert.equal(title(), "Still Water");
  assert.equal(one(".obscura-save").getAttribute("aria-pressed"), "true");
});
test("snap threshold, cancellation, secondary pointer and post-drag click suppression", async (t) => {
  const { one, pointer, title } = await mount(t);
  const stage = one(".obscura-stage");
  stage.style.setProperty("--obscura-gap", "400px");
  await pointer("down", 250);
  await pointer("move", 230);
  await pointer("up", 230);
  assert.equal(title(), "Last Light");
  await pointer("down", 250);
  await pointer("move", 60);
  await pointer("cancel", 60);
  assert.equal(title(), "Last Light");
  await pointer("down", 250);
  await pointer("move", 430);
  await pointer("up", 430, 2);
  assert.equal(stage.dataset.drag, "true");
  await pointer("up", 430);
  assert.equal(title(), "Low Cloud");
  await act(() =>
    one('[aria-label="View Low Cloud"]').dispatchEvent(
      new window.MouseEvent("click", { bubbles: true, detail: 1 }),
    ),
  );
  assert.equal(one(".obscura-close"), null);
});
test("playback stops on pause, manual selection and unmount", async (t) => {
  const { click, title, interval, unmount } = await mount(t);
  await click("footer>button");
  await act(() => interval()());
  assert.equal(title(), "Soft Divide");
  await click("footer>button");
  assert.equal(interval(), undefined);
  await click("footer>button");
  await click('[aria-label="Show Low Cloud"]');
  assert.equal(title(), "Low Cloud");
  assert.equal(interval(), undefined);
  await click("footer>button");
  await unmount();
  assert.equal(interval(), undefined);
});
