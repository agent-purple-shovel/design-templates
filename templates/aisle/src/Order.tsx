import { useState } from "react";
import { Minus, Plus, Check } from "lucide-react";
import { available, displayVariant } from "./collection";
import type { Counts, Line, Product } from "./collection";
import { Art } from "./Art";

export function Detail({
  product,
  bag,
  sold,
  add,
}: {
  product: Product;
  bag: Line[];
  sold: Counts;
  add: (line: Line) => void;
}) {
  const [variant, setVariant] = useState(displayVariant(product, sold));
  const stock = available(variant, sold);
  const remaining =
    stock - (bag.find((l) => l.variant.id === variant.id)?.qty ?? 0);
  return (
    <>
      <Art product={product} variant={variant} />
      <div className="aisle-pad">
        <div className="aisle-row">
          <h2>{product.name}</h2>
          <span>${product.price}</span>
        </div>
        <p>
          {product.material} · {product.size}
        </p>
        <p>{product.notes}</p>
        <strong>Finish · {variant.finish}</strong>
        <div className="aisle-options">
          {product.variants.map((v) => (
            <button
              key={v.id}
              aria-label={v.finish}
              aria-pressed={variant === v}
              onClick={() => setVariant(v)}
            >
              <i style={{ background: v.colour }} />
              {v.finish}
            </button>
          ))}
        </div>
        <p role="status">
          {!stock
            ? "Sold out"
            : remaining
              ? remaining + " available"
              : "All remaining stock is in your bag"}
        </p>
        <button
          className="aisle-primary"
          disabled={!remaining}
          onClick={() => add({ product, variant, qty: 1 })}
        >
          Add to bag
        </button>
      </div>
    </>
  );
}
export function Bag({
  bag,
  sold,
  total,
  update,
  checkout,
}: {
  bag: Line[];
  sold: Counts;
  total: number;
  update: (lines: Line[]) => void;
  checkout: () => void;
}) {
  const [removed, setRemoved] = useState<Line>();
  function change(line: Line, qty: number) {
    if (!qty) setRemoved(line);
    update(
      bag.map((l) => (l === line ? { ...l, qty } : l)).filter((l) => l.qty),
    );
  }
  return (
    <div className="aisle-pad">
      <h2>Your bag</h2>
      {!bag.length && <p>Your bag is empty.</p>}
      {bag.map((line) => {
        const { product, variant, qty } = line;
        const max = available(variant, sold);
        return (
          <div className="aisle-line" key={variant.id}>
            <Art product={product} variant={variant} />
            <div>
              <div className="aisle-row">
                <strong>{product.name}</strong>
                <span>${product.price * qty}</span>
              </div>
              {variant.finish} {qty === max && "· Stock limit"}
              <div className="aisle-row">
                <div className="aisle-step">
                  <button
                    disabled={qty === 1}
                    aria-label={"Decrease " + variant.id}
                    onClick={() => change(line, qty - 1)}
                  >
                    <Minus />
                  </button>
                  {qty}
                  <button
                    disabled={qty === max}
                    aria-label={"Increase " + variant.id}
                    onClick={() => change(line, qty + 1)}
                  >
                    <Plus />
                  </button>
                </div>
                <button
                  className="aisle-link"
                  aria-label={"Remove " + variant.id}
                  onClick={() => change(line, 0)}
                >
                  Remove
                </button>
              </div>
            </div>
          </div>
        );
      })}
      {removed && (
        <p role="status">
          {removed.product.name} removed.{" "}
          <button
            className="aisle-link"
            onClick={() => {
              update([...bag, removed]);
              setRemoved(undefined);
            }}
          >
            Undo
          </button>
        </p>
      )}
      {!!bag.length && (
        <>
          <div className="aisle-row">
            <strong>Total · AUD</strong>
            <strong>${total}</strong>
          </div>
          <p>Complimentary delivery within Australia</p>
          <button className="aisle-primary" onClick={checkout}>
            Checkout
          </button>
        </>
      )}
    </div>
  );
}
export function Checkout({
  bag,
  total,
  confirm,
  back,
}: {
  bag: Line[];
  total: number;
  confirm: () => void;
  back: () => void;
}) {
  const [errors, setErrors] = useState<string[]>([]);
  const fields = ["First name", "Street address", "Suburb", "Postcode"];
  return (
    <form
      className="aisle-pad"
      autoComplete="off"
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        const inputs = Array.from(e.currentTarget.querySelectorAll("input"));
        const issues = inputs.map((input, i) => {
          const value = input.value.trim();
          return i === 3
            ? /^\d{4}$/.test(value)
              ? ""
              : "Enter a four-digit postcode."
            : /\p{L}/u.test(value)
              ? ""
              : "Enter a " + fields[i].toLowerCase() + ".";
        });
        if (issues.some(Boolean)) {
          setErrors(issues);
          inputs[issues.findIndex(Boolean)].focus();
          return;
        }
        confirm();
      }}
    >
      <h2>Checkout</h2>
      <p>
        Use fictional Australian delivery details. No payment or delivery will
        take place.
      </p>
      <div role="alert">
        {fields.map((field, i) => (
          <label key={field}>
            {field}
            <input
              required
              maxLength={i === 3 ? 4 : 70}
              inputMode={i === 3 ? "numeric" : "text"}
              aria-invalid={!!errors[i]}
              onChange={() => {
                if (errors[i])
                  setErrors(errors.map((v, index) => (index === i ? "" : v)));
              }}
              placeholder={["Kit", "12 Reed Lane", "North Pier", "4000"][i]}
            />
            {errors[i] && <span>{errors[i]}</span>}
          </label>
        ))}
      </div>
      <button type="button" className="aisle-link" onClick={back}>
        Edit bag
      </button>
      {bag.map((l) => (
        <div className="aisle-row" key={l.variant.id}>
          {l.qty} × {l.variant.id}
          <span>${l.qty * l.product.price}</span>
        </div>
      ))}
      <div className="aisle-row">
        <strong>Total · AUD</strong>
        <strong>${total}</strong>
      </div>
      <button className="aisle-primary">Place fictional order</button>
    </form>
  );
}
export function Receipt({
  total,
  again,
}: {
  total: number;
  again: () => void;
}) {
  return (
    <div className="aisle-pad">
      <Check />
      <h2>Order confirmed</h2>
      <p>
        Thank you for choosing Aisle. Your fictional order total is AUD ${total}
        . No charge was made and nothing will be sent.
      </p>
      <button className="aisle-primary" onClick={again}>
        Continue shopping
      </button>
    </div>
  );
}
