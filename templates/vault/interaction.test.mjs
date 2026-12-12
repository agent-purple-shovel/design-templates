import assert from "node:assert/strict";
import test from "node:test";
import { registerHooks } from "node:module";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";

const styles = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/vault/src/vault.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
styles.deregister();

async function renderVault(t) {
  const { window } = new JSDOM('<div id="root"></div>');
  const { document } = window;
  Object.assign(window.HTMLDialogElement.prototype, {
    showModal() {
      this.open = true;
    },
    close() {
      this.open = false;
    },
  });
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
  const find = (s) => document.querySelector(s);
  const click = async (label) =>
    act(() =>
      [...document.querySelectorAll("button")]
        .find(
          (b) =>
            (b.getAttribute("aria-label") ?? b.textContent.trim()) === label,
        )
        .click(),
    );
  const enter = async (value) =>
    act(() => {
      const input = find("input[name=shares]");
      Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        "value",
      ).set.call(input, value);
      input.dispatchEvent(new window.Event("input", { bubbles: true }));
    });
  await act(() => root.render(createElement(App)));
  const cash = () => find(".vault-cash").textContent;
  return { click, enter, find, cash, window };
}
test("preview leaves balances intact, simulated buy reconciles with history and can be undone", async (t) => {
  const { click, enter, find, cash } = await renderVault(t);
  assert.equal(cash(), "$18,450.00");
  await click("Buy");
  await enter("2");
  await click("Preview trade");
  assert.match(find("dialog").textContent, /\$369\.24/);
  assert.equal(cash(), "$18,450.00");
  await click("Simulate buy");
  assert.equal(cash(), "$18,080.76");
  assert.match(find(".vault-position").textContent, /162/);
  await click("Trade history");
  assert.match(find("tbody tr").textContent, /ASTR.*369\.24.*18,080\.76/);
  await click("Undo last trade");
  assert.equal(cash(), "$18,450.00");
  await click("Portfolio");
  assert.match(find(".vault-position").textContent, /160/);
});

test("reject overdrafts, fractional shares and overselling, then sell out and reopen", async (t) => {
  const { click, enter, find, cash } = await renderVault(t);
  await click("Buy");
  for (const input of ["100", "0", "-1", "0.5", "1e2", "", "abc"]) {
    await enter(input);
    assert.ok(find("[role=alert]"), input);
    assert.equal(find("button[type=submit]").disabled, true);
  }
  await click("Close");
  await click("Sell");
  await enter("161");
  assert.match(find("[role=alert]").textContent, /only hold 160/);
  assert.equal(find("button[type=submit]").disabled, true);
  await click("Max 160");
  await click("Preview trade");
  await click("Edit");
  assert.equal(cash(), "$18,450.00");
  await click("Preview trade");
  await click("Simulate sell");
  assert.equal(cash(), "$47,989.20");
  assert.match(find('[aria-label="Inspect ASTR"]').textContent, /Sold out/);
  assert.equal(find(".vault-actions .vault-secondary").disabled, true);
  await click("Buy");
  await click("Preview trade");
  await click("Simulate buy");
  assert.equal(cash(), "$47,804.58");
  assert.match(find(".vault-position").textContent, /Avg. cost\$184\.62/);
  await click("Undo");
  assert.equal(cash(), "$47,989.20");
});

test("switch assets and inspect a different candle without changing the quote", async (t) => {
  const { click, find, window } = await renderVault(t);
  await click("Inspect ORBT");
  await click("1D");
  assert.match(find(".vault-quote").textContent, /246\.18.*1\.25%/);
  const slider = find('[aria-label="Inspect price"]');
  const latest = slider.getAttribute("aria-valuetext");
  await act(() => {
    Object.getOwnPropertyDescriptor(
      window.HTMLInputElement.prototype,
      "value",
    ).set.call(slider, "8");
    slider.dispatchEvent(new window.Event("input", { bubbles: true }));
  });
  assert.notEqual(slider.getAttribute("aria-valuetext"), latest);
  assert.match(find(".vault-quote").textContent, /246\.18/);
  await click("1Y");
  assert.match(slider.getAttribute("aria-valuetext"), /C \$246\.18/);
  await click("Line chart");
  assert.ok(find(".vault-plot polyline"));
});
