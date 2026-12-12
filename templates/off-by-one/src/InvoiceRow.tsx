import React, { useRef } from "react";
import { Check, ChevronDown, ArrowLeftRight } from "lucide-react";
import type { Invoice } from "./ledger";
import { money } from "./match";

type Props = {
  row: Invoice;
  checked: boolean;
  locked: boolean;
  open: boolean;
  branch: string;
  replacement?: string;
  inspect: () => void;
  toggle: () => void;
  swap: (id: string) => void;
};
export function InvoiceRow({
  row,
  checked,
  locked,
  open,
  branch,
  replacement,
  inspect,
  toggle,
  swap,
}: Props) {
  const box = useRef<HTMLInputElement>(null);
  const paid = row.matched || (locked && checked);
  return (
    <li className={branch}>
      <div className="line flex items-center">
        <label className="relative grid place-items-center">
          <input
            ref={box}
            type="checkbox"
            checked={checked}
            disabled={locked || row.matched}
            aria-label={`Select invoice ${row.id}, ${row.title}`}
            onChange={toggle}
          />
          {checked && (
            <Check
              aria-hidden
              size={19}
              strokeWidth={3}
              className="absolute pointer-events-none"
            />
          )}
        </label>
        <button
          className="details flex flex-1 items-center min-w-0 gap-2 text-left"
          aria-expanded={open}
          onClick={inspect}
        >
          <span className="min-w-0 flex-1">
            <strong className="block">{row.title}</strong>
            <span className="meta font-mono">
              INV-{row.id} · {paid ? "Matched" : row.date}
            </span>
          </span>
          <span className="value font-mono">{money(row.cents)}</span>
          <ChevronDown
            aria-hidden
            size={16}
            className={open ? "rotate-180" : ""}
          />
        </button>
      </div>
      {open && (
        <div className="detail">
          <p>{row.detail}</p>
          {replacement && (
            <button
              className="flex items-center gap-2"
              onClick={() => {
                box.current?.focus();
                swap(replacement);
              }}
            >
              <ArrowLeftRight aria-hidden size={15} />
              Swap in for INV-{replacement}
            </button>
          )}
        </div>
      )}
    </li>
  );
}
