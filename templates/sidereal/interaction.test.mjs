import { rooms } from "./src/rooms.ts";
import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import App from "./src/App.tsx";

async function tour(t, props) {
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
  await act(() => root.render(createElement(App, props)));
  const button = (name) =>
    Array.from(document.querySelectorAll("button")).find(
      (b) =>
        !b.closest("[hidden]") &&
        (b.getAttribute("aria-label") || b.textContent).includes(name),
    );
  const choose = async (name) => {
    const target = button(name);
    assert.ok(target, name);
    target.focus();
    await act(() => target.click());
  };
  const drawing = () => document.querySelector('svg[role="img"]');
  return { document, choose, button, drawing };
}
test("read the stair in both lights and return to its section key", async (t) => {
  const { document, choose, button, drawing } = await tour(t);
  await choose("Locate Reading stair");
  assert.equal(document.activeElement.textContent, "Reading stair");
  const morning = drawing().innerHTML;
  await choose("Afternoon");
  assert.match(
    drawing().getAttribute("aria-label"),
    /Reading stair.*Afternoon/,
  );
  assert.notEqual(drawing().innerHTML, morning);
  await choose("Full section");
  assert.equal(
    document.activeElement.getAttribute("aria-label"),
    "Locate Reading stair",
  );
  assert.equal(button("Afternoon").getAttribute("aria-pressed"), "true");
});
test("roof gap offers a labelled morning fallback and recovery", async (t) => {
  const { document, choose, button, drawing } = await tour(t);
  await choose("Afternoon");
  await choose("Soft light from the south");
  assert.match(
    document.querySelector("article:not([hidden])").textContent,
    /No afternoon study/,
  );
  assert.match(drawing().getAttribute("aria-label"), /Sawtooth roof.*Morning/);
  await choose("Use morning study");
  assert.equal(button("Morning").getAttribute("aria-pressed"), "true");
  assert.doesNotMatch(document.body.textContent, /No afternoon study/);
  await choose("Full section");
  assert.match(document.activeElement.textContent, /Sawtooth roof/);
});
test("replace and reorder a chapter with a new key, caption and study schedule", async (t) => {
  const replacement = {
    id: "bindery",
    title: "Bindery",
    caption: "Repairs in public view.",
    story: "A shared table sits beside the entrance.",
    key: { x: 300, y: 310, top: 120 },
    studies: { Morning: "Light reaches the cutting mat." },
  };
  const { choose, document, drawing, button } = await tour(t, {
    chapters: [rooms[1], replacement],
  });
  assert.equal(button("Locate Bindery").textContent, "02");
  assert.equal(button("Locate Entry porch"), undefined);
  await choose("Afternoon");
  await choose("Repairs in public view.");
  assert.match(
    document.querySelector("article:not([hidden])").textContent,
    /shared table.*No afternoon study.*cutting mat/,
  );
  assert.match(drawing().getAttribute("aria-label"), /Bindery.*Morning/);
  const crop = drawing().getAttribute("viewBox");
  await choose("Wide steps");
  assert.notEqual(drawing().getAttribute("viewBox"), crop);
  assert.match(
    drawing().getAttribute("aria-label"),
    /Reading stair.*Afternoon/,
  );
});
