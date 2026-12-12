import test from "node:test";
import { readFileSync, readdirSync } from "node:fs";
import ts from "typescript";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { registerHooks } from "node:module";
import { zoom, resize } from "./src/studio.ts";

test("Studio can load each exported variable as a separate declaration", () => {
  // Studio's module transform loses names after the first in a grouped export.
  const src = new URL("./src/", import.meta.url);
  const grouped = [];
  for (const file of readdirSync(src).filter((name) => /\.tsx?$/.test(name))) {
    const source = ts.createSourceFile(
      file,
      readFileSync(new URL(file, src), "utf8"),
      ts.ScriptTarget.Latest,
    );
    for (const statement of source.statements) {
      if (
        ts.isVariableStatement(statement) &&
        statement.modifiers?.some(
          (mod) => mod.kind === ts.SyntaxKind.ExportKeyword,
        ) &&
        statement.declarationList.declarations.length > 1
      ) {
        grouped.push(file + ": " + statement.getText(source));
      }
    }
  }
  assert.deepEqual(grouped, []);
});

test("zoom anchors a point and resizing a rotated shape keeps its opposite corner", () => {
  assert.deepEqual(zoom({ scale: 1, x: 10, y: 20 }, 2, { x: 50, y: 50 }), {
    scale: 2,
    x: -30,
    y: -10,
  });
  assert.equal(zoom({ scale: 1, x: 0, y: 0 }, 100).scale, 5);
  const rect = { x: 100, y: 100, w: 50, h: 50, angle: 90 };
  assert.deepEqual(resize(rect, 0, 20, 1, 1), { x: 90, y: 110, w: 70, h: 50 });
  assert.equal(resize(rect, 0, -200, 1, 1).w, 10);
});

test("edit the poster, reject invalid input, group drag history and clear redo on a new change", async (t) => {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  // Synthetic events have no active hardware pointer in jsdom.
  window.HTMLElement.prototype.setPointerCapture = () => {};
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  // The preview imports CSS through Vite. The DOM test only needs the component.
  const hook = registerHooks({
    load(url, ctx, next) {
      return url.endsWith("/forma.css")
        ? { format: "module", shortCircuit: true, source: "" }
        : next(url, ctx);
    },
  });
  const { default: App } = await import("./src/App.tsx");
  hook.deregister();
  const { createRoot } = await import("react-dom/client");
  const root = createRoot(document.querySelector("#root"));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  await act(() => root.render(createElement(App)));
  const byName = (name) => document.querySelector(`[aria-label="${name}"]`);
  const click = async (name) => act(() => byName(name).click());
  const value = (name) => byName(name).value;
  const key = async (key, opts = {}) =>
    act(() =>
      document
        .querySelector(".forma-app")
        .dispatchEvent(
          new window.KeyboardEvent("keydown", { key, bubbles: true, ...opts }),
        ),
    );
  const field = async (name, text) => {
    const input = byName(name);
    await act(() => {
      input.focus();
      Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        "value",
      ).set.call(input, text);
      input.dispatchEvent(new window.Event("input", { bubbles: true }));
    });
    return input;
  };
  const drag = async (target, x, y) => {
    for (const [type, delta] of [
      ["pointerdown", 0],
      ["pointermove", 0.5],
      ["pointermove", 1],
      ["pointerup", 1],
    ]) {
      await act(() =>
        target.dispatchEvent(
          new window.MouseEvent(type, {
            bubbles: true,
            clientX: x * delta,
            clientY: y * delta,
          }),
        ),
      );
    }
  };
  assert.ok(byName("Undo").disabled);
  const flower = document.querySelector('[data-layer="Flower"] path');
  const x = value("X position");
  await drag(flower, 80, 40);
  assert.ok(Number(value("X position")) > Number(x));
  await click("Undo");
  assert.equal(value("X position"), x);
  await click("Redo");
  const width = value("Width");
  await drag(document.querySelector('[data-corner="1,1"]'), 50, 50);
  assert.ok(Number(value("Width")) > Number(width));
  await key("z", { ctrlKey: true });
  assert.equal(value("Width"), width);
  const bad = await field("Width", "-10");
  assert.equal(bad.getAttribute("aria-invalid"), "true");
  await act(() => bad.blur());
  assert.equal(value("Width"), width);
  const hex = value("Hex colour");
  const invalidColour = await field("Hex colour", "ZZZZZZ");
  assert.equal(invalidColour.getAttribute("aria-invalid"), "true");
  await act(() => invalidColour.blur());
  assert.equal(value("Hex colour"), hex);
  await click("Blue");
  assert.equal(value("Hex colour"), "344BFA");
  assert.ok(byName("Redo").disabled);
  await click("Add text");
  const text = await field("Edit text", "Night sound");
  await act(() => text.blur());
  assert.equal(
    document.querySelector(".forma-sheet svg:last-child text").textContent,
    "Night sound",
  );
  await click("Send to back");
  assert.equal(
    document.querySelector(".forma-sheet svg:first-child text").textContent,
    "Night sound",
  );
  await key("Delete");
  assert.equal(byName("Edit text"), null);
  await click("Undo");
  assert.equal(value("Edit text"), "Night sound");
  await key("ArrowRight", { altKey: true });
  assert.equal(value("Width"), "269");
  await click("Preview");
  assert.equal(byName("Inspector"), null);
  await key("Escape");
  assert.equal(value("Edit text"), "Night sound");
});
