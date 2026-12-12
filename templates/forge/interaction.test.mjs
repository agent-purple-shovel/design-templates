import { registerHooks } from "node:module";
import assert from "node:assert/strict";
import test from "node:test";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { parse, examples } from "./src/language.ts";

const css = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/forge/src/forge.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
css.deregister();

test("only bounded drawing commands, whole hex colours and supported shapes reach the renderer", () => {
  for (const { source } of examples) assert.ok(parse(source).scene);
  for (const invalid of [
    "__proto__ 1",
    "constructor 0",
    "paper url(#a)",
    "ink #ff5722;",
    "ink #000000 onload",
    "spin 1e2",
    "copies 481",
    "copies 1.5",
    "stroke Infinity",
    "tube NaN",
    "orbit 0 2",
    "orbit 2 13",
    "wave 1 2",
    "draw image",
    "draw rings\ntube 2",
    "ink #aabbcc\n".repeat(13),
  ]) {
    const result = parse("// test\n" + invalid + "\ndraw rings");
    assert.ok(result.error, invalid);
    assert.equal(result.scene, undefined);
  }
  assert.equal(parse("").error.line, 1);
  assert.equal(parse("\n".repeat(100) + "draw rings").error.line, 101);
  assert.ok(parse("//" + "a".repeat(4096) + "\ndraw rings").error);
  assert.equal(parse("stroke 0.5\ncopies 480\ndraw frames").scene.stroke, 0.5);
});

test("edit live, retain the last print on a line error, undo, redo and switch examples", async (t) => {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
    getComputedStyle: window.getComputedStyle.bind(window),
  });
  const { createRoot } = await import("react-dom/client");
  const find = (s) => document.querySelector(s);
  const root = createRoot(find("#root"));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  await act(() => root.render(createElement(App)));
  const field = find("textarea");
  const input = async (value) =>
    act(() => {
      Object.getOwnPropertyDescriptor(
        window.HTMLTextAreaElement.prototype,
        "value",
      ).set.call(field, value);
      field.dispatchEvent(new window.Event("input", { bubbles: true }));
    });
  const button = (name) => find('[aria-label="' + name + '"]');
  const click = async (name) => act(() => button(name).click());
  const art = () => find(".forge-art svg");
  const source = "copies 7\nink #00ffee\ndraw rings";
  await input(source);
  assert.equal(art().querySelectorAll("ellipse").length, 7);
  assert.equal(
    art().querySelector("ellipse").getAttribute("stroke"),
    "rgb(0,255,238)",
  );
  const previous = art().outerHTML;
  await input(source.replace("#00ffee", "<script>"));
  assert.equal(art().outerHTML, previous);
  assert.equal(find("script"), null);
  assert.match(find('[role="status"]').textContent, /Line 2/);
  assert.ok(button("Export SVG").disabled);
  await act(() => find(".forge-error").click());
  assert.equal(
    field.value.slice(field.selectionStart, field.selectionEnd),
    "ink <script>",
  );
  await click("Undo");
  assert.equal(field.value, source);
  assert.equal(button("Export SVG").disabled, false);
  await click("Redo");
  assert.equal(field.getAttribute("aria-invalid"), "true");
  await act(() =>
    field.dispatchEvent(
      new window.KeyboardEvent("keydown", {
        ctrlKey: true,
        key: "z",
        bubbles: true,
      }),
    ),
  );
  await click("Examples");
  await click("Solar Flare");
  assert.equal(art().querySelectorAll("g rect").length, 160);
  assert.equal(button("Redo").disabled, true);
  await click("Undo");
  assert.equal(field.value, source);
  assert.equal(art().outerHTML, previous);
});
