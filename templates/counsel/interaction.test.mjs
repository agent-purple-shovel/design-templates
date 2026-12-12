import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";

const css = registerHooks({
  load(url, context, next) {
    return url.endsWith(".css")
      ? { format: "module", source: "", shortCircuit: true }
      : next(url, context);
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
  window.requestAnimationFrame = (fn) => fn(0);
  window.HTMLElement.prototype.scrollIntoView = () => {};
  const root = createRoot(document.querySelector("#root"));
  await act(() => root.render(createElement(App)));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  const all = (s) => Array.from(document.querySelectorAll(s));
  const click = async (label) => {
    const button = all("button").find(
      (el) =>
        (el.getAttribute("aria-label") ?? el.textContent.trim()) === label,
    );
    assert.ok(button, label);
    await act(() => button.click());
  };
  return {
    all,
    click,
    focus: () => document.activeElement.getAttribute("aria-label"),
  };
}

test("compare immutable drafts and retain mixed decisions on return to Redline", async (t) => {
  const { all, click, focus } = await render(t);
  const text = (i) => all(".counsel-clause p")[i].textContent;
  assert.equal(all("del").length, 4);
  assert.equal(all("ins").length, 4);
  await click("Accept");
  assert.equal(focus(), "Fees and payment");
  assert.match(text(0), /five \(5\)/);
  assert.doesNotMatch(text(0), /ten \(10\)/);
  await click("Reject");
  assert.match(text(1), /30 days/);
  assert.doesNotMatch(text(1), /14 days/);
  await click("Original");
  assert.equal(all("del,ins,.counsel-actions").length, 0);
  assert.match(text(0), /ten \(10\)/);
  await click("Revised");
  assert.match(text(1), /14 days/);
  await click("Redline");
  assert.equal(all("del").length, 2);
  assert.match(text(0), /five \(5\)/);
  assert.match(text(1), /30 days/);
  await click("Undo");
  assert.equal(focus(), "Fees and payment");
  assert.equal(all("del").length, 3);
  await click("Undo");
  assert.equal(all("del").length, 4);
  assert.ok(all(".counsel-undo")[0].disabled);
});

test("wrap through pending changes, skip resolved clauses and recover from an empty queue", async (t) => {
  const { click, focus, all } = await render(t);
  await click("Previous pending change");
  assert.equal(focus(), "Term and termination");
  await click("Accept");
  assert.equal(focus(), "Fees and payment");
  await click("Next pending change");
  assert.equal(focus(), "Intellectual property");
  await click("Next pending change");
  assert.equal(focus(), "Term and termination");
  await click("Next pending change");
  assert.equal(focus(), "Fees and payment");
  for (let i = 0; i < 3; i++) await click("Reject");
  assert.equal(all('[role="status"]')[0].textContent, "Reviewed");
  assert.equal(all(".counsel-actions,.counsel-navigation button").length, 0);
  await click("Undo");
  assert.equal(all("ins").length, 1);
  assert.equal(all(".counsel-navigation button").length, 2);
  await click("Outline");
  assert.equal(all(".counsel-sidebar").length, 0);
  const [select] = all("select");
  await act(() => {
    select.value = "4";
    select.dispatchEvent(new window.Event("change", { bubbles: true }));
  });

  assert.equal(focus(), "Liability");
});
