import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { initial, problem } from "./src/model.ts";

const hook = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/orbit/src/orbit.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
hook.deregister();

async function mount(t) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  window.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  const find = (s) => document.querySelector(s);
  const root = createRoot(find("#root"));
  await act(() => root.render(createElement(App)));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  return {
    find,
    click: async (name) => {
      const button =
        Array.from(document.querySelectorAll("button")).find(
          (b) =>
            b.textContent.trim() === name ||
            b.getAttribute("aria-label") === name,
        ) || find(name);
      assert.ok(button, name);
      await act(() => button.click());
    },
    choose: async (label, text) => {
      const el = find('select[aria-label="' + label + '"]');
      el.value = Array.from(el.options).find(
        (o) => o.textContent === text,
      ).value;
      await act(() => {
        el.dispatchEvent(new window.Event("change", { bubbles: true }));
      });
    },
  };
}
const campaign = '[data-task="128"]';
test("resolve overlap, reassign, compare both views and undo without clearing a blocker", async (t) => {
  const { click, find, choose } = await mount(t);
  await click("1 conflict");
  assert.match(
    find("dialog").textContent,
    /Blocked by Design onboarding screens/,
  );
  await choose("Assignee", "Leo Park");
  await click("Move to 15–18 Sep");
  await click("Save changes");
  assert.equal(find(".orbit-tools .orbit-warn"), null);
  assert.match(find(campaign).textContent, /Blocked.*15–18 Sep/);
  assert.ok(find(campaign + ' [aria-label="Leo Park"]'));
  await click("Timeline");
  assert.equal(find(campaign + " .orbit-bar").style.gridColumn, "10 / span 4");
  assert.equal(find(campaign + " .orbit-bar").dataset.conflict, "false");
  await click("Undo last change");
  assert.equal(find(campaign + " .orbit-bar").style.gridColumn, "8 / span 4");
  assert.equal(find(campaign + " .orbit-bar").dataset.conflict, "true");
  await click("Board");
  assert.ok(find(campaign + ' [aria-label="Asha Rao"]'));
});
test("reject reversed dates and blocked completion, then finish prerequisite and release task", async (t) => {
  const { click, choose, find } = await mount(t);
  await click(campaign);
  await choose("Finish", "11 Sep");
  await click("Save changes");
  assert.match(find('[role="alert"]').textContent, /Finish on or after/);
  await choose("Finish", "16 Sep");
  await click("Move to 15–18 Sep");
  await choose("Status", "Done");
  await click("Save changes");
  assert.match(find('[role="alert"]').textContent, /prerequisite/);
  await choose("Status", "To do");
  await click("Save changes");
  await click('[data-task="125"]');
  await choose("Status", "Done");
  await click("Save changes");
  assert.doesNotMatch(find(campaign).textContent, /Blocked/);
  await choose("Filter tasks", "Blocked");
  assert.equal(find(campaign), null);
  assert.ok(find('[data-task="130"]'));
  await choose("Filter tasks", "All tasks");
  await click(campaign);
  await choose("Status", "Done");
  await click("Save changes");
  assert.equal(find("meter").value, 5);
});
test("protect completed dependants and reject blank titles", () => {
  const parent = initial.find((t) => t.id === 126);
  const tasks = initial.map((t) => (t.id === 130 ? { ...t, lane: 3 } : t));
  assert.match(problem(parent, tasks), /Reopen/);
  assert.match(problem({ ...parent, lane: 3, end: 17 }, tasks), /Reopen/);
  assert.equal(problem({ ...parent, lane: 3 }, tasks), "");
  assert.match(problem({ ...parent, title: "   " }, initial), /name/);
});
