import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import App from "./src/App.tsx";
test("assign remaining stops and return to full run sheet", async () => {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const root = createRoot(document.querySelector("#root"));
  await act(() => root.render(createElement(App)));
  await act(() => document.querySelector("button").click());
  assert.equal(document.querySelectorAll("select").length, 2);
  for (const select of document.querySelectorAll("select")) {
    select.value = "Sam";
    await act(() => {
      select.dispatchEvent(new window.Event("change", { bubbles: true }));
    });
  }
  assert.equal(document.querySelectorAll("select").length, 0);
  await act(() => document.querySelectorAll("button")[1].click());
  assert.deepEqual(
    Array.from(document.querySelectorAll("select"), (s) => s.value),
    ["Sam", "Nico", "Sam", "Ada"],
  );
  await act(() => root.unmount());
  window.close();
});
