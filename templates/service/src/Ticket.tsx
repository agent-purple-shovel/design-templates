import React, { useLayoutEffect, useRef, type ReactNode } from "react";
import {
  Minus,
  Plus,
  X,
  Users,
  ChefHat,
  Pencil,
  ReceiptText,
  Check,
  ArrowLeft,
} from "lucide-react";
import {
  money,
  total,
  remaining,
  cost,
  dishes,
  type Line,
  type Table,
} from "./model";
import { numberOf } from "./Room";

export function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const node = ref.current!;
    node.showModal();
    return () => node.close();
  }, []);
  return (
    <dialog
      className="service-modal"
      ref={ref}
      aria-label={title}
      onCancel={close}
    >
      <div className="service-heading">
        <h2>{title}</h2>
        <button aria-label="Close" className="service-icon" onClick={close}>
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Stepper({
  label,
  value,
  max,
  change,
}: {
  label: string;
  value: number;
  max: number;
  change: (v: number) => void;
}) {
  return (
    <div className="service-step">
      <button
        aria-label={"Decrease " + label}
        disabled={value <= 1}
        onClick={() => change(value - 1)}
      >
        <Minus size={18} />
      </button>
      {value}
      <button
        aria-label={"Increase " + label}
        disabled={value >= max}
        onClick={() => change(value + 1)}
      >
        <Plus size={18} />
      </button>
    </div>
  );
}
export function Items({
  lines,
  edit,
}: {
  lines: Line[];
  edit?: (index: number) => void;
}) {
  return (
    <>
      {lines.map((item, i) => {
        const name = dishes[item.dish][0];
        const content = (
          <>
            <b>{item.qty}</b>
            <div>
              {name}
              {item.note && <small>{item.note}</small>}
            </div>
            <span>{money(cost(item))}</span>
          </>
        );
        return edit ? (
          <button
            className="service-line"
            key={i}
            aria-label={"Edit " + name}
            onClick={() => edit(i)}
          >
            {content}
            <Pencil size={15} />
          </button>
        ) : (
          <div className="service-line" key={i}>
            {content}
          </div>
        );
      })}
    </>
  );
}
export function Ticket({
  table,
  index,
  guests,
  edit,
  send,
  bill,
  backButton,
  back,
  release,
}: {
  table: Table;
  index: number;
  guests: () => void;
  edit: (i: number) => void;
  send: () => void;
  bill: () => void;
  backButton: React.Ref<HTMLButtonElement>;
  back: () => void;
  release: () => void;
}) {
  const { sent, draft, paid, shares } = table;
  const sum = total(sent) + total(draft);
  const balance = remaining(table);
  return (
    <aside className="service-ticket" aria-label="Current order">
      <div className="service-ticket-top">
        <button
          ref={backButton}
          className="service-mobile service-btn"
          onClick={back}
        >
          <ArrowLeft size={16} /> Back to menu
        </button>
        <div className="service-heading">
          <h2>Table {numberOf(index)}</h2>
          <button
            className="service-guests"
            onClick={guests}
            disabled={paid > 0}
          >
            <Users size={16} />
            {table.guests} {table.guests === 1 ? "guest" : "guests"}{" "}
            <Pencil size={13} />
          </button>
        </div>
      </div>
      <div className="service-paper">
        {!sum && (
          <div className="service-empty">
            <ReceiptText size={32} />
            No items yet. Choose a dish from the menu.
            <button className="service-btn" onClick={release}>
              Release table
            </button>
          </div>
        )}
        {!!draft.length && (
          <>
            <h3>New items</h3>
            <Items lines={draft} edit={edit} />
          </>
        )}
        {!!sent.length && (
          <>
            <h3>
              <Check size={15} />
              Sent to kitchen
            </h3>
            <Items lines={sent} />
          </>
        )}
      </div>
      <div className="service-actions">
        {paid > 0 && (
          <p>
            {paid} of {shares.length} shares paid · {money(sum - balance)}
          </p>
        )}
        <div className="service-heading">
          <strong>{paid ? "Remaining" : "Total"}</strong>
          <strong>{money(balance)}</strong>
        </div>
        {!!draft.length && (
          <button className="service-btn service-primary" onClick={send}>
            <ChefHat size={20} />
            Send to kitchen
          </button>
        )}
        <button
          className={`service-btn ${draft.length ? "" : "service-primary"}`}
          disabled={!sum || !!draft.length}
          onClick={bill}
        >
          <ReceiptText size={19} />
          {paid ? "Continue payment" : "Split & settle"}
        </button>
      </div>
    </aside>
  );
}
