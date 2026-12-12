import test from "node:test";
import assert from "node:assert/strict";
import { JSDOM } from "jsdom";
import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { reconcile } from "./src/match.ts";

import { ledger } from "./src/ledger.ts";
import Workbench from "./src/Workbench.tsx";

test("balances a different batch in integer cents and rejects duplicate or settled rows", () => {
  const invoices = [
    { id: "A", cents: 10 },
    { id: "B", cents: 20 },
    { id: "C", cents: 30, matched: true },
  ];
  assert.equal(reconcile(30, invoices, ["A", "B"]).ready, true);
  assert.equal(reconcile(29, invoices, ["A", "B"]).difference, -1);
  for (const ids of [["A", "A", "A"], ["C"], ["missing"]])
    assert.equal(reconcile(30, invoices, ids).ready, false);
  assert.equal(
    reconcile(
      30,
      [
        { id: "A", cents: 10.5 },
        { id: "B", cents: 19.5 },
      ],
      ["A", "B"],
    ).ready,
    false,
  );
});

async function render(t, props = { book: ledger }) {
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
  await act(() => root.render(createElement(Workbench, props)));
  return {
    document,
    button: (name) =>
      Array.from(document.querySelectorAll("button")).find((b) =>
        b.textContent.includes(name),
      ),
    box: (id) => document.querySelector('input[aria-label*="' + id + '"]'),
  };
}
const click = (el) => act(() => el.click());
test("inspect, swap, post once and undo both pages", async (t) => {
  const { document, button, box } = await render(t);
  const note = () => document.querySelector('[role="status"]').textContent;
  assert.match(note(), /\$0\.01/);
  assert.ok(button("Confirm match").disabled);
  await click(button("Packaging design"));
  assert.match(document.body.textContent, /two box sizes/);
  await click(button("Swap"));
  assert.ok(!box("1045").checked && box("1048").checked);
  assert.match(note(), /\$0\.00/);
  await click(button("Confirm match"));
  assert.match(note(), /Matched/);
  assert.ok(box("1048").disabled && box("1042").disabled);
  assert.ok(!button("Confirm match"));
  assert.match(
    document.querySelector(".bank").textContent,
    /Matched total\$1,240.00/,
  );
  assert.ok(button("Clear").disabled);
  await click(button("Undo"));
  assert.match(
    document.querySelector(".bank").textContent,
    /Selected total\$1,240.00/,
  );
  assert.ok(!box("1048").disabled && box("1048").checked);
  assert.ok(!button("Confirm match").disabled);
  await click(button("Undo"));
  assert.ok(box("1045").checked && !box("1048").checked);
  assert.match(note(), /\$0\.01/);
  await click(button("Clear"));
  assert.match(note(), /1,240\.00/);
  assert.ok(button("Confirm match").disabled);
});
test("replaced ledger supports manual selection and overpayment recovery", async (t) => {
  const { document, button, box } = await render(t, {
    book: {
      deposit: {
        payer: "Little Kite",
        reference: "LK",
        date: "3 Jul",
        cents: 300,
      },
      suggested: ["K3"],
      invoices: [100, 200, 50, 300].map((cents, i) => ({
        id: "K" + i,
        title: "Proof " + i,
        matched: i === 3,
        date: "1 Jul",
        detail: "New print run",
        cents,
      })),
    },
  });
  assert.match(document.body.textContent, /Little Kite/);
  assert.ok(box("K3").disabled && !box("K3").checked);
  for (const i of [2, 1, 0]) await click(box("K" + i));
  assert.match(document.querySelector('[role="status"]').textContent, /0\.50/);
  assert.ok(button("Confirm match").disabled);
  await click(box("K2"));
  assert.ok(!button("Confirm match").disabled);
});
