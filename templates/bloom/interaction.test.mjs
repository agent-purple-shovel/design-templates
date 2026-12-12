import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import Atelier from "./src/Atelier.tsx";

async function mount(t) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const media = new window.EventTarget();
  media.matches = true;
  window.matchMedia = () => media;
  const removed = t.mock.method(media, "removeEventListener");
  window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  window.HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new window.Event("close"));
  };
  const root = createRoot(document.querySelector("#root"));
  t.after(async () => {
    await act(() => root.unmount());
    assert.equal(removed.mock.callCount(), 1);
    window.close();
  });
  await act(() => root.render(createElement(Atelier)));
  const get = (selector) => document.querySelector(selector);
  const click = async (selector) => {
    const element = get(selector);
    assert.ok(element, selector);
    await act(() => element.click());
  };
  const row = (n) => click(`.bloom-row:nth-of-type(${n + 1})`);
  return { get, click, row, media, window };
}

test("compose through the guide, edit from the formula, and undo a shuffle", async (t) => {
  const { get, click, row } = await mount(t);
  const title = () => get("h1").textContent;
  assert.equal(title(), "Velvet Peony");
  await click(".bloom-tools button");
  await row(2);
  assert.equal(get("dialog h2").textContent, "Heart note");
  assert.match(get("[aria-pressed=true]").textContent, /Peony/);
  await row(2);
  assert.equal(get("dialog").open, false);
  assert.equal(title(), "Velvet Iris");
  await click(".bloom-cta");
  assert.match(get("dialog").textContent, /IrisHeart · 6 drops/);
  await row(3);
  await row(2);
  assert.equal(title(), "Gilded Iris");
  await click(".bloom-note");
  await row(3);
  assert.match(get(".bloom-intro p").textContent, /rosy spice/);
  const formula = get(".bloom-intro").textContent;
  await click(".bloom-actions button");
  assert.notEqual(get(".bloom-intro").textContent, formula);
  await click('[aria-label="Undo last change"]');
  assert.equal(get(".bloom-intro").textContent, formula);
  assert.equal(get('[aria-label="Undo last change"]'), null);
});

test("cancellation and reselecting the current note preserve undo history", async (t) => {
  const { get, click, row } = await mount(t);
  await click(".bloom-note");
  await row(2);
  await click(".bloom-note");
  await click(".bloom-close");
  await click(".bloom-note");
  await row(2);
  assert.match(get(".bloom-note").textContent, /Mandarin/);
  await click('[aria-label="Undo last change"]');
  assert.match(get(".bloom-note").textContent, /Bergamot/);
});

test("canvas fallback stays interactive, honours motion preferences and allows manual pause", async (t) => {
  const { get, click, media, window } = await mount(t);
  assert.ok(get(".bloom-head svg"));
  assert.equal(get(".bloom-page").dataset.paused, "true");
  await click('[aria-label="Play animation"]');
  assert.equal(get(".bloom-page").dataset.paused, "false");
  await click('[aria-label="Pause animation"]');
  await click(".bloom-actions button");
  assert.ok(get(".bloom-head svg"));
  assert.equal(get(".bloom-page").dataset.paused, "true");
  media.matches = false;
  await act(() => {
    media.dispatchEvent(new window.Event("change"));
  });
  assert.equal(get(".bloom-page").dataset.paused, "false");
});
