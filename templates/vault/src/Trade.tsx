import React, { useRef, useState, useLayoutEffect } from "react";
import { ArrowRight, X, Minus, Plus } from "lucide-react";
import { money, type Stock, type Trade } from "./model";

export function Modal({
  title,
  children,
  close,
}: {
  title: string;
  children: React.ReactNode;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className="vault-dialog"
      aria-label={title}
      onCancel={close}
    >
      <div className="vault-between">
        <h2>{title}</h2>
        <button aria-label="Close" onClick={close}>
          <X size={19} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export default function Ticket({
  stock,
  cash,
  held,
  buy,
  close,
  submit,
}: {
  stock: Stock;
  cash: number;
  held: number;
  buy: boolean;
  close: () => void;
  submit: (trade: Trade) => void;
}) {
  const [raw, setRaw] = useState("1");
  const [preview, setPreview] = useState(false);
  const max = buy ? Math.floor(cash / stock.price) : held;
  const quantity = Number(raw);
  const error =
    !/^\d+$/.test(raw) || quantity < 1
      ? "Enter a positive whole number."
      : quantity > max
        ? buy
          ? "Insufficient cash. You can buy " + max + " shares."
          : "You only hold " + held + " shares."
        : "";
  const units = quantity * (buy ? 1 : -1);
  const side = buy ? "Buy" : "Sell";
  const cost = units * stock.price;
  return (
    <Modal
      title={(preview ? "Review · " : "") + side + " " + stock.symbol}
      close={close}
    >
      <p>
        {stock.name} · {money(stock.price)} per share
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          if (error) return;
          if (preview) submit({ stock, units, price: stock.price });
          else setPreview(true);
        }}
      >
        {preview ? (
          <h3>
            {side} {quantity} {quantity === 1 ? "share" : "shares"}
          </h3>
        ) : (
          <>
            <div className="vault-between">
              <label htmlFor="vault-quantity">Shares</label>
              <button
                type="button"
                className="vault-up"
                disabled={!max}
                onClick={() => setRaw(String(max))}
              >
                Max {max}
              </button>
            </div>
            <div className="vault-counter">
              <button
                type="button"
                aria-label="Decrease shares"
                disabled={!(quantity > 1)}
                onClick={() => setRaw(String(quantity - 1))}
              >
                <Minus size={18} />
              </button>
              <input
                id="vault-quantity"
                name="shares"
                inputMode="numeric"
                value={raw}
                aria-invalid={!!error}
                onChange={(e) => setRaw(e.target.value)}
              />
              <button
                type="button"
                aria-label="Increase shares"
                disabled={quantity >= max}
                onClick={() => setRaw(String((quantity || 0) + 1))}
              >
                <Plus size={18} />
              </button>
            </div>
            {error && (
              <p role="alert" className="vault-down">
                {error}
              </p>
            )}
          </>
        )}
        <p className="vault-between">
          Cash available <b>{money(cash)}</b>
        </p>
        <p className="vault-between">
          {buy ? "Total cost" : "Proceeds"}
          <b>{error ? "—" : money(Math.abs(cost))}</b>
        </p>
        <p className="vault-between">
          Cash after trade <b>{error ? "—" : money(cash - cost)}</b>
        </p>
        <p className="vault-between">
          Shares after trade <b>{error ? "—" : held + units}</b>
        </p>
        <small>Fictional prices in AUD. No real order will be placed.</small>
        <div className="vault-actions">
          {preview && (
            <button
              type="button"
              className="vault-secondary"
              onClick={() => setPreview(false)}
            >
              Edit
            </button>
          )}
          <button type="submit" className="vault-primary" disabled={!!error}>
            {preview ? "Simulate " + side.toLowerCase() : "Preview trade"}
            <ArrowRight size={16} />
          </button>
        </div>
      </form>
    </Modal>
  );
}
