import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";

const hooks = registerHooks({
  load(url, context, next) {
    return url.endsWith(".css")
      ? { format: "module", shortCircuit: true, source: "" }
      : next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
hooks.deregister();

async function mount(t, reduced = false) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const media = new window.EventTarget();
  media.matches = reduced;
  window.matchMedia = () => media;
  window.HTMLCanvasElement.prototype.getContext = () => null;
  window.HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  window.HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new window.Event("close"));
  };
  const root = createRoot(document.querySelector("#root"));
  await act(() => root.render(createElement(App)));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  const get = (s) => document.querySelector(s);
  const click = (s) => act(() => get(s).click());
  const key = (k) =>
    act(() =>
      get(".tidal-scroll").dispatchEvent(
        new window.KeyboardEvent("keydown", { key: k, bubbles: true }),
      ),
    );
  return { get, click, key, media, window };
}

test("descend with keyboard, bound depth at both ends and return without canvas", async (t) => {
  const { get, click, key } = await mount(t);
  const check = (zone, metres) => {
    assert.match(
      get("[aria-current]").getAttribute("aria-label"),
      new RegExp(zone),
    );
    assert.equal(get(".tidal-depth").textContent, metres);
  };
  await key("ArrowUp");
  check("Sunlight", "12 m");
  await click("section:not([inert]) .tidal-action");
  check("Twilight", "500 m");
  await key("PageDown");
  check("Midnight", "1,500 m");
  await key("End");
  await key("ArrowDown");
  check("Abyssal", "4,500 m");
  await click("section:not([inert]) .tidal-action");
  check("Sunlight", "12 m");
  await click("nav button:nth-child(3)");
  await key("ArrowUp");
  check("Twilight", "500 m");
});
test("open conservation notes without moving the dive behind the guide", async (t) => {
  const { get, click, key } = await mount(t);
  await click(".tidal-tag");
  assert.equal(get("dialog").open, true);
  assert.equal(get("h2").textContent, "Whale shark");
  await key("End");
  await click("dialog .tidal-action");
  await click(".tidal-entry:last-child");
  assert.match(get("dialog").textContent, /nurseries/);
  await click("dialog .tidal-round");
  assert.equal(get("dialog").open, false);
  assert.equal(get(".tidal-depth").textContent, "12 m");
  await click(".tidal-guide");
  assert.equal(get("h2").textContent, "Life by depth");
});
test("honour reduced motion at startup and when it changes, with reversible playback", async (t) => {
  const { get, click, media, window } = await mount(t, true);
  const still = () => get(".tidal-animal svg").dataset.still;
  assert.equal(still(), "true");
  await click('[aria-label="Play animation"]');
  assert.equal(still(), "false");
  await act(() => media.dispatchEvent(new window.Event("change")));
  assert.equal(still(), "true");
  await click('[aria-label="Play animation"]');
  await click('[aria-label="Pause animation"]');
  assert.equal(still(), "true");
});
test("interpolate scroll depth, clamping overscroll", async (t) => {
  const { get, window } = await mount(t);
  const el = get(".tidal-scroll");
  Object.defineProperty(el, "clientHeight", { value: 600 });
  for (const [offset, value] of [
    [300, "256 m"],
    [2500, "4,500 m"],
    [-50, "12 m"],
  ]) {
    el.scrollTop = offset;
    await act(() => el.dispatchEvent(new window.Event("scroll")));
    assert.equal(get(".tidal-depth").textContent, value);
  }
});
