import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { Editor } from "./src/Editor.tsx";
import { interviews, openingEdit, openingSelection } from "./src/archive.ts";

async function mount(t, sources = interviews, initialEdit = []) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const one = (selector) => document.querySelector(selector);
  const all = (selector) => Array.from(document.querySelectorAll(selector));
  const root = createRoot(one("#root"));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  await act(() =>
    root.render(
      createElement(Editor, {
        sources,
        initialEdit,
        opening: openingSelection,
      }),
    ),
  );
  const click = (element) => act(() => element.click());
  const key = (key, shiftKey = false) =>
    act(() => {
      one(".line[tabindex='0']").dispatchEvent(
        new window.KeyboardEvent("keydown", { key, shiftKey, bubbles: true }),
      );
    });
  const change = (value) =>
    act(() => {
      one("select").value = value;
      one("select").dispatchEvent(
        new window.Event("change", { bubbles: true }),
      );
    });
  return { one, all, click, key, change, document };
}

test("clip two interviews, move, trace, reject a moved duplicate and recover to empty", async (t) => {
  const { one, all, click, key, change, document } = await mount(t);
  const add = () => click(one(".clip"));
  const selected = () => all(".line[aria-pressed=true]");
  await click(all(".line")[2]);
  await click(all(".line")[1]);
  assert.deepEqual(selected(), all(".line").slice(1, 3));
  await add();
  assert.match(one("blockquote").textContent, /apron.*kitchen/);
  await change("cab");
  await key("ArrowDown");
  await key("ArrowDown", true);
  await key("c");
  assert.equal(all("li").length, 2);
  assert.match(all("li")[1].textContent, /Eddie Bell.*Thirty years.*gate/);
  assert.match(one(".paper h2").parentElement.textContent, /00:22/);
  await click(one('[aria-label="Move extract 2 up"]'));
  assert.match(one("li").textContent, /Eddie Bell/);
  assert.equal(document.activeElement, one(".jump"));
  await click(all(".jump")[1]);
  assert.equal(one("select").value, "platform");
  assert.deepEqual(selected(), all(".line").slice(1, 3));
  assert.equal(document.activeElement, all(".line")[2]);
  assert.equal(one(".clip").getAttribute("aria-disabled"), "true");
  assert.match(one(".clip").textContent, /#2/);
  await add();
  assert.equal(all("li").length, 2);
  await click(one('[aria-label="Remove extract 2"]'));
  await add();
  assert.equal(all("li").length, 2);
  for (let i = 0; i < 2; i++)
    await click(one('[aria-label="Remove extract 1"]'));
  assert.ok(one(".empty"));
  assert.match(one(".paper").textContent, /00:00/);
  await add();
  assert.equal(one(".empty"), null);
});

test("a shorter replacement interview updates the ruler, mixed speakers, duration and source", async (t) => {
  const replacement = {
    id: "platform",
    guest: "ak",
    end: 19,
    lines: [
      [0, "rf", "When?"],
      [3, "ak", "Just after midnight."],
    ],
  };
  const { one, all, key, click } = await mount(t, [replacement], openingEdit);
  assert.ok(one(".empty"));
  assert.equal(all(".marks button").length, 2);
  assert.equal(all(".ruler span").at(-1).textContent, "00:19");
  await key("ArrowDown", true);
  await key("c");
  assert.match(
    one("li").textContent,
    /Rob Finch \/ Ada King.*RF: When.*AK: Just after midnight/,
  );
  assert.match(one(".jump").textContent, /00:00 – 00:19/);
  await click(all(".marks button")[1]);
  assert.equal(all(".line[aria-pressed=true]").length, 1);
  await click(one(".jump"));
  assert.equal(all(".line[aria-pressed=true]").length, 2);
});

test("the native interview menu follows source jumps and keeps selection checks", async (t) => {
  const { one, all, change, click } = await mount(t);
  const menu = one('select[aria-label="Interview"]');
  assert.deepEqual(
    Array.from(menu.options, (option) => option.value),
    interviews.map((item) => item.id),
  );
  await click(one(".clip"));
  await change("cab");
  assert.equal(menu.selectedOptions[0].value, "cab");
  await click(one(".jump"));
  assert.equal(menu.selectedOptions[0].value, openingSelection.source);
  assert.equal(
    all(".line[aria-pressed=true] .check").length,
    openingSelection.last - openingSelection.first + 1,
  );
});

test("picker styling is progressive and selected rows and tabs use fill without bars", () => {
  const css = readFileSync(new URL("./src/style.css", import.meta.url), "utf8");
  assert.match(
    css,
    /@supports \(appearance: base-select\)[^{]*\{\s*select,\s*select::picker\(select\)\s*\{\s*appearance: base-select/,
  );
  for (const selector of [".line", ".tabs button", "select option"]) {
    const state =
      selector === "select option" ? ":checked" : '[aria-pressed="true"]';
    const rule = css.split(selector + state)[1]?.split("}")[0];
    assert.ok(rule, selector);
    assert.match(rule, /background: var\(--selected\)/);
    assert.doesNotMatch(rule, /box-shadow|border-/);
  }
});
