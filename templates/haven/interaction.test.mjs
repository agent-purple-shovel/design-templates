import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { act, createElement } from "react";
import { JSDOM } from "jsdom";

const css = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/haven/src/haven.css"))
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
  });
  const { createRoot } = await import("react-dom/client");
  const find = (selector) => document.querySelector(selector);
  const root = createRoot(find("#root"));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  await act(() => root.render(createElement(App)));
  const click = (selector) => act(() => find(selector).click());
  const input = (selector, value) =>
    act(() => {
      const element = find(selector);
      Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        "value",
      ).set.call(element, value);
      element.dispatchEvent(new window.Event("input", { bubbles: true }));
    });
  return { find, click, input };
}
const dimmer = "#haven-dimmer";
const nameInput = "dialog input";
const scene = ".haven-grid button";
const lighting = '[aria-label="Lighting"]';
const lower = '[aria-label="Lower temperature"]';
test("a saved scene restores independent room settings after changing the whole house", async (t) => {
  const { find, click, input } = await render(t);
  await input(dimmer, "35");
  assert.equal(
    find('.haven-interior[data-level="35"]')?.parentElement,
    find(".haven-hit:nth-of-type(2)"),
  );
  await click(".haven-pin:last-child");
  assert.equal(find(dimmer).value, "0");
  await click(".haven-tones button:nth-child(2)");
  await input(dimmer, "62");
  await click('[aria-label="Climate"]');
  await click(lower);
  await click(".haven-save");
  await input(nameInput, "Reading");
  await click(".haven-submit");
  assert.equal(find("dialog").open, false);
  await click(scene);
  assert.equal(find(dimmer).value, "0");
  await click(scene + ":last-child");
  assert.equal(find(dimmer).value, "62");
  assert.equal(find(".haven-tones [aria-pressed=true]").textContent, "Natural");
  assert.equal(find(".haven-temp strong").textContent, "20°C");
  await click('[aria-label="Next room"]');
  assert.equal(find(dimmer).value, "35");
  await click(lighting);
  assert.equal(find(dimmer).value, "0");
  await click(lighting);
  assert.equal(find(dimmer).value, "35");
});
test("blank and duplicate names cannot overwrite a scene, and matching settings can have a distinct name", async (t) => {
  const { find, click, input } = await render(t);
  await click(".haven-save");
  await input(nameInput, "  ");
  assert.ok(find(".haven-submit").disabled);
  await input(nameInput, "  eVENing ");
  assert.ok(find("[role=alert]"));
  assert.ok(find(".haven-submit").disabled);
  await input(nameInput, "  Supper  ");
  await click(".haven-submit");
  assert.equal(find(scene + "[aria-pressed=true]").textContent, "Supper");
  await click(scene);
  assert.equal(find(scene + "[aria-pressed=true]").textContent, "Evening");
});
test("temperature respects both limits and locks while climate is off", async (t) => {
  const { find, click } = await render(t);
  const raise = '[aria-label="Raise temperature"]';
  for (let i = 0; i < 8; i++) await click(lower);
  assert.equal(find(".haven-temp strong").textContent, "16°C");
  assert.ok(find(lower).disabled);
  for (let i = 0; i < 15; i++) await click(raise);
  assert.equal(find(".haven-temp strong").textContent, "30°C");
  assert.ok(find(raise).disabled);
  await click('[aria-label="Climate"]');
  assert.ok(find(lower).disabled && find(raise).disabled);
});
