import test from "node:test";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";

const css = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/folio/src/folio.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
css.deregister();

test("Folio notebook", async (t) => {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(globalThis, {
    window,
    document,
    IS_REACT_ACT_ENVIRONMENT: true,
  });
  window.HTMLCanvasElement.prototype.getContext = () => null;
  Object.assign(window.HTMLDialogElement.prototype, {
    showModal() {
      this.open = true;
    },
    close() {
      this.open = false;
    },
  });
  const { createRoot } = await import("react-dom/client");
  const find = (s) => document.querySelector(s);
  const root = createRoot(find("#root"));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  function button(label, scope = "") {
    const match = [...document.querySelectorAll(scope + " button")].find(
      (b) => (b.getAttribute("aria-label") ?? b.textContent) === label,
    );
    assert.ok(match, label);
    return match;
  }
  const click = async (label, scope) => act(() => button(label, scope).click());
  const fill = async (value) =>
    act(() => {
      const field = find("dialog textarea, dialog input");
      field.value = value;
      field.dispatchEvent(new window.Event("input", { bubbles: true }));
    });
  await act(() => root.render(createElement(App)));
  await t.test("search handles empty results and finds body text", async () => {
    await click("Search");
    await fill("no matches for this");
    assert.match(find("dialog").textContent, /No pages found/);
    await fill("TEA-TREES");
    const enter = new window.KeyboardEvent("keydown", {
      key: "Enter",
      bubbles: true,
      cancelable: true,
    });
    await act(() => {
      find("dialog input").dispatchEvent(enter);
    });
    assert.equal(
      enter.defaultPrevented,
      true,
      "Enter must not activate the restored search trigger",
    );
    assert.equal(find("dialog"), null);
    assert.equal(find("h1").textContent, "Survey map");
    await click("Coastal field notes", "footer");
  });
  await t.test("reply, resolve and reopen a passage", async () => {
    await click("a short window at low tide");
    assert.ok(button("Reply").disabled);
    await fill("Recorded on the map.");
    await click("Reply");
    await click("Resolve");
    await click("Close");
    assert.equal(find(".folio-mark").textContent, "the high-water line");
    await click("Comments");
    await act(() => find(".folio-thread button").click());
    assert.match(find("dialog").textContent, /Recorded on the map/);
    await click("Reopen");
    await click("Close");
    assert.equal(find(".folio-mark").textContent, "a short window at low tide");
  });
  await t.test(
    "validate edits, follow a new link and return by its derived backlink",
    async () => {
      await click("Edit page");
      for (const bad of [" ", "[[Unfinished", "[[Missing page]]"]) {
        await fill(bad);
        assert.ok(button("Save changes").disabled);
        assert.ok(find("[role=alert]"));
      }
      await fill("Walk inland. See ");
      await click("Insert link");
      await click("Glossary", "dialog");
      await click("Save changes");
      await click("Glossary", "article");
      assert.equal(find("h1").textContent, "Glossary");
      await click("Coastal field notes", "footer");
      assert.match(find("article").textContent, /Walk inland/);
    },
  );
  await t.test(
    "restoring preserves the edit and reattaches comments",
    async () => {
      await click("Version history");
      assert.ok(button("Restore version").disabled);
      await act(() => find(".folio-options button:nth-child(2)").click());
      await click("Restore version");
      assert.doesNotMatch(find("article").textContent, /Walk inland/);
      await click("a short window at low tide");
      assert.match(find("dialog").textContent, /Recorded on the map/);
      await click("Close");
      await click("Version history");
      await act(() => find(".folio-options button:nth-child(2)").click());
      assert.match(find(".folio-preview").textContent, /Walk inland/);
      await click("Close");
      await click("Glossary", ".folio-branch");
      assert.match(find("footer").textContent, /No other pages/);
    },
  );
});
