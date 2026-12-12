import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";

const css = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/academy/src/academy.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
css.deregister();

test("resume, seek, practise, and retry a quiz without duplicating credit", async (t) => {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const root = createRoot(document.querySelector("#root"));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  await act(() => root.render(createElement(App)));
  const get = (selector) => {
    const el = document.querySelector(selector);
    assert.ok(el, selector);
    return el;
  };
  const click = async (name) => {
    const button = [...document.querySelectorAll("button")].find(
      (b) => (b.getAttribute("aria-label") || b.textContent).trim() === name,
    );
    assert.ok(button, name);
    await act(() => button.click());
  };
  const progress = () => get("progress").value;
  assert.equal(progress(), 2);
  await click("Saved lessons");
  assert.match(document.body.textContent, /No saved lessons/);
  await click("Save lesson");
  assert.equal(
    get('[aria-current="step"]').getAttribute("aria-label"),
    "Warm & cool colours",
  );
  await click("Remove bookmark");
  assert.match(document.body.textContent, /No saved lessons/);
  await click("Show course content");
  const seek = get('[aria-label="Seek lesson"]');
  await act(() => {
    seek.value = "12.5";
    seek.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
  await click("Next lesson");
  await click("Previous lesson");
  assert.equal(get('[aria-label="Seek lesson"]').value, "12.5");
  await click("Exercise");
  await click("Cobalt");
  assert.match(document.body.textContent, /Try again/);
  await click("Ochre");
  assert.equal(progress(), 3);
  await click("Reset colours");
  assert.equal(document.querySelector('[role="status"]'), null);
  await click("Colour quiz");
  for (const answer of ["Value", "Ochre", "Opposite"]) {
    await click(answer);
    await click(answer === "Opposite" ? "See results" : "Next question");
  }
  assert.match(document.body.textContent, /2 out of 3/);
  assert.equal(progress(), 3);
  await click("Retry quiz");
  for (const answer of ["Hue", "Ochre", "Opposite"]) {
    await click(answer);
    await click(answer === "Opposite" ? "See results" : "Next question");
  }
  assert.match(document.body.textContent, /3 out of 3/);
  assert.equal(progress(), 4);
  await click("Retry quiz");
  assert.equal(progress(), 4);
});
