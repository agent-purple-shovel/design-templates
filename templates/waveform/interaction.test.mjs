import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { createScore, duration } from "./src/score.ts";

const css = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/waveform/src/waveform.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
css.deregister();

test("swing delays the offbeat without changing the length of a bar", () => {
  const score = createScore(0);
  assert.ok(duration(score, 1) > duration(score, 2));
  assert.ok(
    Math.abs(duration(score, 1) + duration(score, 2) - 30 / score.tempo) <
      1e-10,
  );
});

test("program hits, isolate a voice, recover a silent pattern and release pending audio", async (t) => {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  const root = createRoot(document.querySelector("#root"));
  const sessions = [];
  let timer;
  window.setInterval = (callback) => {
    timer = callback;
    return 1;
  };
  window.clearInterval = (id) => {
    assert.equal(id, 1);
    timer = undefined;
  };
  const previous = globalThis.AudioContext;
  globalThis.AudioContext = class {
    constructor() {
      sessions.push(this);
    }
    gains = [];
    sampleRate = 44100;
    currentTime = 0;
    createGain() {
      const gain = {
        setTargetAtTime(value) {
          this.target = value;
        },
      };
      this.gains.push(gain);
      return { gain, connect: (node) => node, disconnect() {} };
    }
    createAnalyser() {
      return { connect: (node) => node };
    }
    createBuffer() {
      return { getChannelData: () => new Float32Array(8) };
    }
    resume() {
      return new Promise((resolve, reject) => {
        this.ready = resolve;
        this.fail = reject;
      });
    }
    async close() {
      this.closed = true;
    }
  };
  t.after(() => {
    window.close();
    globalThis.AudioContext = previous;
  });
  await act(() => root.render(createElement(App)));
  const find = (label) =>
    document.querySelector('[aria-label="' + label + '"]');
  const press = (label) => act(() => find(label).click());
  const on = (label) => find(label).getAttribute("aria-pressed");
  const status = () => document.querySelector("[role=status]")?.textContent;
  assert.equal(on("Kick step 2"), "false");
  await press("Kick step 2");
  assert.equal(on("Kick step 2"), "true");
  await press("Increase tempo");
  assert.equal(
    document.querySelector(".waveform-tempo strong").textContent,
    "119",
  );
  await press("Solo Kick");
  assert.equal(
    document.querySelectorAll(".waveform-row[data-muted=true]").length,
    5,
  );
  await press("Mute Kick");
  assert.match(status(), /Silent mix/);
  await press("Reset mix");
  assert.equal(status(), undefined);
  await press("Clear");
  assert.match(status(), /Empty pattern/);
  assert.equal(find("Clear").disabled, true);
  await press("Undo");
  assert.equal(on("Kick step 2"), "true");
  await press("Redo");
  assert.equal(on("Kick step 2"), "false");
  await press("Randomise");
  assert.equal(on("Kick step 1"), "true");
  assert.equal(sessions.length, 0);
  await press("Play");
  await act(async () => sessions[0].fail(new Error("blocked")));
  assert.match(status(), /Audio unavailable/);
  assert.ok(sessions[0].closed);
  await press("Play");
  await press("Stop");
  assert.ok(sessions[1].closed);
  await act(async () => sessions[1].ready());
  assert.equal(status(), undefined);
  await press("Play");
  await act(async () => sessions[2].ready());
  assert.equal(status(), undefined);
  assert.equal(typeof timer, "function");
  const kick = sessions[2].gains[1];
  assert.equal(kick.target, 0.86);
  await press("Mute Kick");
  assert.equal(kick.target, 0);
  await act(() => root.unmount());
  assert.ok(sessions[2].closed);
  assert.equal(timer, undefined);
});
