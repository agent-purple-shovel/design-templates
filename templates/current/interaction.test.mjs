import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import {
  forecast,
  initialPlan,
  withTarget,
  limit,
  start,
} from "./src/model.ts";

import { registerHooks } from "node:module";
// jsdom checks the controls. Vite handles the stylesheet in the preview.
const css = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/current/src/current.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
css.deregister();
test("cash reconciles after one-off spending and receipts, with actuals protected", () => {
  const base = initialPlan(0);
  const adjusted = withTarget(withTarget(base, 6, 367250), 7, 360250);
  const rows = forecast(adjusted);
  assert.deepEqual(rows.slice(0, start), forecast(base).slice(0, start));
  assert.equal(rows[6].expenses, 122000);
  assert.equal(rows[7].receipts, 116000);
  assert.equal(rows[11].balance, 484250);
  for (const [i, row] of rows.entries()) {
    if (i > 0) assert.equal(row.opening, rows[i - 1].balance);
    assert.equal(row.balance, row.opening + row.receipts - row.expenses);
  }
  for (const [index, target] of [
    [5, 0],
    [6, 387250 + limit + 1],
    [7, NaN],
    [8, 432250.5],
    [12, 0],
  ])
    assert.equal(withTarget(base, index, target), base);
});

test("edit and compare independent scenarios, reject invalid input and reset", async (t) => {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(window.HTMLDialogElement.prototype, {
    showModal() {
      this.open = true;
    },
    close() {
      this.open = false;
    },
  });
  Object.assign(globalThis, {
    window,
    document,
    FormData: window.FormData,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const { createRoot } = await import("react-dom/client");
  const root = createRoot(document.querySelector("#root"));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  const find = (selector) => document.querySelector(selector);
  const amount = () => find(".current-amount").textContent;
  const click = async (name) =>
    act(() =>
      [...document.querySelectorAll("button")]
        .find((b) => b.textContent === name)
        .click(),
    );
  const choose = async (name, i) =>
    act(() => {
      const input = find('select[aria-label="' + name + '"]');
      input.value = i;
      input.dispatchEvent(new window.Event("change", { bubbles: true }));
    });
  await act(() => root.render(createElement(App)));
  assert.equal(amount(), "$494,250");
  const point = find(".current-dot");
  point.setPointerCapture = () => {};
  Object.defineProperty(find(".current-plot"), "clientHeight", { value: 445 });
  const pointer = async (type, clientY) =>
    act(() => {
      point.dispatchEvent(
        new window.PointerEvent(type, {
          clientY,
          pointerId: 1,
          isPrimary: true,
          bubbles: true,
        }),
      );
    });
  await pointer("pointerdown", 100);
  await pointer("pointermove", 120);
  assert.equal(amount(), "$474,250");
  await pointer("pointercancel", 120);
  assert.equal(amount(), "$494,250");
  await click("Cash in");
  assert.match(find("table").textContent, /Other receipts/);
  await act(() => {
    find(".current-dot").dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true }),
    );
  });
  assert.equal(amount(), "$495,250");
  await act(() => find(".current-dot").click());
  const target = find("input[name=target]");
  target.value = "900000";
  await click("Apply");
  assert.match(find("[role=alert]").textContent, /whole number/);
  assert.equal(amount(), "$495,250");
  target.value = "400000";
  await click("Apply");
  assert.equal(amount(), "$507,000");
  assert.equal(find(".current-total td:last-child").textContent, "$507,000");
  await click("Assumptions");
  const field = find("[name=pipeline]");
  for (const invalid of ["", "-1", "101", "25.5"]) {
    field.value = invalid;
    await click("Apply");
    assert.match(find("[role=alert]").textContent, /Project fees/);
    assert.equal(amount(), "$507,000");
  }
  field.value = "70";
  await click("Apply");
  assert.equal(amount(), "$463,000");
  await click("Compare");
  await choose("Compare with", 2);
  const delta = find("tbody tr:last-child td:last-child").textContent;
  await choose("Scenario", 2);
  assert.equal(find('[aria-label="Compare with"]').value, "0");
  assert.notEqual(amount(), "$463,000");
  assert.equal(
    find("tbody tr:last-child td:last-child").textContent,
    delta.replace("+", "-"),
  );
  await choose("Scenario", 0);
  assert.equal(amount(), "$463,000");
  await click("Reset scenario");
  assert.equal(amount(), "$494,250");
  await click("Compare");
  assert.equal(find(".current-benchmark"), null);
});
