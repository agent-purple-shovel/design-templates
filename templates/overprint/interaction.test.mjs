import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { inks, papers } from "./src/shop.ts";

// Vite handles the stylesheet in the preview. Node only needs the components.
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
  const root = createRoot(document.querySelector("#root"));
  await act(() => root.render(createElement(App)));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  const get = (selector) => document.querySelector(selector);
  const dialog = get("dialog");
  // jsdom lacks native modal methods. Browser checks cover focus and Escape.
  dialog.showModal = () => {
    dialog.open = true;
  };
  dialog.close = () => {
    dialog.open = false;
  };
  const button = (name) =>
    [...document.querySelectorAll("button")].find((b) =>
      (b.getAttribute("aria-label") || b.textContent).startsWith(name),
    );
  const click = (name) => act(() => button(name).click());
  const select = (index, value) =>
    act(() => {
      const field = document.querySelectorAll("select")[index];
      field.value = value;
      field.dispatchEvent(new window.Event("change", { bubbles: true }));
    });
  const colours = (scope = "figure") =>
    [...document.querySelectorAll(scope + " svg > g")].map((g) =>
      g.getAttribute("color"),
    );
  return { get, dialog, button, click, select, colours };
}

test("proof separately, correct unavailable paper, and keep earlier runs unchanged", async (t) => {
  const { get, dialog, button, click, select, colours } = await render(t);
  const total = () => get("dd:last-child").textContent;
  assert.equal(total(), "$115.00");
  await click("Plate 2");
  assert.deepEqual(colours(), ["#fa3928"]);
  assert.equal(total(), "$115.00");
  await click("Plate 2");
  await click("Add run");
  assert.ok(dialog.open);
  await click("Configure next");
  assert.match(get("[role=status]").textContent, /450 sheets/);
  await click("Sage");
  assert.match(get("figure svg[role=img]").ariaLabel, /Sage/);
  assert.match(get("[role=status]").textContent, /Sold out/);
  assert.ok(button("Add run").disabled);
  await click("Add run");
  assert.equal(dialog.open, false);
  await click("Swap inks");
  assert.deepEqual(colours(), ["#194bef", "#fa3928"]);
  await select(0, "Pine");
  await click("Blush");
  await click("100");
  assert.match(get("[role=status]").textContent, /Only 75/);
  assert.ok(button("Add run").disabled);
  await click("25");
  assert.equal(total(), "$77.50");
  await click("Add run");
  assert.deepEqual(colours("article:first-of-type"), ["#fa3928", "#194bef"]);
  assert.match(get("article").textContent, /Butter/);
  assert.deepEqual(colours("article:last-of-type"), ["#008367", "#fa3928"]);
  assert.match(dialog.textContent, /192.50/);
  await click("Remove run 2");
  assert.match(get("[role=status]").textContent, /75 sheets/);
  assert.match(dialog.textContent, /115.00/);
});

test("replacement stock flows through proof, pricing, reservation and release", async (t) => {
  const original = papers[2];
  papers[2] = {
    name: "Apricot",
    colour: "#ffbb77",
    gsm: 215,
    sheets: 50,
    cents: 105,
  };
  t.after(() => {
    papers[2] = original;
  });
  const { click, get, button } = await render(t);
  await click("Apricot");
  assert.equal(
    get("figure svg[role=img]").style.backgroundColor,
    "rgb(255, 187, 119)",
  );
  assert.equal(get("dd:last-child").textContent, "$137.50");
  await click("Add run");
  assert.match(get("article").textContent, /Apricot · 215 gsm/);
  assert.ok(button("Add run").disabled);
  await click("Remove run");
  assert.equal(button("Add run").disabled, false);
});

test("both ink pickers pair names with swatches and follow plate reassignment", async (t) => {
  const { get, select, colours } = await render(t);
  const fields = [1, 2].map((n) => get(`select[aria-label="Plate ${n} ink"]`));
  for (const field of fields) {
    assert.deepEqual(
      [...field.options].map((option) => ({
        name: option.textContent,
        colour: option.style.getPropertyValue("--ink"),
      })),
      inks,
    );
  }
  await select(1, "Violet");
  await select(0, "Violet");
  assert.deepEqual(
    fields.map((field) => field.selectedOptions[0].value),
    ["Violet", "Vermilion"],
  );
  assert.deepEqual(colours(), ["#8135ca", "#fa3928"]);
});
