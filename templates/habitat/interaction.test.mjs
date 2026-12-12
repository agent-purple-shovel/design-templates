import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";

const css = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/habitat/src/habitat.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
css.deregister();

test("filter the map and cards, shortlist a pin, compare and undo", async (t) => {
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
      this.dispatchEvent(new window.Event("close"));
    },
  });
  const { createRoot } = await import("react-dom/client");
  const find = (s) => document.querySelector(s);
  const count = (s) => document.querySelectorAll(s).length;
  const click = async (selector) => act(() => find(selector).click());
  const button = async (text) =>
    act(() =>
      [...document.querySelectorAll("button")]
        .find((b) => b.textContent.startsWith(text))
        .click(),
    );
  const root = createRoot(find("#root"));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  await act(() => root.render(createElement(App)));
  assert.equal(count("article"), 10);
  await act(() => {
    const input = find("input");
    Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value",
    ).set.call(input, "clifton HILL");
    input.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
  assert.equal(count("article"), 2);
  const price = find('select[aria-label="Maximum price"]');
  const budget = async (cap) =>
    act(() => {
      price.value = [...price.options].find((o) => o.textContent === cap).value;
      price.dispatchEvent(new window.Event("change", { bubbles: true }));
    });
  await budget("Up to $1m");
  assert.equal(count(".habitat-pin"), 1);
  assert.match(find("article").textContent, /7 Arden Lane/);
  const details = find('[aria-label="Details for 7 Arden Lane"]');
  await act(() => details.focus());
  assert.equal(find("article").dataset.active, "true");
  assert.equal(find(".habitat-pin").dataset.active, "true");
  await act(() => details.blur());
  assert.equal(find("article").dataset.active, "false");
  assert.equal(find(".habitat-pin").dataset.active, "false");
  await click(".habitat-pin");
  assert.match(find("dialog[open]").textContent, /7 Arden Lane/);
  await click("dialog .habitat-save");
  await click(".habitat-close");
  assert.equal(
    find("article .habitat-save").getAttribute("aria-pressed"),
    "true",
  );
  await button("Compare");
  assert.equal(count("dialog thead .habitat-address"), 3);
  assert.match(find("dialog tbody").textContent, /975,000/);
  await click(".habitat-close");
  await budget("Up to $700k");
  assert.equal(count(".habitat-pin"), 0);
  assert.equal(count("article"), 0);
  assert.match(find(".habitat-empty").textContent, /No matches/);
  await button("Clear filters");
  assert.equal(count(".habitat-pin"), 10);
  await button("Shortlist");
  assert.equal(count("article"), 3);
  await click('[aria-label="Shortlist 7 Arden Lane"]');
  assert.equal(count("article"), 2);
  assert.equal(count('[aria-label="View 7 Arden Lane"]'), 0);
  await click(".habitat-save");
  await click(".habitat-save");
  assert.match(find(".habitat-empty").textContent, /shortlist is empty/);
  await button("Explore homes");
  assert.equal(count("article"), 10);
});
