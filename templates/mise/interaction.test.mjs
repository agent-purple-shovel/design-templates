import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { registerHooks } from "node:module";
// Vite handles the stylesheet in Studio. Node only needs the component.
const hook = registerHooks({
  load(url, context, next) {
    return url.endsWith(".css")
      ? { format: "module", source: "", shortCircuit: true }
      : next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
hook.deregister();

async function render(t, recipes) {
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
  await act(() => root.render(createElement(App, { recipes })));
  const click = async (name) => {
    const button = Array.from(document.querySelectorAll("button")).find(
      (b) => (b.getAttribute("aria-label") ?? b.textContent) === name,
    );
    assert.ok(button, name);
    await act(() => button.click());
  };
  const list = () =>
    document.querySelector('[aria-label="Shopping list"]').textContent;
  return { document, click, list };
}

test("six covers, drill into fennel and recover an omitted course", async (t) => {
  const { document, click, list } = await render(t);
  assert.equal(document.querySelector("output").textContent, "4 covers");
  await click("Add a cover");
  await click("Add a cover");
  assert.equal(document.querySelector("output").textContent, "6 covers");
  await click("Kitchen docket");
  await click("Fennel: 450 g");
  assert.match(list(), /Fennel & pear300 g/);
  assert.match(list(), /Braised pork150 g/);
  const fennel = document.querySelector("input");
  await act(() => fennel.click());
  assert.equal(fennel.checked, true);
  await click("Omit Fennel & pear");
  assert.equal(fennel.checked, false);
  assert.doesNotMatch(list(), /Fennel & pear/);
  assert.match(list(), /Fennel150 g/);
  await click("Restore Fennel & pear");
  assert.match(list(), /Fennel450 g/);
});

test("replace the supper with two small plates, keeping incompatible units and seasoning separate", async (t) => {
  const { document, click, list } = await render(t, [
    {
      course: "Small plate",
      title: "Sorrel cream",
      description: "Garden herbs",
      serves: 2,
      ingredients: [
        ["Sorrel", 0.02, "kg"],
        ["Cream", 10, "ml"],
      ],
    },
    {
      course: "Small plate",
      title: "Sorrel fritters",
      description: "Lightly fried",
      serves: 8,
      ingredients: [
        ["Sorrel", 2, "bunch"],
        ["Sorrel", "to taste"],
        ["Cream", 20, "g"],
      ],
    },
  ]);
  await click("Kitchen docket");
  for (const item of [
    "Sorrel: 40 g",
    "Sorrel: 1 bunch",
    "Sorrel: to taste",
    "Cream: 20 ml",
    "Cream: 10 g",
  ])
    await click(item);
  assert.match(list(), /Sorrel cream40 g/);
  await click("Omit Sorrel cream");
  assert.doesNotMatch(list(), /Sorrel cream/);
  assert.match(list(), /Sorrel fritters1 bunch/);
  await click("Omit Sorrel fritters");
  assert.equal(list(), "");
  assert.match(document.body.textContent, /Restore a course/);
  await click("Restore Sorrel cream");
  assert.match(list(), /Sorrel40 g/);
});
