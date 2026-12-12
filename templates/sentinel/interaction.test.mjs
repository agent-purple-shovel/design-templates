import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { registerHooks } from "node:module";
const hook = registerHooks({
  load(url, context, next) {
    return url.endsWith("/sentinel/src/sentinel.css")
      ? { format: "module", source: "", shortCircuit: true }
      : next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
hook.deregister();

test("triage is reversible, requires an owner and stays with the selected host", async (t) => {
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
  await act(() => root.render(createElement(App)));
  const panel = () => document.querySelector("aside").textContent;
  const click = async (name) => {
    const target = [...document.querySelectorAll("button, [role=button]")].find(
      (el) => (el.getAttribute("aria-label") || el.textContent.trim()) === name,
    );
    assert.ok(target, name);
    await act(() =>
      target.dispatchEvent(new window.MouseEvent("click", { bubbles: true })),
    );
  };
  await click("db-02");
  assert.match(panel(), /No open incidents/);
  await click("api-01");
  const timeline = document.querySelectorAll("aside button[aria-expanded]")[1];
  assert.equal(timeline.getAttribute("aria-expanded"), "false");
  await act(() => timeline.click());
  assert.match(panel(), /relay-07/);
  await act(() => timeline.click());
  assert.doesNotMatch(panel(), /relay-07/);
  await click("Resolve incident");
  assert.equal(document.querySelectorAll("button.sentinel-row").length, 4);
  assert.match(panel(), /Assign an analyst/);
  await click("Correlate alerts");
  await click("Link alerts");
  assert.match(panel(), /Select at least two/);
  for (const el of [
    ...document.querySelectorAll("aside input[type=checkbox]"),
  ].slice(0, 2))
    await act(() => el.click());
  await click("Link alerts");
  assert.match(panel(), /2 alerts linked/);
  const select = document.querySelector("aside select");
  select.selectedIndex = 1;
  await act(() =>
    select.dispatchEvent(new window.Event("change", { bubbles: true })),
  );
  await click("Resolve incident");
  assert.match(panel(), /Resolved/);
  assert.equal(document.querySelectorAll("button.sentinel-row").length, 3);
  const filter = document.querySelector(
    "select[aria-label='Filter incidents']",
  );
  filter.value = "Resolved";
  await act(() =>
    filter.dispatchEvent(new window.Event("change", { bubbles: true })),
  );
  assert.equal(document.querySelectorAll("button.sentinel-row").length, 1);
  assert.match(
    document.querySelector("button.sentinel-row").textContent,
    /api-01/,
  );

  await click("db-02");
  assert.doesNotMatch(panel(), /alerts linked/);
  await click("api-01");
  await click("Reopen incident");
  assert.match(panel(), /Reopened/);
  assert.match(
    document.querySelector(".sentinel-queue").textContent,
    /No resolved incidents/,
  );
  await click("View all");
  assert.equal(document.querySelectorAll("button.sentinel-row").length, 4);
  await click("Pause simulation");
  await click("Resume simulation");
});
