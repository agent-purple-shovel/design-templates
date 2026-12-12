import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { registerHooks } from "node:module";
// jsdom checks the controls. Vite handles the stylesheet in the preview.
const css = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/strata/src/strata.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
css.deregister();
async function mount(t, reduced = false) {
  const { window } = new JSDOM('<div id="root"></div>', {
    pretendToBeVisual: true,
  });
  const { document } = window;
  window.matchMedia = () => ({ matches: reduced });
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const root = createRoot(document.querySelector("#root"));
  await act(() => root.render(createElement(App)));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  const button = (name) =>
    Array.from(document.querySelectorAll("button")).find((b) =>
      (b.getAttribute("aria-label") || b.textContent).includes(name),
    );
  const click = async (name) => {
    const b = button(name);
    assert.ok(b, name);
    b.focus();
    await act(() => b.click());
  };
  return { button, click, document, window };
}
test("inspect an upper floor and return to the separated model with keyboard focus", async (t) => {
  const { click, document, window, button } = await mount(t);
  await click("Exploded");
  const range = document.querySelector("input[type=range]");
  assert.equal(range.value, "100");
  await click("Upper floor");
  assert.match(
    document.querySelector("svg[role=img]").getAttribute("aria-label"),
    /Upper floor plan/,
  );
  assert.match(document.body.textContent, /Bedroom/);
  await act(() =>
    document.activeElement.dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    ),
  );
  assert.equal(document.activeElement, button("Upper floor"));
  assert.equal(document.querySelector("input").value, "100");
  await click("Assembled");
  assert.equal(document.querySelector("input").value, "0");
});
test("scroll separates and reassembles within bounds even without animation", async (t) => {
  const { window, document, button, click } = await mount(t, true);
  assert.equal(button("Play animation"), undefined);
  const el = document.querySelector("[role=region]");
  Object.defineProperties(el, {
    scrollHeight: { value: 1200 },
    clientHeight: { value: 600 },
  });
  for (const [offset, expected] of [
    [200, "0"],
    [420, "100"],
    [660, "100"],
    [-20, "0"],
  ]) {
    el.scrollTop = offset;
    await act(() => el.dispatchEvent(new window.Event("scroll")));
    assert.equal(document.querySelector("input").value, expected);
  }
  await click("Roof terrace");
  assert.match(document.body.textContent, /Skylight/);
  await click("Ground floor");
  assert.match(document.body.textContent, /Dining/);
  await click("Back to model");
  assert.ok(button("Exploded"));
});
test("pausing freezes the study and opening a plan stops playback", async (t) => {
  const { click, button, window, document } = await mount(t);
  let frame;
  window.requestAnimationFrame = (fn) => {
    frame = fn;
    return 1;
  };
  window.cancelAnimationFrame = () => {
    frame = null;
  };
  await click("Play animation");
  await act(() => {
    frame(0);
    frame(1900);
  });
  assert.equal(document.querySelector("input").value, "50");
  await click("Pause animation");
  assert.equal(frame, null);
  await click("Play animation");
  await click("Ground floor");
  assert.equal(frame, null);
  await click("Back to model");
  assert.ok(button("Play animation"));
  assert.equal(document.querySelector("input").value, "50");
});
test("resuming assembly continues towards the ground and stops there", async (t) => {
  const { click, window, document, button } = await mount(t);
  let frame;
  window.requestAnimationFrame = (fn) => {
    frame = fn;
    return 1;
  };
  window.cancelAnimationFrame = () => {
    frame = null;
  };
  await click("Exploded");
  await click("Play animation");
  await act(() => {
    frame(0);
    frame(1900);
  });
  await click("Pause animation");
  await click("Play animation");
  await act(() => {
    frame(2000);
    frame(3900);
  });
  assert.equal(document.querySelector("input").value, "0");
  assert.ok(button("Play animation"));
  assert.equal(frame, null);
});
