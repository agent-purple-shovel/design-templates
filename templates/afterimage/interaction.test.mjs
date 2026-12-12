import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";

const hooks = registerHooks({
  load(url, context, next) {
    return url.endsWith(".css")
      ? { format: "module", shortCircuit: true, source: "" }
      : next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
hooks.deregister();

async function render(t, reduced = false) {
  const { window } = new JSDOM('<div id="afterimage-test"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const media = new window.EventTarget();
  let listener;
  if (reduced !== null) {
    media.matches = reduced;
    window.matchMedia = () => media;
    const add = media.addEventListener.bind(media);
    media.addEventListener = (type, fn) => {
      listener = fn;
      add(type, fn);
    };
    const remove = media.removeEventListener.bind(media);
    media.removeEventListener = (type, fn) => {
      assert.equal(fn, listener);
      listener = null;
      remove(type, fn);
    };
  }
  const get = (selector) => document.querySelector(selector);
  window.AnimationEvent ??= window.Event;
  const { createRoot } = await import("react-dom/client");
  if (reduced === null) window.matchMedia = undefined;
  const root = createRoot(get("#afterimage-test"));
  await act(() => root.render(createElement(App)));
  t.after(async () => {
    await act(() => root.unmount());
    assert.ok(!listener);
    window.close();
  });
  const button = (name) =>
    [...document.querySelectorAll("button")].find(
      (b) => (b.getAttribute("aria-label") ?? b.textContent.trim()) === name,
    );
  const click = async (name) => {
    const b = button(name);
    assert.ok(b, name);
    await act(() => b.click());
  };
  const key = async (key) =>
    act(() => {
      (document.activeElement.closest("main")
        ? document.activeElement
        : get("main")
      ).dispatchEvent(
        new window.KeyboardEvent("keydown", { key, bubbles: true }),
      );
    });
  const pointer = async (type, x, y, pointerType = "touch") =>
    act(() => {
      get('[data-place="0"]').dispatchEvent(
        new window.PointerEvent(type, {
          clientX: x,
          clientY: y,
          bubbles: true,
          pointerType,
          isPrimary: true,
          detail: 1,
        }),
      );
    });
  return { document, window, get, button, click, key, pointer, media };
}

test("keyboard wraps the fan, opens a case, advances and restores the originating print", async (t) => {
  const { document, button, click, key, get } = await render(t);
  button("View Rush Hour").focus();
  await key("ArrowLeft");
  assert.equal(document.activeElement.getAttribute("aria-label"), "View Orbit");
  await click("View Orbit");
  assert.equal(get("article h1").textContent, "Orbit");
  await click("Next project");
  assert.equal(get("article h1").textContent, "Rush Hour");
  await key("Escape");
  assert.equal(document.activeElement.getAttribute("aria-label"), "View Orbit");
  await key("ArrowRight");
  assert.equal(
    document.activeElement.getAttribute("aria-label"),
    "View Rush Hour",
  );
  await click("Select In Bloom");
  assert.ok(button("View In Bloom"));
});

test("index handles no matches, preserves a search across case studies and clears it", async (t) => {
  const { document, window, get, button, click, key } = await render(t);
  await click("Index");
  const search = async (value) =>
    act(() => {
      const input = get("input");
      Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        "value",
      ).set.call(input, value);
      input.dispatchEvent(new window.Event("input", { bubbles: true }));
    });
  await search("missing");
  assert.ok(get('[role="status"]'));
  await click("Show all projects");
  assert.equal(document.querySelectorAll(".afterimage-row").length, 5);
  await search("   SLEEVES ");
  await click("Echo Field");
  await click("Back to index");
  assert.equal(document.activeElement.getAttribute("aria-label"), "Echo Field");
  assert.equal(document.querySelectorAll(".afterimage-row").length, 1);
  await key("Escape");
  assert.equal(get("input").value, "");
  await click("Studio");
  await click("Bad Luck");
  await click("Back to studio");
  assert.equal(document.activeElement.getAttribute("aria-label"), "Bad Luck");
});

test("touch distinguishes swipes from taps, cancelled gestures and vertical scroll", async (t) => {
  const { get, pointer, button } = await render(t, true);
  assert.ok(button("Play motion"));
  await pointer("pointerdown", 150, 100);
  await pointer("pointerup", 65, 110);
  await pointer("click", 65, 110);
  assert.equal(get("article"), null);
  assert.ok(button("View Echo Field"));
  await pointer("pointerdown", 65, 110);
  await pointer("pointercancel", 66, 110);
  await pointer("pointerup", 150, 110);
  await pointer("pointerdown", 65, 110);
  await pointer("pointerup", 120, 250);
  await pointer("click", 120, 250);
  assert.equal(get("article"), null);
  assert.ok(button("View Echo Field"));
  await pointer("pointerdown", 70, 100);
  await pointer("pointerup", 70, 100);
  // A tap after a swipe can end without a synthetic click.
  assert.equal(get("article h1").textContent, "Echo Field");
});

test("pointer trail is bounded, clears on pause and respects preference changes", async (t) => {
  const { window, media, document, get, button, click, pointer } =
    await render(t);
  const move = (x) => pointer("pointermove", x, 90, "mouse");
  for (let x = 0; x < 800; x += 100) await move(x);
  assert.equal(document.querySelectorAll(".afterimage-stamp").length, 5);
  await act(() => {
    get(".afterimage-stamp").dispatchEvent(
      new window.Event("animationend", { bubbles: true }),
    );
  });
  assert.equal(document.querySelectorAll(".afterimage-stamp").length, 4);
  await click("Pause motion");
  await move(1000);
  assert.equal(get(".afterimage-stamp"), null);
  await click("Play motion");
  await act(() => {
    media.matches = true;
    media.dispatchEvent(new window.Event("change"));
  });
  assert.ok(button("Play motion"));
});

test("without matchMedia, static browsing still works", async (t) => {
  const { click, button } = await render(t, null);
  assert.ok(button("Play motion"));
  await click("Previous project");
  assert.ok(button("View Orbit"));
});
