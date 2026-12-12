import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { initial, conflict, opening, today } from "./src/diary.ts";

const hooks = registerHooks({
  load(url, context, next) {
    return url.endsWith(".css")
      ? { format: "module", shortCircuit: true, source: "" }
      : next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
hooks.deregister();

test("all fixtures fit and conflicts include patient, practitioner, breaks and closing time", () => {
  for (const v of initial) assert.equal(conflict(v, initial), "");
  const visit = initial.find((v) => v.day === today && v.patient === 0);
  const candidate = { ...visit, id: -1 };
  assert.match(
    conflict({ ...candidate, staff: 1 }, [visit]),
    /Amelia Brooks is booked/,
  );
  assert.match(
    conflict({ ...candidate, patient: 1 }, [visit]),
    /Dr Maya Chen is booked/,
  );
  assert.equal(opening(candidate, [visit]), 525);
  assert.match(conflict({ ...candidate, start: 735 }, []), /Lunch/);
  assert.match(conflict({ ...candidate, start: 1065 }, []), /hours/);
  assert.equal(opening({ ...candidate, start: 1065 }, []), undefined);
});

async function mount(t) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  window.HTMLDialogElement.prototype.showModal ??= function () {
    this.open = true;
  };
  window.HTMLDialogElement.prototype.close ??= function () {
    this.open = false;
  };
  const { createRoot } = await import("react-dom/client");
  const get = (s) => document.querySelector(s);
  const root = createRoot(get("#root"));
  await act(() => root.render(createElement(App)));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  const click = async (selector) => act(() => get(selector).click());
  return { window, get, click };
}

test("reject a conflicting drop, accept an alternative, undo, then drag to another lane", async (t) => {
  const { get, window, click } = await mount(t);
  const source = '.pulse-event[aria-label^="Jack Lewis"]';
  async function drop(start) {
    const lane = get(".pulse-lane");
    lane.getBoundingClientRect = () => ({ top: 0, height: 1440 });
    const fire = (el, type) => {
      const e = new window.MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        clientY: (start - 480) * 2.4 + 5,
      });
      Object.defineProperty(e, "dataTransfer", { value: { setData() {} } });
      el.dispatchEvent(e);
    };
    await act(() => fire(get(source), "dragstart"));
    await act(() => fire(lane, "dragover"));
    await act(() => fire(lane, "drop"));
  }
  await drop(480);
  assert.match(get("[role=alert]").textContent, /Maya Chen is booked/);
  assert.ok(get("form .pulse-primary").disabled);
  assert.match(get(source).ariaLabel, /James Ellis/);
  await click("[role=alert] button");
  await click("form .pulse-primary");
  assert.match(get(source).ariaLabel, /8:45.*Maya Chen/);
  await click(".pulse-toast button");
  assert.match(get(source).ariaLabel, /10:00.*James Ellis/);
  await drop(600);
  assert.match(get(source).ariaLabel, /10:00.*Maya Chen/);
});

test("book from waitlist, inspect record, cancel and restore", async (t) => {
  const { click, get } = await mount(t);
  await click(".pulse-nav button:nth-of-type(3)");
  await click(".pulse-result .pulse-link");
  await click("form .pulse-primary");
  const booking = '.pulse-event[aria-label^="Emma Young"]';
  assert.ok(get(booking));
  assert.equal(get(".pulse-nav button:nth-of-type(3) span").textContent, "2");
  await click(booking);
  await click(".pulse-history");
  assert.match(get("dialog").textContent, /Emma Young.*Fictional record/);
  await click("[aria-label=Back]");
  await click(".pulse-cancel");
  assert.equal(get(booking), null);
  await click(".pulse-toast button");
  assert.ok(get(booking));
});

test("filter practitioners, navigate to an empty day and reset", async (t) => {
  const { click, get } = await mount(t);
  await click(".pulse-options button");
  assert.match(get(".pulse-person").textContent, /James Ellis/);
  await click('[aria-label="Agenda"]');
  await click('[aria-label="Next month"]');
  await click('[aria-label*="12 August"]');
  assert.match(get(".pulse-agenda").textContent, /No appointments/);
  await click(".pulse-current");
  assert.match(get(".pulse-person").textContent, /Maya Chen/);
});
