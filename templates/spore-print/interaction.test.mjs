import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import FieldKey from "./src/FieldKey.tsx";
import { collection, questions } from "./src/collection.ts";
import { findMatches, repairs } from "./src/key.ts";

async function render(t, items = collection) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  // jsdom has no modal behaviour. The browser check exercises native focus and Escape.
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
  const root = createRoot(document.querySelector("#root"));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  await act(() => root.render(createElement(FieldKey, { items })));
  const names = () =>
    Array.from(document.querySelectorAll(".study"), (el) =>
      el.textContent.replace(/^Fig. \d+/, ""),
    );
  const click = async (selector, text) => {
    const btn = Array.from(
      document.querySelectorAll(selector + " button"),
    ).find((el) => el.textContent.includes(text));
    assert.ok(btn, text);
    await act(() => btn.click());
  };
  return {
    names,
    click,
    choose: (text) => click(".choices", text),
    read: (selector) => document.querySelector(selector)?.textContent,
  };
}
test("skip colour, compare the two ridged caps and identify one by stem", async (t) => {
  const { choose, click, names, read } = await render(t);
  assert.equal(names().length, 6);
  await choose("Ridges");
  await choose("Not sure");
  assert.deepEqual(names(), ["Honeyfold", "Sunruffle"]);
  await click(".compare", "Compare both");
  assert.match(read("dialog[open]"), /Look at the stem/);
  assert.match(read("[data-different=true]"), /Stripes.*Spots/);
  await click("dialog", "Stem");
  await choose("Spots");
  assert.deepEqual(names(), ["Sunruffle"]);
  assert.match(
    read(".reason"),
    /The stem \(spots\) separates Sunruffle from Honeyfold/,
  );
});
test("a ring contradicts ridges, relaxing ridges keeps the other answers", async (t) => {
  const { choose, click, names, read } = await render(t);
  await choose("Ridges");
  await choose("Not sure");
  await choose("Ring");
  assert.deepEqual(names(), []);
  assert.match(read(".empty"), /Relax Ridges \(underside\)/);
  await click(".empty", "Relax Ridges");
  assert.deepEqual(names(), ["Emberveil"]);
  assert.match(read("nav"), /UndersideNot sureColourNot sureStemRing/);
  await choose("Gills");
  assert.deepEqual(names(), ["Emberveil"]);
  await click(".results", "Start over");
  assert.equal(names().length, 6);
});
test("unknown answers and missing records never exclude candidates", () => {
  for (const { key, options } of questions) {
    assert.deepEqual(
      findMatches(collection, { [key]: "Not sure" }),
      collection,
    );
    const incomplete = collection.map((s) => ({
      ...s,
      traits: { ...s.traits, [key]: undefined },
    }));
    for (const option of options)
      assert.deepEqual(findMatches(incomplete, { [key]: option }), incomplete);
  }
});
test("repairs for every impossible combination restore matches with no redundant changes", () => {
  for (const underside of questions[0].options)
    for (const colour of questions[1].options)
      for (const stem of questions[2].options) {
        const answers = { underside, colour, stem };
        if (findMatches(collection, answers).length) continue;
        const fixes = repairs(collection, answers);
        assert.ok(fixes.length);
        for (const { keys, count, revised } of fixes) {
          assert.ok(count > 0);
          assert.equal(findMatches(collection, revised).length, count);
          for (const key of keys)
            assert.equal(
              findMatches(collection, { ...revised, [key]: answers[key] })
                .length,
              0,
            );
        }
      }
});
test("replacement record updates the plate, comparison and result", async (t) => {
  const replacement = {
    name: "Lantern of the Vale",
    art: "bell",
    traits: { underside: "Ridges", colour: "Blue", stem: "Stripes" },
  };
  const { choose, click, read, names } = await render(t, [
    replacement,
    ...collection.slice(2),
  ]);
  await choose("Ridges");
  await click(".compare", "Compare both");
  assert.match(
    read("dialog[open]"),
    /Lantern of the Vale.*Look at the colour and stem/,
  );
  await click("dialog", "Colour");
  await choose("Blue");
  assert.deepEqual(names(), [replacement.name]);
});
