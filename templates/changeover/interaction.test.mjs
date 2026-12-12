import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import Schedule from "./src/Schedule.tsx";
import { acts } from "./src/programme.ts";

async function render(t, props = {}) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const root = createRoot(document.querySelector("#root"));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  await act(() =>
    root.render(createElement(Schedule, { programme: acts, ...props })),
  );
  const find = (name) =>
    Array.from(document.querySelectorAll("button")).find((el) =>
      (el.getAttribute("aria-label") || el.textContent).includes(name),
    );
  const click = async (name) => {
    const button = find(name);
    assert.ok(button && !button.disabled, name);
    await act(() => button.click());
  };
  return {
    document,
    click,
    find,
    run: () => document.querySelector("ol").textContent,
    alert: () => document.querySelector('[role="alert"]'),
  };
}
for (const reverse of [false, true]) {
  test(`Quarry to Baths, ${reverse ? "later" : "earlier"} set selected first`, async (t) => {
    const { document, click, find, run, alert } = await render(t);
    const [a, b] = reverse
      ? ["Vex Relay", "Static Bloom"]
      : ["Static Bloom", "Vex Relay"];
    await click(a);
    await click(b);
    assert.equal(document.activeElement, alert());
    assert.match(alert().textContent, /12 min walk → arrive 20:22/);
    assert.match(find("Vex Relay").textContent, /7 min missed/);
    assert.equal(document.querySelector(".loss").style.width, "14%");
    await click("Undo");
    assert.equal(alert(), null);
    assert.equal(document.activeElement, find(b));
    assert.doesNotMatch(run(), new RegExp(b));
    await click(b);
    await click("Keep late arrival");
    assert.equal(alert(), null);
    assert.match(
      run(),
      /Static Bloom12 min walk.*Vex RelayArrive 20:22 · 7 min missed/,
    );
    await click("Undo");
    await click("Replace Static Bloom");
    assert.equal(alert(), null);
    assert.match(run(), /Vex Relay/);
    assert.doesNotMatch(run(), /missed|Static Bloom/);
    assert.equal(find("Static Bloom").getAttribute("aria-pressed"), "false");
    assert.equal(document.querySelector(".loss"), null);
  });
  test(`rescheduled act at exact arrival, reversed = ${reverse}`, async (t) => {
    const programme = acts.map((set) =>
      set.id === "v"
        ? { ...set, name: "Midnight Ferries", start: "20:22" }
        : set,
    );
    const { click, find, run, alert, document } = await render(t, {
      programme,
    });
    const [a, b] = reverse
      ? ["Midnight Ferries", "Static Bloom"]
      : ["Static Bloom", "Midnight Ferries"];
    await click(a);
    await click(b);
    assert.equal(alert(), null);
    assert.match(run(), /Static Bloom12 min walk20:22.*Midnight Ferries/);
    assert.doesNotMatch(run(), /missed/);
    assert.equal(document.querySelector(".loss"), null);
    assert.ok(
      Math.abs(
        parseFloat(find("Midnight Ferries").style.width) - (100 * 43) / 240,
      ) < 0.001,
    );
  });
}
test("remove every pick, reject an impossible transfer and restore the run", async (t) => {
  const { click, find, run, alert, document } = await render(t);
  await click("Remove Foil Union");
  await click("Remove Pale Axis");
  assert.match(document.body.textContent, /Your run is empty/);
  await click("Hot Signal");
  await click("Pale Axis");
  assert.match(alert().textContent, /Miss the whole set/);
  assert.equal(find("Keep late arrival"), undefined);
  await click("Undo");
  assert.doesNotMatch(run(), /Pale Axis/);
});
