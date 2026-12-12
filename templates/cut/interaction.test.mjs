import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";

const css = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/cut/src/cut.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
css.deregister();

async function mount(t) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  let frame = null;
  window.requestAnimationFrame = (fn) => {
    frame = fn;
    return 1;
  };
  window.cancelAnimationFrame = () => {
    frame = null;
  };
  const { createRoot } = await import("react-dom/client");
  const root = createRoot(document.querySelector("#root"));
  await act(() => root.render(createElement(App)));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  const find = (selector) => document.querySelector(selector);
  const control = (name) => find('[aria-label="' + name + '"]');
  const click = (name) => act(() => control(name).click());
  const input = (el, value) =>
    act(() => {
      Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        "value",
      ).set.call(el, String(value));
      el.dispatchEvent(new window.Event("input", { bubbles: true }));
    });
  return {
    find,
    control,
    click,
    input,
    advance: (ms) => act(() => frame(performance.now() + ms)),
    paused: () => frame === null,
  };
}
test("trim and title follow their clip through a move and playback crosses the revised cut", async (t) => {
  const { find, control, click, input, advance, paused } = await mount(t);
  await click("Clip 2 Kyoto dusk");
  await input(control("Trim in"), 2);
  await input(control("Trim out"), 5);
  assert.equal(control("Scrub timeline").max, String(27 * 24));
  await click("Add title");
  await input(find(".cut-text input"), "Evening");
  await click("Move clip left");
  assert.ok(control("Clip 1 Kyoto dusk"));
  assert.equal(find(".cut-caption").textContent, "Evening");
  await input(control("Scrub timeline"), 2 * 24);
  await click("Play");
  await advance(1300);
  assert.equal(
    find(".cut-frame canvas").getAttribute("aria-label"),
    "Mount Fuji",
  );
  assert.equal(find(".cut-caption").textContent, "Japan");
  await click("Pause");
  assert.ok(paused());
  await click("Undo");
  assert.ok(control("Clip 2 Kyoto dusk"));
  await click("Redo");
  await input(control("Scrub timeline"), 0);
  assert.equal(find(".cut-caption").textContent, "Evening");
});
test("retain one second of footage and one shot, hide blank titles and replay from the end", async (t) => {
  const { find, control, click, input, paused, advance } = await mount(t);
  for (let i = 0; i < 4; i++) await click("Delete clip");
  assert.ok(control("Delete clip").disabled);
  await input(control("Trim in"), 8);
  assert.equal(control("Trim in").value, "5");
  assert.equal(control("Scrub timeline").max, "24");
  await click("Add title");
  await input(find(".cut-text input"), "   ");
  assert.equal(find(".cut-caption"), null);
  assert.match(find(".cut-text p").textContent, /hidden/);
  await click("Play");
  await advance(1200);
  assert.ok(paused());
  assert.equal(control("Scrub timeline").value, "24");
  await click("Play");
  assert.equal(control("Scrub timeline").value, "0");
  await click("Append Pine valley");
  assert.ok(paused());
  assert.ok(control("Clip 2 Pine valley"));
  await click("Undo");
  assert.ok(control("Delete clip").disabled);
});
