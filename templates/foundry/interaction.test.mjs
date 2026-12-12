import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import Console from "./src/Console.tsx";
import { initial, conflict } from "./src/plan.ts";

async function render(t) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  // JSDOM does not implement native dialog methods.
  window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  window.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  const root = createRoot(document.querySelector("#root"));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  await act(() => root.render(createElement(Console)));
  const find = (name) =>
    Array.from(document.querySelectorAll("button")).find((el) =>
      (el.getAttribute("aria-label") || el.textContent).includes(name),
    );
  const click = async (name) => {
    const el = find(name);
    assert.ok(el && !el.disabled, name);
    await act(() => el.click());
  };
  const change = async (start) => {
    const select = document.querySelector("select");
    select.value = String(start);
    await act(() =>
      select.dispatchEvent(new window.Event("change", { bubbles: true })),
    );
  };
  return { find, click, change, query: (s) => document.querySelector(s) };
}
test("inspect machines, reject service conflicts and protect existing work", async (t) => {
  const { find, click, change, query } = await render(t);
  await click("B-03");
  assert.equal(query("aside h2").textContent, "Punch press");
  assert.match(query("aside").textContent, /Service/);
  await click("Reschedule job");
  await change(210);
  assert.match(query("[role=alert]").textContent, /service until 09:45/);
  assert.ok(find("Save schedule").disabled);
  await click("Close");
  await click("Motor mounts");
  assert.equal(query("select"), null);
  assert.match(query("dialog").textContent, /In progress/);
  await click("Close");
  await click("Next machine");
  assert.equal(find("A-01").getAttribute("aria-pressed"), "true");
  await click("Pause animation");
  assert.equal(query("main").dataset.paused, "true");
  await click("Resume animation");
  assert.equal(query("main").dataset.paused, "false");
});
test("replan a job, update hourly throughput and undo the move", async (t) => {
  const { find, click, change, query } = await render(t);
  const output = () => query(".foundry-output strong").textContent;
  const chart = () => query("[role=img]").getAttribute("aria-label");
  assert.equal(output(), "826");
  const original = chart();
  await click("Reschedule job");
  assert.ok(find("Save schedule").disabled);
  await change(270);
  assert.match(query("[role=alert]").textContent, /Pivot arms/);
  assert.ok(find("Save schedule").disabled);
  assert.equal(chart(), original);
  await change(255);
  await click("Save schedule");
  assert.match(chart(), /10:00, 108 units/);
  assert.ok(find("Frame brackets, Line A, 10:15"));
  assert.equal(output(), "826");
  await click("Undo move");
  assert.equal(chart(), original);
  await click("Frame brackets");
  await change(450);
  assert.match(query("dialog").textContent, /next shift/);
  await click("Save schedule");
  assert.equal(output(), "682");
  assert.match(query(".foundry-next").textContent, /Pivot arms/);
  await click("Undo move");
  assert.equal(output(), "826");
  assert.ok(find("Frame brackets, Line A, 10:00"));
});
test("reject out-of-shift, off-grid, past and already started changes", () => {
  for (const time of [480, 244, 195, NaN])
    assert.ok(conflict(initial, initial[2], time));
  assert.ok(conflict(initial, initial[0], 450));
  assert.equal(conflict(initial, initial[2], 225), "");
});
