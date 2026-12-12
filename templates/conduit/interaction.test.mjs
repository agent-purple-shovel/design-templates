import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";

const hooks = registerHooks({
  load(url, context, next) {
    return url.endsWith(".css")
      ? { format: "module", shortCircuit: true, source: "" }
      : next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
hooks.deregister();

async function render(t) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  const { createRoot } = await import("react-dom/client");
  const root = createRoot(document.querySelector("#root"));
  await act(() => root.render(createElement(App)));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  const click = async (name) => {
    const btn = [...document.querySelectorAll("button")].find(
      (b) => (b.getAttribute("aria-label") ?? b.textContent.trim()) === name,
    );
    assert.ok(btn && !btn.disabled, name);
    await act(() => btn.click());
  };
  const change = async (name, value) => {
    const input = document.querySelector(`[aria-label="${name}"]`);
    assert.ok(input, name);
    await act(() => {
      Object.getOwnPropertyDescriptor(
        Object.getPrototypeOf(input),
        "value",
      ).set.call(input, value);
      input.dispatchEvent(new window.Event("change", { bubbles: true }));
      input.dispatchEvent(new window.Event("input", { bubbles: true }));
    });
  };
  return { click, change, document };
}
test("a route must be complete before testing, and can be repaired", async (t) => {
  const { click, change, document } = await render(t);
  await click("Connect");
  await change("After Create deal", "");
  await click("Apply connections");
  await click("Run test");
  assert.match(document.body.textContent, /Connect Create deal/);
  await click("Edit connections");
  await change("After Create deal", "alert");
  await click("Apply connections");
  await click("Validate");
  assert.match(document.body.textContent, /All 7 steps connected/);
});
test("configure a threshold, reject invalid scores and inspect the simulated branch", async (t) => {
  const { document, click, change } = await render(t);
  await click("Lead score");
  await change("Minimum sales score", "101");
  assert.ok(document.querySelector("dialog .conduit-primary").disabled);
  await change("Minimum sales score", "85");
  await click("Save changes");
  await click("Undo");
  assert.match(document.body.textContent, /Score ≥ 70/);
  await click("Redo");
  assert.match(document.body.textContent, /Score ≥ 85/);
  t.mock.timers.enable({ apis: ["setTimeout"] });
  await click("Run test");
  for (let i = 0; i < 5; i++)
    await act(() => {
      t.mock.timers.tick(300);
    });
  assert.match(document.body.textContent, /Test passed/);
  const results = document.querySelectorAll("details");
  assert.equal(results.length, 5);
  results[2].querySelector("summary").click();
  assert.match(results[2].textContent, /84 < 85/);
  assert.match(results[4].textContent, /Mira Chen added to Nurture leads/);
});
test("changing connections reroutes the sales branch including a score on the threshold", async (t) => {
  const { document, click, change } = await render(t);
  await click("Connect Yes");
  await change("After Score met", "email");
  assert.match(document.body.textContent, /two inputs/);
  await change("After Below score", "deal");
  await click("Apply connections");
  await click("Choose test input");
  await act(() => document.querySelectorAll("input[type=radio]")[2].click());
  await click("Save changes");
  t.mock.timers.enable({ apis: ["setTimeout"] });
  await click("Run test");
  for (let i = 0; i < 5; i++)
    await act(() => {
      t.mock.timers.tick(300);
    });
  assert.match(document.body.textContent, /70 ≥ 70/);
  assert.match(document.body.textContent, /Priya Roy added to Nurture leads/);
});
test("reject an isolated cycle even with a destination for every output", async (t) => {
  const { document, click, change } = await render(t);
  await click("Connect");
  await change("After New enquiry", "alert");
  await change("After Create deal", "enrich");
  await click("Apply connections");
  await click("Run test");
  assert.match(document.body.textContent, /loop leaves steps unreachable/);
});
