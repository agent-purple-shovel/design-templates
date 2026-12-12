import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";

const css = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/tempo/src/tempo.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
css.deregister();

async function mount(t) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const { createRoot } = await import("react-dom/client");
  const root = createRoot(document.getElementById("root"));
  await act(() => root.render(createElement(App)));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  const get = (selector) => document.querySelector(selector);
  const click = async (name) => {
    const button = [...document.querySelectorAll("button")].find(
      (el) => (el.getAttribute("aria-label") ?? el.textContent).trim() === name,
    );
    assert.ok(button, "Missing " + name);
    await act(() => button.click());
  };
  const fill = async (selector, value) => {
    const input = get(selector);
    const set = Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value",
    ).set;
    await act(() => {
      set.call(input, value);
      input.dispatchEvent(new window.Event("input", { bubbles: true }));
    });
  };
  return { click, get, fill };
}

test("build a workout, reject empty and invalid logs, correct a set and undo", async (t) => {
  const { get, click, fill } = await mount(t);
  const volume = () =>
    Number(get(".tempo-stat strong").textContent.replaceAll(",", ""));
  const start = volume();
  await click("Build workout");
  await fill("input[maxlength]", "Quick lift");
  await click("Start workout");
  assert.match(get("[role=alert]").textContent, /Add an exercise/);
  await click("Bench press");
  await click("Remove set from Bench press");
  await click("Start workout");
  await click("Complete session");
  assert.match(get("[role=alert]").textContent, /Tick at least/);
  await click("Log Bench press set 1");
  const reps = '[aria-label="Bench press set 1 reps"]';
  await fill(reps, "0");
  await click("Complete session");
  assert.match(get("[role=alert]").textContent, /whole reps/);
  await fill(reps, "5");
  await fill('[aria-label="Bench press set 1 kg"]', "62.5");
  await click("Complete session");
  assert.equal(volume(), start + 312.5);
  assert.match(get(".tempo-entry").textContent, /Quick lift.*1 set312.5 kg/);
  await act(() => get(".tempo-entry").click());
  await fill(reps, "6");
  await click("Save changes");
  assert.equal(volume(), start + 375);
  await click("Undo");
  assert.equal(volume(), start + 312.5);
  await click("Progress");
  await click("4 weeks");
  await click("Reps");
  assert.equal(document.querySelectorAll(".tempo-plot button").length, 4);
  await act(() => get(".tempo-plot button").click());
  assert.match(get(".tempo-chart p").textContent, /Week of/);
});
test("planning a rest day does not add completed volume", async (t) => {
  const { click, get, fill } = await mount(t);
  const start = get(".tempo-stat strong").textContent;
  await act(() => document.querySelectorAll(".tempo-days button")[4].click());
  await click("Plan workout");
  await fill("input[maxlength]", "Friday legs");
  await click("Back squat");
  await click("Save workout");
  assert.equal(get(".tempo-hero h2").textContent, "Friday legs");
  assert.equal(get(".tempo-stat strong").textContent, start);
  await click("Undo");
  assert.equal(get(".tempo-hero h2").textContent, "Rest day");
});
