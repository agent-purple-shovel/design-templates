import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { fleet, position, canAssign, initial } from "./src/fleet.tsx";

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
  const find = (s) => document.querySelector(s);
  const { createRoot } = await import("react-dom/client");
  const root = createRoot(find("#root"));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  await act(() => root.render(createElement(App)));
  const click = async (label) => {
    const button = [...document.querySelectorAll("button")].find(
      (b) =>
        b.textContent.includes(label) ||
        b.title === label ||
        b.getAttribute("aria-label") === label,
    );
    assert.ok(button, label);
    await act(() => button.click());
  };
  return { find, click, window };
}

test("fleet filters, empty results, map selection and route tracking", async (t) => {
  const { find, click, window } = await render(t);
  await click("Offline");
  assert.match(find(".meridian-strip").textContent, /Ella Jones/);
  assert.equal(find(".meridian-flag"), null);
  const input = find("input");
  await act(() => {
    Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value",
    ).set.call(input, "Alex");
    input.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
  assert.match(find(".meridian-empty").textContent, /No vehicles found/);
  assert.equal(find(".meridian-pin"), null);
  await click("Clear filters");
  await click("Locate TRK-012");
  await click("View route");
  assert.match(find("ol").textContent, /Queen Victoria Market/);
  assert.equal(window.document.querySelectorAll(".meridian-pin").length, 1);
  await click("Track vehicle");
  const transform = () => find(".meridian-city g").getAttribute("transform");
  const before = transform();
  await act(() =>
    find(".meridian-map").dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
    ),
  );
  assert.notEqual(transform(), before);
  await click("All routes");
  await click("Bridge Road");
  assert.match(find("ol").textContent, /Swan Street/);
});

test("dispatch prevents conflicts and offline assignments, persists when switching tabs and can be reversed", async (t) => {
  const { click, find, window } = await render(t);
  await click("Dispatch");
  await click("Fitzroy North");
  const select = find("select");
  await act(() =>
    select.dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    ),
  );
  assert.ok(
    find(".meridian-open select"),
    "dismissing the picker keeps dispatch open",
  );
  assert.ok(find(".meridian-box .meridian-primary").disabled);
  for (const i of [0, 1, 7])
    assert.ok(select.querySelector(`option[value="${i}"]`).disabled);
  assert.equal(canAssign(initial, 0, 99), false);
  assert.equal(canAssign(initial, 0, 3), true);
  select.value = "2";
  await act(() =>
    select.dispatchEvent(new window.Event("change", { bubbles: true })),
  );
  await click("Confirm reassignment");
  assert.match(find(".meridian-row").textContent, /Noah Chen/);
  await click("Undo");
  assert.match(find(".meridian-row").textContent, /Alex Morgan/);
  await click("Fitzroy North");
  const next = find("select");
  next.value = "5";
  await act(() =>
    next.dispatchEvent(new window.Event("change", { bubbles: true })),
  );
  await click("Confirm reassignment");
  await click("Routes");
  await click("Dispatch");
  assert.match(find(".meridian-row").textContent, /Ruby Wilson/);
});

test("replay moves only vehicles in transit, ending at the recorded waypoint", () => {
  for (const v of fleet) {
    const start = position(v, 0),
      end = position(v, 60);
    assert.deepEqual([end.x, end.y], v.points[v.waypoint ?? 0]);
    assert.equal(start.x !== end.x || start.y !== end.y, v.speed > 0);
  }
});
