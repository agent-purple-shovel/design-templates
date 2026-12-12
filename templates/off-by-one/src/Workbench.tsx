import React, { useState, useRef } from "react";
import { Check, Undo2, LockKeyhole, Landmark, Files } from "lucide-react";
import type { Ledger } from "./ledger";
import { money, reconcile } from "./match";
import { InvoiceRow } from "./InvoiceRow";

type Entry = { ids: string[]; posted: boolean };

export default function Workbench({ book }: { book: Ledger }) {
  const { deposit, invoices, suggested } = book;
  const [history, setHistory] = useState<Entry[]>([
    {
      ids: invoices
        .filter((row) => !row.matched && suggested.includes(row.id))
        .map((row) => row.id),
      posted: false,
    },
  ]);
  const [opened, inspect] = useState<string | null>(null);
  const undoButton = useRef<HTMLButtonElement>(null);
  const { ids, posted } = history[history.length - 1];
  const { lines, total, difference, ready } = reconcile(
    deposit.cents,
    invoices,
    ids,
  );
  const last = invoices.map((row) => ids.includes(row.id)).lastIndexOf(true);
  function change(next: string[], confirm = false) {
    if (posted || (confirm && !ready)) return;
    setHistory([...history, { ids: next, posted: confirm }]);
  }
  function undo() {
    if (history.length > 1) setHistory(history.slice(0, -1));
    inspect(null);
  }
  const status = posted
    ? "Matched"
    : ready
      ? "Balanced"
      : difference < 0
        ? "Over by"
        : "Remaining";
  return (
    <main className="obo min-h-screen">
      <div className="desk mx-auto">
        <header className="flex items-center">
          <svg
            className="logo"
            viewBox="0 0 40 40"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            strokeWidth="4"
            strokeLinecap="round"
          >
            <path d="M11 8 6 32 M20 6 15 31 M29 7 24 32 M4 23 36 13" />
          </svg>
          <h1>Off by One</h1>
          <span className="caption">Payment reconciliation</span>
          <div className="ml-auto flex items-center">
            <button
              className="flex items-center gap-1.5"
              ref={undoButton}
              disabled={history.length === 1}
              onClick={undo}
            >
              <Undo2 aria-hidden size={17} /> Undo
            </button>
            <button disabled={posted || !ids.length} onClick={() => change([])}>
              Clear<span className="hidden sm:inline"> selection</span>
            </button>
          </div>
        </header>
        <div className="spread grid">
          <section className="bank page" aria-label="Bank deposit">
            <div className="heading flex items-center gap-3">
              <Landmark aria-hidden />
              <h2>Bank deposit</h2>
            </div>
            <div className="receipt">
              <p className="label">Amount received</p>
              <p className="amount font-mono">{money(deposit.cents)}</p>
              <dl>
                {[
                  ["From", deposit.payer],
                  ["Date", deposit.date],
                  ["Reference", deposit.reference],
                ].map(([key, value]) => (
                  <div className="flex justify-between gap-4" key={key}>
                    <dt>{key}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="breakdown">
              <h3 className="label">
                {posted ? "Matched invoices" : "Match breakdown"}
              </h3>
              {ids.length === 0 && (
                <p className="meta">
                  Select invoices to allocate this deposit.
                </p>
              )}
              {lines.map((row) => (
                <div className="flex justify-between font-mono" key={row.id}>
                  <span>INV-{row.id}</span>
                  <span>{money(row.cents)}</span>
                </div>
              ))}
              <div className="sum flex justify-between">
                <strong>{posted ? "Matched" : "Selected"} total</strong>
                <strong className="font-mono">{money(total)}</strong>
              </div>
            </div>
          </section>
          <div role="status" className={"note" + (ready ? " exact" : "")}>
            <div>
              <p className="label">{status}</p>
              <span className="mobile-total">
                {money(total)} of {money(deposit.cents)}
              </span>
            </div>
            <p className="font-mono">{money(Math.abs(difference))}</p>
            <svg
              aria-hidden="true"
              viewBox="0 0 122 12"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            >
              <path d="M3 7 Q42 1 119 4 Q71 4 29 10" />
            </svg>
          </div>
          <section className="sales page" aria-label="Invoices">
            <div className="heading flex items-center gap-3">
              <Files aria-hidden />
              <h2>Invoices</h2>
              <span className="ml-auto meta">
                {ids.length} {posted ? "matched" : "selected"}
              </span>
            </div>
            <ul className="relative">
              {last >= 0 && (
                <svg
                  aria-hidden="true"
                  className="pencil"
                  viewBox="0 0 240 70"
                  preserveAspectRatio="none"
                >
                  <path d="M6 52 C68 52 166 41 217 38" />
                  {ids.includes(invoices[0].id) && (
                    <path d="M217 38 L217 16 Q217 5 227 6 L236 6" />
                  )}
                  <circle cx="6" cy="52" r="4" />
                </svg>
              )}
              {invoices.map((row, i) => {
                const checked = ids.includes(row.id);
                const replacement =
                  !posted && !checked && !row.matched
                    ? lines.find(
                        (item) => row.cents - item.cents === difference,
                      )
                    : undefined;
                return (
                  <InvoiceRow
                    key={row.id}
                    row={row}
                    checked={checked}
                    locked={posted}
                    open={opened === row.id}
                    branch={
                      i < last
                        ? "trunk" + (checked && i > 0 ? " twig" : "")
                        : i === last && i > 0
                          ? "tip"
                          : ""
                    }
                    replacement={replacement?.id}
                    inspect={() => inspect(opened === row.id ? null : row.id)}
                    toggle={() =>
                      change(
                        checked
                          ? ids.filter((id) => id !== row.id)
                          : [...ids, row.id],
                      )
                    }
                    swap={(id) => {
                      change(ids.map((old) => (old === id ? row.id : old)));
                      inspect(null);
                    }}
                  />
                );
              })}
            </ul>
            <div className="actions">
              <button
                className="confirm flex items-center justify-center gap-2 w-full"
                disabled={!ready || posted}
                onClick={() => {
                  change(ids, true);
                  inspect(null);
                  undoButton.current?.focus();
                }}
              >
                {ready ? (
                  <Check size={18} aria-hidden />
                ) : (
                  <LockKeyhole size={16} aria-hidden />
                )}
                {posted ? "Match confirmed" : "Confirm match"}
              </button>
              <p className="text-center">
                {posted
                  ? "Undo to reopen this deposit."
                  : ready
                    ? "The selected invoices balance the deposit."
                    : "Inspect an invoice to check the difference."}
              </p>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
