import { readFileSync } from "node:fs";
import ts from "typescript";
import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import App from "./src/App.tsx";
import { chapters } from "./src/story.ts";
import { locations } from "./src/map.ts";

test("Studio can import each ink colour as a separate exported constant", () => {
  // Studio's Sucrase loader loses later bindings in grouped exports.
  const source = readFileSync(new URL("./src/ink.ts", import.meta.url), "utf8");
  const file = ts.createSourceFile("ink.ts", source, ts.ScriptTarget.Latest);
  const colours = new Set(["paper", "blue", "green", "red"]);
  for (const statement of file.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    const { declarations, flags } = statement.declarationList;
    if (declarations.length !== 1 || !(flags & ts.NodeFlags.Const)) continue;
    if (
      !statement.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    )
      continue;
    colours.delete(declarations[0].name.getText(file));
  }
  assert.deepEqual([...colours], [], "Each colour needs its own export const");
});

async function edition(t, story = chapters, phone = false) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  window.matchMedia = () => ({
    matches: phone,
    addEventListener() {},
    removeEventListener() {},
  });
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
  await act(() => root.render(createElement(App, { story })));
  const get = (selector) => document.querySelector(selector);
  const click = async (name) => {
    const button = Array.from(document.querySelectorAll("button")).find(
      (b) =>
        !b.closest("[hidden]") &&
        (b.getAttribute("aria-label") || b.textContent).includes(name),
    );
    assert.ok(button, name);
    await act(() => button.click());
  };
  const slide = async (n) => {
    const input = get("input");
    Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value",
    ).set.call(input, String(n));
    await act(() =>
      input.dispatchEvent(new window.Event("input", { bubbles: true })),
    );
  };
  return { get, click, slide };
}
for (const phone of [false, true]) {
  test(
    "Hidden weighbridge is recoverable from the text on " +
      (phone ? "phone" : "desktop"),
    async (t) => {
      const { get, click, slide } = await edition(t, chapters, phone);
      await slide(0);
      assert.equal(
        get("input").getAttribute("aria-valuetext"),
        "0% freight yard, 100% public garden",
      );
      assert.equal(get("input").value, "0");
      assert.ok(!get('[aria-label="Read The weighbridge"]'));
      await click("Chapters");
      await click("The weighbridge");
      const yard = get(".plate").style.cssText;
      const pin = get('[aria-label="Read The weighbridge"]');
      assert.ok(parseFloat(pin.style.left) < Number(get("input").value));
      assert.match(get("section:not([hidden]) blockquote").textContent, /dog/);
      assert.equal(
        get(".plate").style.cssText,
        get(".plate:last-child").style.cssText,
      );
      await click("Next chapter");
      assert.notEqual(get(".plate").style.cssText, yard);
      assert.ok(
        parseFloat(get(".pin").style.left) > Number(get("input").value),
      );
      assert.equal(get("h2:focus").textContent, "The old signal box");
      await click("Previous chapter");
      assert.equal(get(".plate").style.cssText, yard);
      await click("Compare eras equally");
      assert.equal(get("input").value, "50");
    },
  );
}
test("Era buttons keep the selected plate through every chapter and can be undone", async (t) => {
  const { get, click } = await edition(t);
  for (const [label, value] of [
    ["Public garden", "0"],
    ["Freight yard", "100"],
  ]) {
    await click(label);
    await click("Read The weighbridge");
    for (const { title, place } of chapters) {
      assert.equal(get("section:not([hidden]) h2").textContent, title);
      assert.equal(get("input").value, value);
      assert.ok(
        Math.abs(parseFloat(get(".pin").style.top) * 4.8 - locations[place].y) <
          0.01,
      );
      if (place !== "arches") await click("Next chapter");
    }
    await click("Back to start");
    assert.equal(get("input").value, "50");
  }
});
test("Replace an account and change the running order without layout edits", async (t) => {
  const replacement = {
    ...chapters[1],
    title: "The seed library above the crossing",
    quote: "We still keep the runner beans in a tin of railway buttons.",
    voice: "Jo Bell, seed keeper",
    report: "On Fridays the children count out seeds for the school gardens.",
  };
  const { get, click } = await edition(t, [chapters[2], replacement]);
  await click("Chapters");
  await click(replacement.title);
  const account = get("section:not([hidden])");
  for (const field of ["title", "voice", "report", "quote"])
    assert.ok(account.textContent.includes(replacement[field]));
  assert.equal(
    get(".pin").getAttribute("aria-label"),
    "Read " + replacement.title,
  );
  assert.equal(get(".pin").textContent, "02");
  await click("Previous chapter");
  assert.equal(get("section:not([hidden]) h2").textContent, chapters[2].title);
});
test("Empty edition has no dead controls", async (t) => {
  const { get } = await edition(t, []);
  assert.match(get("article").textContent, /no accounts/);
  assert.equal(get("button"), null);
});
