import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { fits, opening, makePiece } from "./src/model.ts";
const css = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/dwell/src/dwell.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
css.deregister();

test("wall checks use rotated corners and permit an exact fit", () => {
  assert.ok(opening.pieces.every(fits));
  assert.ok(fits(makePiece(1, 0, 130, 51)));
  assert.ok(!fits(makePiece(1, 0, 130, 51, 15)));
  assert.ok(fits(makePiece(1, 0, 51, 130, 90)));
  assert.ok(!fits(makePiece(1, 0, 590, 310, 90)));
});

test("furnish, recolour, move, undo, reject an invalid rotation and recover", async (t) => {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const { createRoot } = await import("react-dom/client");
  const root = createRoot(document.querySelector("#root"));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  await act(() => root.render(createElement(App)));
  const button = (name) =>
    document.querySelector('button[aria-label="' + name + '"]');
  const click = (name) => act(() => button(name).click());
  const count = () => document.querySelectorAll(".dwell-piece").length;
  const active = () => document.querySelector(".dwell-active");
  const chair = active();
  chair.setPointerCapture = () => {};
  chair.parentElement.getBoundingClientRect = () => ({ width: 320 });
  const pointer = (type, clientX) =>
    act(() => {
      chair.dispatchEvent(
        new window.PointerEvent(type, {
          pointerId: 1,
          isPrimary: true,
          bubbles: true,
          clientX,
        }),
      );
    });
  const start = chair.style.left;
  await pointer("pointerdown", 200);
  await pointer("pointermove", 220);
  await pointer("pointerup", 220);
  const moved = chair.style.left;
  assert.equal(parseFloat(moved) - parseFloat(start), 6.25);
  await pointer("pointerdown", 220);
  await pointer("pointermove", 320);
  assert.ok(chair.classList.contains("dwell-invalid"));
  await pointer("pointerup", 320);
  assert.equal(chair.style.left, moved);
  assert.match(
    document.querySelector("[role=status]").textContent,
    /Outside the room/,
  );
  await click("Undo");
  assert.equal(chair.style.left, start);
  await click("Add Moss ottoman");
  assert.equal(count(), 11);
  assert.equal(active().ariaLabel, "Moss ottoman");
  await click("Terracotta finish");
  assert.equal(button("Terracotta finish").ariaPressed, "true");
  await click("Rotate");
  assert.match(active().style.transform, /rotate\(15deg\)/);
  const x = active().style.left;
  await act(() =>
    active().dispatchEvent(
      new window.KeyboardEvent("keydown", { key: "ArrowLeft", bubbles: true }),
    ),
  );
  assert.ok(parseFloat(active().style.left) < parseFloat(x));
  await click("Undo");
  assert.equal(active().style.left, x);
  await click("Remove");
  assert.equal(count(), 10);
  assert.ok(button("Redo").disabled);
  await click("Undo");
  assert.equal(count(), 11);
  await click("Redo");
  assert.equal(count(), 10);
  await click("Reed console");
  await click("Rotate");
  assert.match(
    document.querySelector("[role=status]").textContent,
    /Outside the room/,
  );
  assert.match(active().style.transform, /rotate\(0deg\)/);
  await click("Move");
  await click("Move up");
  assert.equal(document.querySelector("[role=status]").textContent, "");
  const select = document.querySelector("select");
  select.value = "2";
  await act(() =>
    select.dispatchEvent(new window.Event("change", { bubbles: true })),
  );
  assert.ok(document.querySelector(".dwell-floor-2"));
  await click("Dimensions");
  assert.equal(document.querySelector(".dwell-width"), null);
  await click("Undo");
  assert.equal(select.value, "0");
});
