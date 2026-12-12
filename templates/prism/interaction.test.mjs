import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { initial, records, explore, format } from "./src/model.ts";

const css = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/prism/src/prism.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
css.deregister();

test("points and summaries use the filtered ledger for each aggregation", () => {
  const rows = records.filter(
    (row) => row.Region === "Victoria" && row.Device === "Mobile",
  );
  const subset = rows.filter(
    (row) => row.Channel === "Email" && row.Month === "Apr",
  );
  assert.equal(subset.length, 1);
  for (const aggregate of ["Sum", "Average", "Maximum"]) {
    const result = explore({
      ...initial,
      y: "Orders",
      aggregate,
      filters: { Region: ["Victoria"], Device: ["Mobile"] },
    });
    const nums = rows.map((row) => row.Orders);
    const sum = nums.reduce((a, b) => a + b, 0);
    assert.equal(
      result.total,
      aggregate === "Sum"
        ? sum
        : aggregate === "Average"
          ? sum / nums.length
          : Math.max(...nums),
    );
    assert.equal(
      result.series.find((s) => s.name === "Email").points[3],
      subset[0].Orders,
    );
  }
});

test("drag, inspect, regroup, filter, recover and undo without corrupting the chart", async (t) => {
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
  const click = async (selector) => act(() => find(selector).click());
  const byName = (name) => click('[aria-label="' + name + '"]');
  const choose = async (scope, text) =>
    act(() =>
      [...document.querySelectorAll(scope + " button")]
        .find((button) => button.textContent === text)
        .click(),
    );
  const drag = async (name, slot) => {
    const source = [...document.querySelectorAll("[draggable=true]")].find(
      (b) => b.textContent === name,
    );
    const event = new window.Event("dragstart", { bubbles: true });
    event.dataTransfer = { setData() {} };
    await act(() => {
      source.dispatchEvent(event);
    });
    await act(() => {
      find('[data-slot="' + slot + '"]').dispatchEvent(
        new window.Event("drop", { bubbles: true }),
      );
    });
  };
  const path = () => find(".prism-plot path").getAttribute("d");
  const before = path();
  await drag("Channel", "Y axis");
  assert.match(find("[role=alert]").textContent, /measure/);
  assert.equal(path(), before);
  assert.ok(find("[aria-label=Undo]").disabled);
  await drag("Orders", "Y axis");
  assert.notEqual(path(), before);
  await byName("Bar chart");
  assert.equal(document.querySelectorAll(".prism-plot rect").length, 60);
  await choose(".prism-toolbar", "Filters");
  await choose("dialog", "Mobile");
  await choose("dialog", "Apply filters");
  const filtered = records.filter((r) => r.Device !== "Mobile");
  const sum = (rows) => rows.reduce((n, r) => n + r.Orders, 0);
  assert.equal(
    find(".prism-overview strong").textContent,
    format("Orders", sum(filtered)),
  );
  // Selecting the last missing value removes the filter entirely.
  await click(".prism-toolbar > button:last-child");
  await choose("dialog", "Mobile");
  await choose("dialog", "Apply filters");
  assert.equal(find(".prism-applied"), null);
  assert.equal(
    find(".prism-overview strong").textContent,
    format("Orders", sum(records)),
  );
  await byName("Undo");
  await click(".prism-hit");
  assert.equal(
    find(".prism-tooltip b").textContent,
    format(
      "Orders",
      sum(filtered.filter((r) => r.Month === "Jan" && r.Channel === "Organic")),
    ),
  );
  await byName("Aggregation: Sum");
  await choose(".prism-menu", "Average");
  assert.equal(
    find(".prism-overview strong").textContent,
    format("Orders", sum(filtered) / filtered.length),
  );
  await byName("Area chart");
  assert.ok(find('[aria-label="Line chart"][aria-pressed=true]'));
  assert.match(find("[role=alert]").textContent, /Stacked areas/);
  await byName("X axis: Month");
  await choose(".prism-menu", "Region");
  assert.equal(document.querySelectorAll(".prism-hit").length, 4);
  await click(".prism-toolbar > button:last-child");
  await choose("dialog", "Desktop");
  await choose("dialog", "Tablet");
  await choose("dialog", "Apply filters");
  assert.ok(find(".prism-empty"));
  await choose(".prism-empty", "Clear filters");
  assert.ok(find(".prism-chart"));
  await byName("Undo");
  assert.ok(find(".prism-empty"));
  await byName("Redo");
  assert.ok(find(".prism-chart"));
});
