import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { act, createElement } from "react";
import { JSDOM } from "jsdom";

const css = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/broadcast/src/broadcast.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
css.deregister();

async function render(t) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  // jsdom lacks native dialog methods. Chromium exercises focus and Escape.
  window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  window.HTMLDialogElement.prototype.close = function () {
    this.open = false;
  };
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const { createRoot } = await import("react-dom/client");
  const find = (selector) => document.querySelector(selector);
  const root = createRoot(find("#root"));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  await act(() => root.render(createElement(App)));
  const click = async (name) => {
    const button = Array.from(
      (find("dialog") ?? document).querySelectorAll("button"),
    ).find(
      (b) => (b.getAttribute("aria-label") ?? b.textContent.trim()) === name,
    );
    assert.ok(button && !button.disabled, name);
    await act(() => button.click());
  };
  const fill = async (selector, value) => {
    const field = find(selector);
    const setter = Object.getOwnPropertyDescriptor(
      Object.getPrototypeOf(field),
      "value",
    ).set;
    await act(() => {
      setter.call(field, value);
      field.dispatchEvent(new window.Event("input", { bubbles: true }));
    });
  };
  return { find, click, fill };
}

test("insert and reorder a block, preview, simulate sending and explore results", async (t) => {
  const { find, click, fill } = await render(t);
  await click("Add block");
  await click("Heading");
  await fill("dialog textarea", "Notes from Ravello");
  await click("Insert block");
  await click("Edit Button");
  await click("Down");
  await click("Save block");
  await click("Preview");
  await click("Phone");
  assert.equal(
    find("dialog [data-phone=true] .broadcast-title:last-of-type")?.textContent,
    "The art of slow travel",
  );
  assert.equal(
    find("dialog .broadcast-piece:nth-child(5)").textContent,
    "Notes from Ravello",
  );
  await click("Explore the coast");
  assert.match(find("dialog").textContent, /A day in Amalfi/);
  await click("Close");
  await click("Send");
  await click("Simulate send");
  assert.match(find("dialog").textContent, /Simulated send complete/);
  await click("Click rate9%");
  await click("2h, 2%");
  assert.match(find("dialog").textContent, /257 unique clicks after 2h/);
  await click("Close");
  assert.equal(find("header .broadcast-primary").disabled, true);
  await fill("aside input", "Next draft");
  await click("Analytics");
  assert.match(find("dialog h2").textContent, /Amalfi Coast/);
});

test("block blank subjects and missing copy, then recover with undo", async (t) => {
  const { find, click, fill } = await render(t);
  await fill("aside input", "  ");
  await click("Send");
  assert.match(find("dialog [role=alert]").textContent, /subject line/);
  await click("Close");
  await click("Undo");
  for (const kind of ["Heading", "Paragraph"]) {
    await click("Edit " + kind);
    await click("Delete block");
  }
  await click("Send");
  assert.match(find("dialog [role=alert]").textContent, /heading or paragraph/);
  await click("Close");
  await click("Undo");
  await click("Send");
  assert.match(find("dialog").textContent, /Simulate send/);
});

test("cancel discards a staged move and one undo restores a saved move", async (t) => {
  const { find, click } = await render(t);
  for (const action of ["Close", "Save block"]) {
    await click("Edit Heading");
    await click("Up");
    await click(action);
    if (action === "Save block") {
      assert.equal(
        find("article > :nth-child(2)").textContent,
        "The art of slow travel",
      );
      await click("Undo");
    }
    assert.equal(
      find("article > :nth-child(3)").textContent,
      "The art of slow travel",
    );
  }
});
