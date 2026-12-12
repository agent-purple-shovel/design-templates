import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { split } from "./src/model.ts";

const css = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/service/src/service.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
css.deregister();

test("uneven shares use whole cents and preserve the full bill", () => {
  for (let n = 1; n <= 6; n++) {
    for (let amount = 650; amount < 700; amount++) {
      const shares = split(amount, n);
      assert.equal(shares.length, n);
      assert.ok(shares.every(Number.isInteger));
      assert.equal(
        shares.reduce((a, b) => a + b),
        amount,
      );
      assert.ok(Math.max(...shares) - Math.min(...shares) <= 1);
    }
  }
});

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
  const button = (name) =>
    Array.from(document.querySelectorAll("button")).find((b) =>
      (b.getAttribute("aria-label") || b.textContent).startsWith(name),
    );
  const click = async (name) => {
    const el = button(name);
    assert.ok(el && !el.disabled, "expected enabled " + name);
    await act(() => el.click());
  };
  return { document, button, click };
}

test("seat, edit, send only the new courses, pause an uneven split and finish payment", async (t) => {
  const { document, click, button } = await render(t);
  const dialog = () => document.querySelector("dialog");
  await click("Table 02, available");
  await click("Increase guests");
  await click("Seat table");
  assert.ok(button("Table 02, 3 guests"));
  assert.ok(button("Split & settle").disabled);
  await click("Add Burrata");
  await click("Edit Burrata");
  await click("Increase quantity");
  const input = dialog().querySelector("input");
  await act(() => {
    Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value",
    ).set.call(input, "No basil");
    input.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
  await click("Save changes");
  assert.ok(button("Split & settle").disabled);
  await click("Send to kitchen");
  assert.match(dialog().textContent, /Table 02.*2BurrataNo basil.*37\.00/);
  await click("Done");
  assert.equal(button("Edit Burrata"), undefined);
  await click("Add Margherita");
  await click("Send to kitchen");
  assert.doesNotMatch(dialog().textContent, /Burrata/);
  assert.match(dialog().textContent, /Margherita/);
  await click("Done");
  await click("Split & settle");
  await click("Increase shares");
  await click("Increase shares");
  assert.deepEqual(
    Array.from(dialog().querySelectorAll("strong"), (el) => el.textContent),
    ["$20.34", "$20.33", "$20.33"],
  );
  await click("Pay share $20.34");
  await click("Close");
  await click("Table 06");
  assert.ok(button("Edit Margherita"));
  await click("Table 02");
  assert.match(
    document.querySelector("aside").textContent,
    /Remaining\$40\.66/,
  );
  await click("Add Limonata");
  assert.match(dialog().textContent, /Undo payments/);
  await click("Undo last payment");
  await click("Pay share $20.34");
  await click("Pay share $20.33");
  await click("Settle $20.33");
  assert.match(dialog().textContent, /61\.00 paid locally/);
  await click("Back to floor");
  assert.ok(button("Table 02, available"));
  await click("Dockets");
  assert.match(dialog().textContent, /No basil/);
});

test("capacity and empty bill guard, with reversible draft edits", async (t) => {
  const { button, click, document } = await render(t);
  await click("Table 07");
  assert.ok(button("Increase guests").disabled);
  await click("Seat table");
  await click("Add Tiramisu");
  await click("Edit Tiramisu");
  await click("Increase quantity");
  await click("Close");
  assert.match(button("Edit Tiramisu").textContent, /14\.50/);
  await click("Edit Tiramisu");
  await click("Remove item");
  assert.match(document.querySelector("aside").textContent, /No items yet/);
  assert.equal(button("Send to kitchen"), undefined);
  await click("Release table");
  assert.ok(button("Table 07, available"));
});
