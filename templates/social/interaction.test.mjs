import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { registerHooks } from "node:module";

const css = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/social/src/social.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
css.deregister();

async function render(t) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  Object.assign(window.HTMLDialogElement.prototype, {
    showModal() {
      this.open = true;
    },
    close() {
      this.open = false;
    },
  });
  const { createRoot } = await import("react-dom/client");
  const root = createRoot(document.querySelector("#root"));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  await act(() => root.render(createElement(App)));
  const find = (selector) => document.querySelector(selector);
  const button = (name) =>
    [...document.querySelectorAll("button")].find(
      (b) => b.textContent.trim() === name,
    );
  const click = async (target) =>
    act(() => {
      (typeof target === "string" ? button(target) : target).click();
    });
  const fill = async (label, value) =>
    act(() => {
      const field = find('[aria-label="' + label + '"]');
      Object.getOwnPropertyDescriptor(
        Object.getPrototypeOf(field),
        "value",
      ).set.call(field, value);
      field.dispatchEvent(
        new window.Event(field.tagName === "SELECT" ? "change" : "input", {
          bubbles: true,
        }),
      );
    });
  return { find, click, button, fill };
}
test("schedule a post, move it across weeks and undo the move", async (t) => {
  const { find, click, fill } = await render(t);
  await click("Create post");
  await fill("Caption", "Blood orange is back");
  await fill("Date", "2026-06-19");
  await fill("Time", "14:15");
  await click("Schedule");
  const post = () => find('button[aria-label*="Blood orange is back"]');
  assert.match(post().ariaLabel, /19 Jun.*2:15 pm/);
  await click(post());
  await fill("Date", "2026-06-24");
  await click("Reschedule");
  assert.match(post().ariaLabel, /24 Jun/);
  await click("Undo");
  assert.match(post().ariaLabel, /19 Jun/);
});

test("channel change enforces limits, preserves an overlong draft and publishes edited media locally", async (t) => {
  const { find, click, button, fill } = await render(t);
  await click("Create post");
  assert.ok(button("Publish now").disabled);
  await fill("Caption", "L".repeat(281));
  await click(find('button[aria-label="X"]'));
  assert.ok(button("Schedule").disabled);
  assert.ok(button("Publish now").disabled);
  assert.match(find('[role="alert"]').textContent, /Remove 1 character for X/);
  await click("Save draft");
  await click(find('button[aria-label*="LLLL"]'));
  await fill("Caption", "Lime special");
  await click(find('button[aria-label="Lemon squeeze"]'));
  assert.ok(find('[aria-label="X preview"] [aria-label="Lemon squeeze"]'));
  await fill("Date", "2026-06-16");
  assert.ok(button("Schedule").disabled);
  await click("Publish now");
  assert.match(find('[role="status"]').textContent, /Published in simulation/);
  const published = find('button[aria-label*="Lime special"]');
  assert.match(published.ariaLabel, /17 Jun.*8:00 am.*Published/);
  await click(published);
  assert.ok(find('[aria-label="X preview"] [aria-label="Lemon squeeze"]'));
  assert.equal(button("Publish now"), undefined);
});
