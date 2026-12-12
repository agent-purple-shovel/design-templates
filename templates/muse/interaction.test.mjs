import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
const { window } = new JSDOM('<div id="root"></div>');
const { document } = window;
Object.assign(globalThis, { window, document, IS_REACT_ACT_ENVIRONMENT: true });
const { createRoot } = await import("react-dom/client");
const css = registerHooks({
  load(url, ctx, next) {
    if (url.endsWith("/muse/src/muse.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, ctx);
  },
});
const { default: App } = await import("./src/App.tsx");
css.deregister();
async function studio(t) {
  const root = createRoot(document.querySelector("#root"));
  await act(() => root.render(createElement(App)));
  t.after(async () => {
    await act(() => root.unmount());
  });
}
const get = (s) => {
  const el = document.querySelector(s);
  assert.ok(el, s);
  return el;
};
const click = async (name) =>
  act(() => get('button[aria-label="' + name + '"]').click());
const type = async (text) =>
  act(() => {
    const field = get("textarea");
    Object.getOwnPropertyDescriptor(
      window.HTMLTextAreaElement.prototype,
      "value",
    ).set.call(field, text);
    field.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
test("fork an earlier prompt and revisit both versions", async (t) => {
  await studio(t);
  await click("First draft");
  const before = get("article").textContent;
  await click("Fork prompt");
  assert.match(get("textarea").value, /opening/);
  await type("Put the lighthouse in the foreground.");
  await click("Create branch");
  assert.match(get("main").textContent, /foreground/);
  const after = get("article").textContent;
  assert.notEqual(before, after);
  await click("First draft");
  assert.equal(get("article").textContent, before);
  await click("Branch C");
  assert.equal(get("article").textContent, after);
});
test("compare distinct replies, highlight only changes, adopt and restore the earlier choice", async (t) => {
  await studio(t);
  await click("Adopt reply");
  await click("Compare replies");
  assert.equal(document.querySelectorAll("article").length, 2);
  assert.ok(get('select[aria-label="Right reply"]').options[2].disabled);
  await act(() =>
    get("select").dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
    ),
  );
  await click("Highlight differences");
  assert.match(get("article mark").textContent, /The/);
  assert.ok(
    ![...document.querySelectorAll("mark")].some((m) =>
      m.textContent.includes("wharf"),
    ),
  );
  await click("Adopt right reply");
  assert.equal(get("h1").textContent, "Minimal");
  await click("Undo adoption");
  await click("Branch A");
  assert.ok(get('button[aria-label="Undo adoption"]'));
});
test("reject blank prompts, preserve a follow-up through fork cancellation and continue under its parent", async (t) => {
  await studio(t);
  await type("  ");
  await click("Send prompt");
  assert.match(get("[role=alert]").textContent, /Enter a prompt/);
  await type("Add a storm.");
  await click("Fork prompt");
  await click("Cancel fork");
  assert.equal(get("textarea").value, "Add a storm.");
  await click("Send prompt");
  assert.match(get("article").textContent, /Rain|southerly/);
  assert.ok(get('[aria-label="Branch A"] + ul [aria-label="Branch C"]'));
});
test("unchanged forks compare against their source and show the identical reply state", async (t) => {
  await studio(t);
  await click("Fork prompt");
  await click("Create branch");
  await click("Compare replies");
  assert.equal(get('[aria-label="Right reply"]').value, "2");
  assert.match(get('[role="status"]').textContent, /identical/);
});
