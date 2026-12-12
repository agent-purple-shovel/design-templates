import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import App from "./src/App.tsx";
import { regions } from "./src/incident.ts";
import { series, compare } from "./src/model.ts";

async function mount(t) {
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
  const one = (s) => document.querySelector(s);
  const all = (s) => Array.from(document.querySelectorAll(s));
  const click = (label) =>
    act(() => one('[aria-label="' + label + '"]').click());
  async function enter(start, end) {
    for (const [index, input] of all("input").entries()) {
      input.value = [start, end][index];
      await act(() => {
        input.dispatchEvent(new window.Event("input", { bubbles: true }));
      });
    }
    await click("Apply time window");
  }
  return { window, one, all, click, enter };
}

test("correct invalid times, investigate early failures, exclude and restore the selected region", async (t) => {
  const { one, all, click, enter } = await mount(t);
  const entries = () => all(".fl-log button");
  assert.equal(entries().length, 18);
  await enter("14:30", "14:24");
  assert.ok(one('[role="alert"]'));
  assert.equal(entries().length, 18);
  await enter("14:24", "14:30");
  assert.equal(one('[role="alert"]'), null);
  assert.deepEqual(
    all("tbody td:last-child").map((x) => x.textContent),
    ["0", "6", "0"],
  );
  assert.equal(entries().length, 6);
  assert.ok(entries().every((b) => b.textContent.includes("Frankfurt")));
  await act(() => entries()[0].click());
  assert.match(one(".fl-detail").textContent, /Before release/);
  assert.match(one(".fl-detail").textContent, /eu-central-1-2407/);
  assert.equal(all(".fl-tick[data-active=true]").length, 1);
  await click("Frankfurt");
  assert.equal(entries().length, 0);
  assert.equal(one(".fl-detail"), null);
  assert.equal(all("tbody tr").length, 2);
  assert.match(one("[role=status]").textContent, /No failures/);
  await click("Frankfurt");
  assert.equal(entries().length, 6);
  assert.equal(one("[aria-expanded=true]"), null);
  await click("Reset view");
  assert.equal(entries().length, 18);
});

test("reporting gap, partial coverage and measured zero stay distinct when stepping", async (t) => {
  const { one, click, enter } = await mount(t);
  await click("Virginia");
  await click("Frankfurt");
  assert.ok(one("[aria-label=Singapore]").disabled);
  await enter("14:12", "14:19");
  assert.match(one("tbody").textContent, /No data—/);
  assert.match(one("[role=status]").textContent, /No reporting/);
  await click("Next window");
  assert.equal(one("input").value, "14:19");
  assert.equal(one("tbody td:last-child").textContent, "0");
  assert.match(one("tbody").textContent, /ms/);
  await click("Previous window");
  assert.match(one("tbody").textContent, /No data/);
  await enter("14:10", "14:15");
  assert.match(one("tbody").textContent, /0\*/);
  await click("Reset view");
  assert.equal(one("tbody").rows.length, 3);
});

test("reverse brushing synchronises both time inputs and the log", async (t) => {
  const { one, all, window } = await mount(t);
  const plot = one(".fl-plot");
  plot.getBoundingClientRect = () => ({ left: 100, width: 600 });
  plot.setPointerCapture = () => {};
  for (const [type, clientX] of [
    ["pointerdown", 460],
    ["pointermove", 440],
    ["pointerup", 440],
  ]) {
    await act(() => {
      plot.dispatchEvent(
        new window.PointerEvent(type, {
          clientX,
          bubbles: true,
          isPrimary: true,
        }),
      );
    });
  }
  assert.deepEqual(
    all("input").map((e) => e.value),
    ["14:34", "14:36"],
  );
  assert.deepEqual(
    all("time").map((e) => e.textContent),
    ["14:34:09", "14:34:36", "14:35:43"],
  );
});

test("a replacement region drives its own peak, coverage and failure detail", () => {
  const trace = series({
    ...regions[0],
    name: "Osaka",
    code: "osaka",
    anchors: [
      [0, 20],
      [32, 1500],
      [60, 20],
    ],
    gap: [2, 4],
    failures: [
      ["03:00", 0, 1800],
      ["32:00", 2, 823],
      ["33:00", 1, 617],
    ],
  });
  assert.equal(compare(trace, [2, 4]).peak, null);
  const row = compare(trace, [32, 33]);
  assert.ok(row.peak > 1200);
  assert.equal(row.events.length, 1);
  assert.equal(row.events[0].region, "Osaka");
  assert.equal(row.events[0].duration, 823);
  assert.equal(row.events[0].status, 502);
});
