import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";

const css = registerHooks({
  load(url, context, next) {
    if (url.endsWith("/pipeline/src/pipeline.css"))
      return { format: "module", source: "", shortCircuit: true };
    return next(url, context);
  },
});
const { default: App } = await import("./src/App.tsx");
css.deregister();

async function mount(t) {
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
    FormData: window.FormData,
    IS_REACT_ACT_ENVIRONMENT: true,
    requestAnimationFrame: window.setTimeout.bind(window),
  });
  window.HTMLElement.prototype.scrollIntoView = () => {};
  const get = (selector) => document.querySelector(selector);
  const { createRoot } = await import("react-dom/client");
  const root = createRoot(get("#root"));
  await act(() => root.render(createElement(App)));
  t.after(async () => {
    await act(() => root.unmount());
    window.close();
  });
  const click = (selector) => act(() => get(selector).click());
  const filter = async (value) => {
    const select = get('[aria-label="Filter by owner"]');
    select.value = value;
    await act(() =>
      select.dispatchEvent(new window.Event("change", { bubbles: true })),
    );
  };
  const stage = (name) => get('section[aria-label="' + name + '"]');
  return { get, click, stage, filter, window };
}

test("move a filtered lead to Won, reconcile both totals and undo into the empty stage", async (t) => {
  const { get, stage, click, filter } = await mount(t);
  await filter("1");
  const lead = stage("Lead"),
    won = stage("Won");
  const card = '[data-deal="0"]';
  assert.equal(lead.querySelector("strong").textContent, "$18,400");
  assert.ok(won.querySelector(".pipeline-vacant"));
  const before = get(".pipeline-summary").textContent;
  await click(card);
  assert.match(get("dialog").textContent, /Pip Taylor/);
  await click(".pipeline-destination:last-child");
  assert.ok(won.querySelector(card));
  assert.ok(lead.querySelector(".pipeline-vacant"));
  assert.equal(lead.querySelector("strong").textContent, "$0");
  assert.equal(won.querySelector("strong").textContent, "$18,400");
  assert.match(get(".pipeline-summary").textContent, /134,500.*18,400/);
  await click(".pipeline-undo button");
  assert.equal(get(".pipeline-summary").textContent, before);
  assert.ok(lead.querySelector(card));
  assert.equal(get(".pipeline-undo"), null);
});

test("ignore unrelated drops and same-stage drags, then move and undo across filters", async (t) => {
  const { get, stage, click, filter, window } = await mount(t);
  const deal = get('[data-deal="1"]');
  const event = (node, type) =>
    act(() =>
      node.dispatchEvent(
        Object.assign(
          new window.Event(type, { bubbles: true, cancelable: true }),
          { dataTransfer: { setData() {} } },
        ),
      ),
    );
  await event(stage("Won"), "drop");
  await event(deal, "dragstart");
  await event(stage("Lead"), "drop");
  assert.equal(get(".pipeline-undo"), null);
  await event(deal, "dragstart");
  await event(stage("Proposal"), "dragover");
  await event(stage("Proposal"), "drop");
  assert.equal(
    stage("Proposal").querySelector("strong").textContent,
    "$135,300",
  );
  await filter("1");
  await click(".pipeline-undo button");
  await filter("0");
  assert.ok(stage("Lead").querySelector('[data-deal="1"]'));
  assert.equal(
    stage("Proposal").querySelector("strong").textContent,
    "$125,700",
  );
});

test("create a deal in the selected stage, reject invalid amounts and undo creation", async (t) => {
  const { get, stage, click } = await mount(t);
  await click('[aria-label="Add deal to Proposal"]');
  for (const [name, value] of Object.entries({
    company: "Hill Road",
    contact: "Lili Day",
    project: "Growth",
    date: "2026-09-10",
    value: "-1",
  }))
    get('[name="' + name + '"]').value = value;
  await click("form button");
  assert.ok(get("dialog"));
  get('[name="value"]').value = "300";
  await click("form button");
  assert.match(stage("Proposal").textContent, /Hill Road/);
  assert.equal(
    stage("Proposal").querySelector("strong").textContent,
    "$126,000",
  );
  await click(".pipeline-undo button");
  assert.doesNotMatch(stage("Proposal").textContent, /Hill Road/);
});
