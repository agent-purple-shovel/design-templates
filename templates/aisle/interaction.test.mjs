import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { act, createElement } from "react";
import { JSDOM } from "jsdom";

const styles = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/aisle/src/aisle.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
styles.deregister();

async function shop(t) {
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
  const button = (name) => {
    const el = Array.from(document.querySelectorAll("button")).find(
      (b) => (b.getAttribute("aria-label") ?? b.textContent.trim()) === name,
    );
    assert.ok(el, name);
    return el;
  };
  const click = async (name) => act(() => button(name).click());
  return { document, button, click };
}

test("stock is per finish and a bag edit releases a reserved piece", async (t) => {
  const { button, click, document } = await shop(t);
  await click("View Halo Vase");
  await click("Clay");
  await click("Add to bag");
  await click("Increase Halo Vase in Clay");
  assert.equal(button("Increase Halo Vase in Clay").disabled, true);
  assert.match(document.querySelector("dialog").textContent, /\$360/);
  await click("Close");
  await click("View Halo Vase");
  await click("Clay");
  assert.equal(button("Add to bag").disabled, true);
  await click("Chalk");
  await click("Add to bag");
  await click("Decrease Halo Vase in Clay");
  assert.equal(button("Increase Halo Vase in Clay").disabled, false);
  await click("Remove Halo Vase in Clay");
  assert.equal(document.querySelectorAll(".aisle-line").length, 1);
  assert.match(document.querySelector(".aisle-line").textContent, /Chalk/);
  await click("Undo");
  assert.equal(document.querySelectorAll(".aisle-line").length, 2);
  assert.equal(button("Increase Halo Vase in Clay").disabled, false);
});
test("invalid checkout preserves the bag, confirmation uses the last piece once", async (t) => {
  const { click, button, document } = await shop(t);
  await click("Lighting");
  await click("View Orbit Lamp");
  await click("Oxblood");
  await click("Add to bag");
  await click("Checkout");
  const fill = (values) =>
    document.querySelectorAll("dialog input").forEach((input, i) => {
      input.value = values[i];
    });
  fill(["  ", "", "North Pier", "400"]);
  await click("Place fictional order");
  assert.match(
    document.querySelector('[role="alert"]').textContent,
    /postcode/,
  );
  fill(["Kit", "12 Reed Lane", "North Pier", "4000"]);
  await click("Place fictional order");
  assert.match(document.querySelector("dialog").textContent, /Order confirmed/);
  await click("Continue shopping");
  await click("Open bag");
  assert.match(document.querySelector("dialog").textContent, /empty/);
  await click("Close");
  await click("View Orbit Lamp");
  await click("Oxblood");
  assert.equal(button("Add to bag").disabled, true);
  assert.match(document.querySelector("dialog").textContent, /Sold out/);
});

test("favourites survive category changes and can be cleared", async (t) => {
  const { click, document } = await shop(t);
  await click("Save Plinth Bowl");
  await click("Vases");
  await click("Favourites");
  assert.deepEqual(
    Array.from(document.querySelectorAll("article h3"), (h) => h.textContent),
    ["Plinth Bowl"],
  );
  await click("Save Plinth Bowl");
  assert.match(document.querySelector("main").textContent, /No favourites yet/);
  await click("View all objects");
  await click("View Plinth Bowl");
  assert.match(document.querySelector("dialog").textContent, /Travertine/);
});
