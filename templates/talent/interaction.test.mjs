import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";

const css = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/talent/src/talent.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
css.deregister();

async function render(t) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  Object.assign(window.HTMLDialogElement.prototype, {
    showModal() {
      this.open = true;
    },
    close() {
      this.open = false;
    },
  });
  const { createRoot } = await import("react-dom/client");
  const find = (s) => document.querySelector(s);
  const root = createRoot(find("#root"));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  await act(() => root.render(createElement(App)));
  async function click(selector) {
    const node = find(selector);
    assert.ok(node, selector);
    await act(() => node.click());
  }
  async function text(selector, value) {
    const node = find(selector);
    const setter = Object.getOwnPropertyDescriptor(
      Object.getPrototypeOf(node),
      "value",
    ).set;
    await act(() => {
      setter.call(node, value);
      node.dispatchEvent(new window.Event("input", { bubbles: true }));
    });
  }
  return { find, click, text };
}
test("undo restores only the moved candidate’s stage, preserving edits and selection", async (t) => {
  const { click, find, text } = await render(t);
  const stage = () => find('[aria-current="step"]').textContent;
  assert.equal(stage(), "Interview");
  await click('[aria-label="Move stage"]');
  await click(".talent-options button:nth-child(4)");
  assert.equal(stage(), "Offer");
  await click('[aria-label="Edit scorecard for Nina Brooks"]');
  await click('[aria-label="Craft 1"]');
  await text("textarea", "Ask for a second work sample.");
  await click(".talent-primary");
  await click(".talent-compare");
  assert.match(find("dialog").textContent, /Largest gap \(3\): Craft/);
  assert.match(find("dialog").textContent, /second work sample/);
  assert.equal(find("tbody tr:last-child td").textContent, "3.5");
  await click('[aria-label="Close"]');
  await click(".talent-entry + .talent-entry");
  await click(".talent-undo button");
  assert.equal(find("h1").textContent, "Theo Watts");
  assert.equal(stage(), "Screening");
  assert.equal(find(".talent-undo"), null);
  await click(".talent-entry");
  assert.equal(stage(), "Interview");
  assert.match(find("article").textContent, /second work sample/);
});
test("empty search recovers and incomplete ratings or blank notes cannot unlock comparison", async (t) => {
  const { click, find, text } = await render(t);
  await text("input", "no such match");
  assert.equal(find(".talent-entry"), null);
  await click(".talent-empty button");
  await text("input", "luca");
  await click(".talent-entry");
  assert.ok(find(".talent-compare").disabled);
  await click(".talent-add");
  await click(".talent-primary");
  assert.ok(find('[role="alert"]'));
  for (const skill of [
    "Craft",
    "Communication",
    "Collaboration",
    "Problem solving",
  ])
    await click('[aria-label="' + skill + ' 4"]');
  await text("textarea", "   ");
  await click(".talent-primary");
  assert.ok(find("dialog"));
  await text("textarea", "Clear research plan.");
  await click(".talent-primary");
  assert.equal(find("dialog"), null);
  assert.equal(find(".talent-compare").disabled, false);
  await click(".talent-compare");
  assert.match(find("dialog").textContent, /Clear research plan/);
});
