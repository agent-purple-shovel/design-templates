import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { registerHooks } from "node:module";
// jsdom checks the controls. Vite handles the stylesheet in the preview.
const css = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/hold-the-house/src/house.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
css.deregister();

async function mount(t, props = {}) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const get = (selector) => document.querySelector(selector);
  const root = createRoot(get("#root"));
  await act(() => root.render(createElement(App, props)));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  return {
    get,
    click: (selector) => act(() => get(selector).click()),
    choose: async (selector, index) => {
      const control = get(selector);
      control.selectedIndex = index;
      await act(() => {
        control.dispatchEvent(new window.Event("change", { bubbles: true }));
      });
    },
  };
}

test("consecutive singles across the aisle require consent, even after release", async (t) => {
  const { get, click, choose } = await mount(t);
  await choose("#performance", 1);
  assert.match(get("main").textContent, /No adjacent seats/);
  assert.match(get("h3").textContent, /C5.*C6/);
  assert.equal(get("#hold").disabled, true);
  await click("#consent");
  await click("#hold");
  assert.equal(get('[data-seat="C5"]').getAttribute("data-state"), "held");
  await click("#hold");
  assert.equal(get("#hold").disabled, true);
  assert.equal(get('[data-seat="C5"]').getAttribute("data-state"), "selected");
});

test("compare the rail with clear stalls, hold and restore both seats", async (t) => {
  const { get, click } = await mount(t);
  assert.equal(get(".total").textContent, "$96");
  assert.ok(get("[data-rail]"));
  await click('[data-seat="C9"]');
  assert.match(get("h3").textContent, /C9 & C10/);
  assert.equal(get("[data-rail]"), null);
  assert.equal(get(".total").textContent, "$168");
  await click("#hold");
  for (const id of ["C9", "C10"]) {
    const seat = get('[data-seat="' + id + '"]');
    assert.equal(seat.dataset.state, "held");
    assert.equal(seat.disabled, true);
  }
  assert.equal(get("#performance").disabled, true);
  await click("#hold");
  await click(".offer");
  assert.ok(get("[data-rail]"));
  assert.equal(get(".total").textContent, "$96");
  for (const id of ["C9", "C10"]) {
    const seat = get('[data-seat="' + id + '"]');
    assert.equal(seat.dataset.state, "clear");
    assert.equal(seat.disabled, false);
  }
});

test("a replacement production can recover from a sold-out performance", async (t) => {
  const { get, choose, click } = await mount(t, {
    shows: [
      { title: "Winter Birds", date: "Sun 1 Nov", open: ["D6", "D7"] },
      { title: "Winter Birds", date: "Mon 2 Nov", open: [] },
    ],
  });
  assert.equal(get("h1").textContent, "Winter Birds");
  assert.equal(get(".total").textContent, "$152");
  await choose("#performance", 1);
  assert.match(get("#selection").textContent, /No seats left/);
  assert.equal(get("#hold"), null);
  await click(".offer");
  assert.match(get("h3").textContent, /D6 & D7/);
});
test("choosing a different split pair clears consent and updates the total", async (t) => {
  const { get, choose, click } = await mount(t, {
    shows: [{ title: "Night", date: "Sun", open: ["C5", "C6", "F3"] }],
  });
  await click("#consent");
  await choose('[aria-label="All pairs"]', 1);
  assert.equal(get("#consent").checked, false);
  assert.equal(get("#hold").disabled, true);
  assert.equal(get(".total").textContent, "$132");
  assert.ok(get("[data-rail]"));
});

test("the last listed pair stays selected through a locked hold and release", async (t) => {
  const { get, choose, click } = await mount(t);
  const menu = 'select[aria-label="All pairs"]';
  const last = get(menu).options.length - 1;
  assert.ok(last > 5);
  assert.equal(
    get(menu).options[last].textContent,
    "G2 & G3 · $124\nDress circle · Clear view",
  );
  await choose(menu, last);
  assert.equal(get("h3").textContent, "View from G2 & G3");
  assert.equal(get(".total").textContent, "$124");
  assert.equal(get("[data-rail]"), null);
  await click("#hold");
  assert.equal(get(menu), null);
  assert.ok(get("#performance").disabled);
  await click("#hold");
  assert.equal(get(menu).selectedIndex, last);
  assert.equal(get("#performance").disabled, false);
  await choose("#performance", 1);
  assert.equal(get("#hold").disabled, true);
  assert.equal(get("#consent").checked, false);
});
