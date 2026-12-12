import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { initial, resolve, position } from "./src/trip.ts";

const css = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/roam/src/roam.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
css.deregister();

async function render(t) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(window.HTMLDialogElement.prototype, {
    showModal() {
      this.open = true;
    },
    close() {
      this.open = false;
    },
  });
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
    FormData: window.FormData,
  });
  const el = (selector) => {
    const result = document.querySelector(selector);
    assert.ok(result, selector);
    return result;
  };
  const root = createRoot(el("#root"));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  await act(() => root.render(createElement(App)));
  const click = async (selector) => act(() => el(selector).click());
  const fill = (name, value) => {
    el('[name="' + name + '"]').value = value;
  };
  return { el, click, fill, document };
}

test("add a paid stop, change the walking route, move between days and undo", async (t) => {
  const { click, el, fill, document } = await render(t);
  const stops = () =>
    Array.from(document.querySelectorAll(".roam-copy b"), (s) => s.textContent);
  const route = () => el(".roam-map").innerHTML;
  const before = route();
  await click(".roam-head button");
  fill("title", "Gelato at Stella");
  fill("cost", "16");
  await click('[name="paid"]');
  await click("form button");
  assert.equal(stops().at(-1), "Gelato at Stella");
  assert.equal(el(".roam-budget strong").textContent, "€956");
  assert.notEqual(route(), before);
  const added = route();
  const edit = '[aria-label="Edit Gelato at Stella"]';
  await click(edit);
  await click(".roam-tools button:first-child");
  assert.equal(stops().at(-2), "Gelato at Stella");
  assert.notEqual(route(), added);
  assert.equal(el("li:last-child time").textContent, "20:30");
  await click(edit);
  fill("day", "2");
  await click("form button");
  assert.equal(el(".roam-head h2").textContent, "Amalfi");
  assert.ok(stops().includes("Gelato at Stella"));
  await click(".roam-days button:nth-child(2)");
  assert.deepEqual(stops().length, 5);
  assert.equal(route(), before);
  await click(".roam-notice button");
  assert.equal(stops().at(-2), "Gelato at Stella");
  await click(edit);
  await click('[aria-label="Remove stop"]');
  assert.equal(el(".roam-budget strong").textContent, "€940");
});

test("resolve the lunch clash including walking time and reject a visit ending tomorrow", async (t) => {
  const { click, el, fill, document } = await render(t);
  await click(".roam-leg button");
  assert.match(el("dialog").textContent, /28 minutes late/);
  await click("dialog .roam-primary");
  assert.equal(el("li:nth-child(4) time").textContent, "13:13");
  assert.equal(document.querySelector(".roam-leg button"), null);
  await click(".roam-notice button");
  assert.equal(el("li:nth-child(4) time").textContent, "12:45");
  await click(".roam-head button");
  fill("title", "Night swim");
  fill("time", "23:50");
  await click("form button");
  assert.match(el("dialog [role=alert]").textContent, /midnight/);
  assert.equal(document.querySelectorAll(".roam-edit").length, 5);
});
test("paid costs and budget changes update the remaining balance and overrun", async (t) => {
  const { click, el } = await render(t);
  await click("nav button:last-child");
  await click(".roam-ledger label input");
  assert.equal(el(".roam-budget strong").textContent, "€460");
  await click(".roam-ledger .roam-primary");
  el('input[name="budget"]').value = "400";
  await click("form button");
  assert.match(el(".roam-budget").textContent, /€60 over budget/);
  await click(".roam-notice button");
  assert.match(el(".roam-budget").textContent, /€1,340 left/);
});
test("a late clash has no automatic fix and moved pins stay distinct", () => {
  const a = { ...initial.stops[0], start: 1380, duration: 60 };
  const b = { ...a, id: 88, start: 1430, duration: 10 };
  assert.equal(resolve([a, b]), null);
  const moved = position([a], b);
  assert.ok(Math.hypot(a.x - moved.x, a.y - moved.y) >= 36);
});
