import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { Festival } from "./src/Festival";

async function mount(t, setup = () => {}) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  setup(window);
  window.HTMLDialogElement.prototype.showModal ??= function () {
    this.open = true;
  };
  window.HTMLDialogElement.prototype.close ??= function () {
    this.open = false;
  };
  const one = (selector) => document.querySelector(selector);
  const root = createRoot(one("#root"));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  await act(() => root.render(createElement(Festival)));
  const click = (selector) => act(() => one(selector).click());
  return {
    one,
    click,
    label: (name) => click('[aria-label="' + name + '"]'),
    window,
  };
}

test("add overlapping sets, change days and resolve clashes down to an empty plan", async (t) => {
  const { one, click, label } = await mount(t);
  await label("Add Sine Relay to my plan");
  await label("Add Vanta to my plan");
  await label("Add Ossa to my plan");
  assert.match(
    one("main li:nth-child(2) .frequency-clash").textContent,
    /Vanta, Ossa/,
  );
  await label("Remove Ossa from my plan");
  await click(".frequency-days button:last-child");
  await label("Add Minor Arc to my plan");
  await click("nav .frequency-plan");
  assert.equal(one("dialog").open, true);
  assert.deepEqual(
    Array.from(one("dialog").querySelectorAll("strong"), (s) => s.textContent),
    ["Vanta", "Sine Relay", "Minor Arc"],
  );
  assert.equal(one("dialog").querySelectorAll(".frequency-clash").length, 2);
  await click('dialog [aria-label="Remove Vanta from my plan"]');
  assert.equal(one("dialog .frequency-clash"), null);
  await click('dialog [aria-label="Remove Sine Relay from my plan"]');
  await click('dialog [aria-label="Remove Minor Arc from my plan"]');
  assert.match(one("dialog").textContent, /empty/);
  assert.equal(one("nav b").textContent, "0");
  await label("Close plan");
  assert.equal(one("dialog").open, false);
});

test("silent navigation wraps and unsupported audio stays reversible", async (t) => {
  const { click, label, one } = await mount(t);
  await label("Previous set");
  assert.equal(one("h2").textContent, "Axon");
  assert.equal(one("[role=status]"), null);
  await click(".frequency-play");
  assert.match(one("[role=status]").textContent, /unavailable/);
  await label("Next set");
  assert.equal(one("h2").textContent, "Nova Kai");
  assert.equal(one("[role=status]"), null);
});

test("reduced motion starts still, resumes, cancels frames and removes listeners", async (t) => {
  let frames = 0,
    listener;
  const { label } = await mount(t, (w) => {
    w.matchMedia = () => ({
      matches: true,
      addEventListener: (_, fn) => (listener = fn),
      removeEventListener: (_, fn) => {
        assert.equal(fn, listener);
        listener = null;
      },
    });
    w.CanvasRenderingContext2D = class {};
    w.HTMLCanvasElement.prototype.getContext = () => ({
      createImageData: () => ({ data: new Uint8Array(4) }),
      putImageData() {},
    });
    w.requestAnimationFrame = () => ++frames;
    w.cancelAnimationFrame = (id) => {
      if (id) frames--;
    };
  });
  t.after(() => {
    assert.equal(frames, 0);
    assert.equal(listener, null);
  });
  assert.equal(frames, 0);
  await label("Resume visuals");
  assert.equal(frames, 1);
  await label("Pause visuals");
  assert.equal(frames, 0);
  await label("Resume visuals");
});

test("playback is opt-in, ignores stale resumes and releases audio on stop and unmount", async (t) => {
  const pending = [];
  let closed = 0,
    started = 0,
    connected = 0;
  const { label, click } = await mount(t, (w) => {
    w.AudioContext = class {
      currentTime = 0;
      destination = {};
      resume() {
        return new Promise((resolve) => pending.push(resolve));
      }
      async close() {
        closed++;
      }
      createAnalyser() {
        return {
          connect: (dest) => {
            assert.equal(dest, this.destination);
            connected++;
          },
        };
      }
      createGain() {
        return {
          gain: {
            setValueAtTime() {},
            linearRampToValueAtTime() {},
            exponentialRampToValueAtTime() {},
          },
          connect() {},
        };
      }
      createOscillator() {
        return {
          frequency: { setValueAtTime() {}, exponentialRampToValueAtTime() {} },
          connect: (node) => node,
          start() {
            started++;
          },
          stop() {},
        };
      }
    };
  });
  t.after(() => assert.equal(closed, 3));
  await label("Next set");
  assert.equal(pending.length, 0);
  await click(".frequency-play");
  await label("Next set");
  assert.equal(closed, 1);
  await act(async () => pending.shift()());
  assert.equal(started, 0);
  await act(async () => pending.shift()());
  assert.equal(connected, 1);
  assert.ok(started > 0);
  await label("Stop Sine Relay");
  assert.equal(closed, 2);
  await label("Play Vanta");
  await act(async () => pending.shift()());
});
