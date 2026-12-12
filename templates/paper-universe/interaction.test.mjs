import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { registerHooks } from "node:module";
// jsdom checks the controls. Vite handles the stylesheet in the preview.
const css = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/paper-universe/src/paper-universe.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
css.deregister();

test("Find creatures, revisit projects, and wrap through the paper worlds", async (t) => {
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
  const get = (selector) => document.querySelector(selector);
  const button = (name) =>
    [...document.querySelectorAll("button")].find(
      (b) =>
        b.getAttribute("aria-label") === name || b.textContent.trim() === name,
    );
  const click = async (name) => act(() => button(name).click());
  const key = async (el, key) =>
    act(() => {
      el.dispatchEvent(
        new window.KeyboardEvent("keydown", { key, bubbles: true }),
      );
    });
  const progress = () => get('[role="status"]').textContent;
  await click("Hint");
  assert.equal(
    get('[data-hint="true"]').getAttribute("aria-label"),
    "Open Fox project",
  );
  await click("Hide hint");
  assert.equal(get('[data-hint="true"]'), null);
  const fox = button("Open Fox project");
  fox.focus();
  await click("Open Fox project");
  assert.equal(get("dialog[open] h2").textContent, "The Pocket Post");
  await key(button("Close"), "ArrowLeft");
  assert.equal(get("h1").textContent, "Foldwood");
  await key(button("Close"), "Escape");
  assert.equal(get("dialog"), null);
  assert.equal(document.activeElement, fox);
  await click("Open Fox project, found");
  await click("Close");
  assert.equal(progress(), "1 / 3 found");
  await click("Hint");
  assert.match(get("main p").textContent, /owl/);
  await click("Pause motion");
  await key(button("Previous scene"), "ArrowLeft");
  assert.equal(get("h1").textContent, "Moon Valley");
  assert.equal(get('[data-hint="true"]'), null);
  assert.equal(progress(), "0 / 3 found");
  assert.equal(get("main").dataset.paused, "true");
  await click("Resume motion");
  assert.equal(get("main").dataset.paused, "false");
  await click("Projects");
  assert.equal(document.querySelectorAll("dialog section button").length, 9);
  await click("Echo Echo");
  assert.equal(get("dialog h2").textContent, "Echo Echo");
  await click("All projects");
  await click("Close");
  assert.equal(progress(), "0 / 3 found");
  await click("Next scene");
  assert.equal(progress(), "1 / 3 found");
  for (const scene of ["Foldwood", "Coral Cove", "Moon Valley"]) {
    assert.equal(get("h1").textContent, scene);
    for (const animal of document.querySelectorAll(
      '[data-found="false"][aria-label^="Open"]',
    )) {
      await act(() => animal.click());
      assert.ok(get("dialog h2"));
      await click("Close");
    }
    assert.equal(progress(), "3 / 3 found");
    assert.equal(button("Hint"), undefined);
    if (scene !== "Moon Valley") await click("Next scene");
  }
  assert.match(get("main p").textContent, /all nine/);
  await click("Coral Cove");
  assert.equal(progress(), "3 / 3 found");
});
