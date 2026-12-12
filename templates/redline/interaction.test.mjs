import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { registerHooks } from "node:module";
// Vite handles the stylesheet in Studio. Node only needs the component.
const hook = registerHooks({
  load(url, context, next) {
    return url.endsWith(".css")
      ? { format: "module", source: "", shortCircuit: true }
      : next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
hook.deregister();
import {
  frame,
  splits,
  duration,
  locationAt,
  lengthMetres,
  stamp,
} from "./src/lap.ts";

test("closed lap clamps seeks and cuts cameras at known points", () => {
  assert.equal(frame(-1, 0).time, 0);
  assert.deepEqual(frame(99, 0), frame(duration, 0));
  assert.deepEqual(locationAt(0), locationAt(lengthMetres));
  assert.deepEqual(
    [0, 6, 17, 24].map((t) => frame(t, 0).camera),
    [1, 2, 3, 1],
  );
  assert.equal(frame(17, 2).camera, 2);
  assert.equal(frame(splits[1] - 0.01, 0).sector, 0);
  assert.equal(frame(splits[1], 0).sector, 1);
  assert.equal(frame(splits[2], 0).sector, 2);
  assert.equal(stamp(59.9999), "01:00.000");
});

test("play, pause, compare, scrub to finish and replay without canvas", async (t) => {
  const { window } = new JSDOM('<div id="redline-test"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const callbacks = new Map();
  let serial = 0;
  window.requestAnimationFrame = (fn) => {
    callbacks.set(++serial, fn);
    return serial;
  };
  window.cancelAnimationFrame = (id) => callbacks.delete(id);
  async function tick(time) {
    assert.equal(callbacks.size, 1);
    const [id, fn] = callbacks.entries().next().value;
    callbacks.delete(id);
    await act(() => fn(time));
  }
  let change;
  let reduced = false;
  window.matchMedia = () => ({
    matches: reduced,
    addEventListener: (_, fn) => (change = fn),
    removeEventListener: (_, fn) => {
      if (change === fn) change = null;
    },
  });
  const root = createRoot(document.querySelector("#redline-test"));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
    assert.equal(change, null);
    assert.equal(callbacks.size, 0);
  });
  await act(() => root.render(createElement(App)));
  const find = (s) => document.querySelector(s);
  const click = (s) => act(() => find(s).click());
  const range = find("input");
  await click('[aria-label="Play lap"]');
  await tick(0);
  await tick(7000);
  assert.ok(find(".redline-rear"));
  await click('[aria-label="Pause"]');
  assert.equal(callbacks.size, 0);
  assert.equal(range.value, "7");
  await click(".redline-nav button:last-child");
  assert.match(find("dialog").textContent, /−0\.400/);
  await click("tbody tr:nth-child(3) button");
  assert.equal(find("dialog"), null);
  assert.equal(range.value, "59.78");
  assert.match(find("[aria-current=true]").textContent, /S3/);
  await act(() => {
    Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value",
    ).set.call(range, range.max);
    range.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
  await click('[aria-label="Replay lap"]');
  assert.equal(range.value, "0");
  await tick(0);
  await tick(90000);
  assert.equal(range.value, range.max);
  assert.equal(callbacks.size, 0);
  await click('[aria-label="Reset lap"]');
  await click(".redline-nav button:first-child");
  assert.match(find(".redline-nav").textContent, /Trackside/);
  await act(() => {
    reduced = true;
    change();
  });
  assert.equal(find('[aria-label^="Change camera"]'), null);
  await click('[aria-label="Play lap"]');
  await tick(0);
  await tick(12000);
  assert.ok(find(".redline-car"));
  assert.equal(range.value, "12");
});
