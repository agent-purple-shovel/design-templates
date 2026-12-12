import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";

const hooks = registerHooks({
  load(url, context, next) {
    return url.endsWith("/statute/src/statute.css")
      ? { format: "module", shortCircuit: true, source: "" }
      : next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
hooks.deregister();

async function mount(t) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    FormData: window.FormData,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  // jsdom lacks modal presentation. Chromium verifies native focus and dismissal.
  window.HTMLDialogElement.prototype.showModal ??= function () {
    this.open = true;
  };
  window.HTMLDialogElement.prototype.close ??= function () {
    this.open = false;
  };
  const root = createRoot(document.querySelector("#root"));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  await act(() => root.render(createElement(App)));
  const all = (selector) => Array.from(document.querySelectorAll(selector));
  const button = (text) =>
    all(document.querySelector("dialog") ? "dialog button" : "button").find(
      (b) =>
        b.textContent.startsWith(text) || b.getAttribute("aria-label") === text,
    );
  const click = async (target) => {
    const node = typeof target === "string" ? button(target) : target;
    assert.ok(node, "Missing " + target);
    await act(() => node.click());
  };
  return { all, button, click };
}
test("abandoned edits, partial mapping and approval leave unresolved gaps visible", async (t) => {
  const { all, button, click } = await mount(t);
  await click("Gaps");
  assert.equal(all(".statute-row").length, 3);
  await click("DP-02");
  assert.ok(button("Save mapping").disabled);
  await click(all("dialog input")[0]);
  await click("Cancel");
  await click("DP-02");
  assert.deepEqual(
    all("dialog input").map((el) => el.checked),
    [false, false, false],
  );
  await click(all("dialog input")[1]);
  await click("Submit for review");
  await click("DP-02");
  assert.deepEqual(
    all("dialog input").map((el) => el.checked),
    [false, true, false],
  );
  await click("Approve evidence");
  assert.match(button("DP-02").textContent, /Gap/);
  await click("Evidence");
  await click("DP-02");
  assert.deepEqual(
    all(".statute-mapping span").map((el) => el.textContent),
    ["Missing", "Approved", "Missing"],
  );
  await click(all("dialog input")[1]);
  await click("Save mapping");
  await click("Control matrix");
  assert.match(button("DP-02").textContent, /None/);
});
test("review uses the whole audit even when filtered, locks mappings and supports reopening", async (t) => {
  const { all, button, click } = await mount(t);
  await click("Covered");
  await click("Review audit");
  assert.equal(button("Sign off audit"), undefined);
  assert.equal(all(".statute-review").length, 5);
  for (const title of [
    "User access reviews",
    "Backup restoration",
    "Vulnerability management",
  ]) {
    await click(title);
    for (const input of all("dialog input:not(:checked)")) await click(input);
    await click("Submit for review");
  }
  assert.equal(button("Sign off audit"), undefined);
  for (let i = 5; i > 0; i--) {
    assert.equal(all(".statute-review").length, i);
    await click(all(".statute-review")[0]);
    await click("Approve evidence");
  }
  await click("Sign off audit");
  assert.match(all("dialog")[0].textContent, /Signed off by Eleanor Kim/);
  await click("Close");
  await click("AC-01");
  assert.equal(all("dialog input:disabled").length, 3);
  await click("Close");
  await click("View audit");
  await click("Reopen audit");
  await click("Close");
  await click("AC-01");
  assert.equal(all("dialog input:enabled").length, 3);
  await click("Close");
  await click("Audit log");
  assert.match(all("li")[0].textContent, /reopened/);
  assert.match(all("li")[1].textContent, /signed off/);
});
test("an empty owner and status combination can be cleared", async (t) => {
  const { all, click } = await mount(t);
  await click("Filters");
  all("select")[0].value = "Amelia Chen";
  await click("Apply filters");
  await click("Gaps");
  assert.equal(all(".statute-row").length, 0);
  await click("Reset search and filters");
  assert.equal(all(".statute-row").length, 18);
  await click("Identity & access");
  assert.equal(all(".statute-row").length, 12);
});
