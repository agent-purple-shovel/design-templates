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

async function setup(t) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
    requestAnimationFrame: (callback) => callback(0),
  });
  const { createRoot } = await import("react-dom/client");
  const root = createRoot(document.querySelector("#root"));
  await act(() => root.render(createElement(App)));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  const get = (selector) => document.querySelector(selector);
  const click = async (selector) => act(() => get(selector).click());
  const type = async (selector, value) =>
    act(() => {
      const control = get(selector);
      Object.getOwnPropertyDescriptor(
        Object.getPrototypeOf(control),
        "value",
      ).set.call(control, value);
      control.dispatchEvent(new window.Event("input", { bubbles: true }));
    });
  return { get, click, type, window };
}

test("inspect history, edit a suggestion, send locally and reopen from Resolved", async (t) => {
  const { get, click, type, window } = await setup(t);
  assert.match(get("textarea").value, /#4821/);
  await click('[aria-label="View customer details"]');
  assert.equal(get("main").dataset.page, "profile");
  await click(".relay-section:last-child summary");
  assert.match(
    get(".relay-section:last-child details[open] p").textContent,
    /Butter yellow/,
  );
  await click('[aria-label="Back to conversation"]');
  await type("textarea", "Thanks Olivia, I’ll check with the warehouse.");
  await act(() => {
    get("textarea").dispatchEvent(
      new window.KeyboardEvent("keydown", {
        key: "Enter",
        ctrlKey: true,
        bubbles: true,
      }),
    );
  });
  assert.match(get(".relay-message:last-child p").textContent, /warehouse/);
  assert.match(get(".relay-row .relay-preview").textContent, /warehouse/);
  assert.equal(get("textarea").value, "");
  await click(".relay-resolve");
  assert.equal(get("textarea"), null);
  assert.doesNotMatch(get(".relay-rows").textContent, /Olivia/);
  await click("nav button:last-child");
  await click(".relay-row");
  assert.match(get(".relay-log").textContent, /warehouse/);
  await click(".relay-resolve");
  assert.ok(get("textarea"));
  await click("nav button:first-child");
  assert.match(get(".relay-rows").textContent, /Olivia/);
});

test("empty drafts cannot send, restore works and conversations keep separate drafts", async (t) => {
  const { get, click, type, window } = await setup(t);
  const suggestion = get("textarea").value;
  await click('[aria-label="Dismiss suggestion"]');
  assert.equal(get("textarea").value, "");
  await type("textarea", "  ");
  assert.equal(get(".relay-send").disabled, true);
  await act(() => {
    get("form").dispatchEvent(
      new window.Event("submit", { bubbles: true, cancelable: true }),
    );
  });
  assert.equal(get(".relay-log").childElementCount, 4);
  await click(".relay-suggestion button");
  assert.equal(get("textarea").value, suggestion);
  await type("textarea", "Olivia only");
  await click(".relay-back");
  await click(".relay-row:nth-child(2)");
  assert.match(get("textarea").value, /Noah/);
  await click(".relay-row");
  assert.equal(get("textarea").value, "Olivia only");
  await click(".relay-send");
  assert.equal(get(".relay-message:last-child p").textContent, "Olivia only");
});

test("filter unread, mark read on opening, recover from no matches and remove a star", async (t) => {
  const { get, click, type } = await setup(t);
  await click('[aria-label="Unread only"]');
  assert.equal(get(".relay-listTitle span").textContent, "3");
  await click(".relay-row");
  assert.equal(get(".relay-listTitle span").textContent, "2");
  await type("input", "unmatched");
  assert.match(get(".relay-empty").textContent, /No matching/);
  await click(".relay-empty button");
  await type("input", "#4821");
  assert.equal(get(".relay-listTitle span").textContent, "1");
  await click(".relay-row");
  await click(".relay-star");
  await click("nav button:nth-child(2)");
  assert.match(get(".relay-rows").textContent, /Olivia/);
  await click(".relay-star");
  assert.doesNotMatch(get(".relay-rows").textContent, /Olivia/);
});
