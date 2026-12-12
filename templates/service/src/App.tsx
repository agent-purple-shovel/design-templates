import React, { useState, useRef, useLayoutEffect } from "react";
import { ChefHat, Check, ReceiptText, Undo2, Trash2 } from "lucide-react";
import {
  capacity,
  cost,
  dishes,
  initial,
  line,
  money,
  remaining,
  seat,
  split,
  total,
  type Docket,
  type Table,
} from "./model";
import { Tomato } from "./Art";
import { Floor, Menu, numberOf } from "./Room";
import { Items, Modal, Stepper, Ticket } from "./Ticket";
import "./service.css";

type Panel =
  "limit" | "seat" | "edit" | "dockets" | "sent" | "pay" | "done" | null;

export default function App() {
  const [tables, setTables] = useState(initial);
  const [active, setActive] = useState(5);
  const [panel, setPanel] = useState<Panel>(null);
  const [mobile, setMobile] = useState(false);
  const [target, setTarget] = useState(0);
  const [count, setCount] = useState(1);
  const [editing, setEditing] = useState(0);
  const [note, setNote] = useState("");
  const [notice, setNotice] = useState("");
  const [lastBill, setLastBill] = useState(0);
  const [dockets, setDockets] = useState<Docket[]>(() =>
    initial.flatMap((t, i) =>
      t.sent.length ? [{ table: i, lines: t.sent }] : [],
    ),
  );
  const table = tables[active];
  const { draft, sent, paid, shares } = table;
  const payments = paid ? shares : split(total(sent), count);
  const close = () => setPanel(null);
  function update(next: Table, index = active) {
    setTables(tables.map((t, i) => (i === index ? next : t)));
    setNotice("");
  }
  function seating(i: number) {
    setTarget(i);
    setCount(tables[i].guests || Math.min(capacity[i], 2));
    setPanel("seat");
  }
  function choose(i: number) {
    if (!tables[i].guests) {
      seating(i);
      return;
    }
    setActive(i);
    setNotice("");
    setMobile(true);
  }
  function add(dish: number) {
    if (paid) {
      setPanel("pay");
      return;
    }
    const match = draft.find((item) => item.dish === dish && !item.note);
    if (match && match.qty === 99) {
      setPanel("limit");
      return;
    }
    update({
      ...table,
      draft: match
        ? draft.map((item) =>
            item === match ? { ...item, qty: item.qty + 1 } : item,
          )
        : [...draft, line(dish)],
    });
    setNotice(dishes[dish][0] + " added");
  }
  function edit(i: number) {
    setEditing(i);
    setCount(draft[i].qty);
    setNote(draft[i].note);
    setPanel("edit");
  }
  function send() {
    setDockets([{ table: active, lines: draft }, ...dockets]);
    update({ ...table, sent: [...sent, ...draft], draft: [] });
    setPanel("sent");
  }
  function release() {
    update(seat());
    setMobile(false);
  }
  function settle() {
    if (paid + 1 === payments.length) {
      setLastBill(total(sent));
      release();
      setPanel("done");
    } else {
      update({ ...table, paid: paid + 1, shares: payments });
    }
  }
  const number = numberOf(active);
  const orderButton = useRef<HTMLButtonElement>(null);
  const backButton = useRef<HTMLButtonElement>(null);
  const wasMobile = useRef(false);
  useLayoutEffect(() => {
    if (mobile !== wasMobile.current) {
      const targetButton = mobile ? backButton.current : orderButton.current;
      targetButton?.focus();
      wasMobile.current = mobile;
    }
  }, [mobile]);
  return (
    <div className="service-app">
      <header>
        <div className="service-wrap">
          <h1>
            <Tomato />
            Service
          </h1>
          <span className="service-shift">Dinner service</span>
          <button className="service-btn" onClick={() => setPanel("dockets")}>
            <ChefHat size={18} />
            Dockets <b>{dockets.length}</b>
          </button>
          <span className="service-avatar">LM</span>
        </div>
      </header>
      <main
        className={`service-wrap ${mobile && table.guests ? "service-show-order" : ""}`}
      >
        <div className="service-work">
          <Floor
            tables={tables}
            active={table.guests ? active : -1}
            choose={choose}
          />
          {!!table.guests && (
            <button
              ref={orderButton}
              className="service-mobile service-btn service-primary service-jump"
              onClick={() => setMobile(true)}
            >
              <ReceiptText size={18} />
              Table {number} · View order{" "}
              <strong>{money(remaining(table))}</strong>
            </button>
          )}
          <div role="status" className="service-status">
            {notice}
          </div>
          {table.guests ? (
            <Menu add={add} />
          ) : (
            <div className="service-empty">
              Choose a table to take an order.
            </div>
          )}
        </div>
        {table.guests ? (
          <Ticket
            table={table}
            index={active}
            guests={() => seating(active)}
            edit={edit}
            send={send}
            bill={() => {
              setCount(paid ? shares.length : 1);
              setPanel("pay");
            }}
            backButton={backButton}
            back={() => setMobile(false)}
            release={release}
          />
        ) : (
          <aside className="service-empty">
            <Tomato />
            Table {number} is available.
            <button className="service-btn" onClick={() => seating(active)}>
              Seat table {number}
            </button>
          </aside>
        )}
      </main>
      {panel === "limit" && (
        <Modal title="Quantity limit" close={close}>
          <p>
            This item already has 99 portions. Edit the quantity in the order.
          </p>
        </Modal>
      )}
      {panel === "seat" && (
        <Modal title={"Table " + numberOf(target)} close={close}>
          <p>Guests · seats up to {capacity[target]}</p>
          <Stepper
            label="guests"
            value={count}
            max={capacity[target]}
            change={setCount}
          />
          <button
            className="service-btn service-primary"
            onClick={() => {
              update({ ...tables[target], guests: count }, target);
              setActive(target);
              if (!tables[target].guests) setMobile(false);
              close();
            }}
          >
            {tables[target].guests ? "Save guests" : "Seat table"}
          </button>
        </Modal>
      )}
      {panel === "edit" && (
        <Modal title={dishes[draft[editing].dish][0]} close={close}>
          <Stepper label="quantity" value={count} max={99} change={setCount} />
          <label>
            Kitchen note
            <input
              placeholder="e.g. Sauce on the side"
              maxLength={100}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </label>
          <button
            className="service-btn service-primary"
            onClick={() => {
              update({
                ...table,
                draft: draft.map((item, i) =>
                  i === editing ? line(item.dish, count, note.trim()) : item,
                ),
              });
              close();
            }}
          >
            Save changes · {money(cost({ ...draft[editing], qty: count }))}
          </button>
          <button
            className="service-btn"
            onClick={() => {
              update({
                ...table,
                draft: draft.filter((_, i) => i !== editing),
              });
              close();
            }}
          >
            <Trash2 size={16} />
            Remove item
          </button>
        </Modal>
      )}
      {(panel === "dockets" || panel === "sent") && (
        <Modal
          title={panel === "sent" ? "Sent to kitchen" : "Kitchen dockets"}
          close={close}
        >
          <p>Simulated service · newest first</p>
          {dockets.slice(0, panel === "sent" ? 1 : undefined).map((d, i) => (
            <section key={dockets.length - i}>
              <h3>
                #{100 + dockets.length - i} · Table {numberOf(d.table)}
              </h3>
              <Items lines={d.lines} />
            </section>
          ))}
          {panel === "sent" && (
            <button className="service-btn service-primary" onClick={close}>
              Done
            </button>
          )}
        </Modal>
      )}
      {panel === "pay" && (
        <Modal
          title={"Table " + number + " · " + money(total(sent))}
          close={close}
        >
          <p>Split evenly · simulated payments</p>
          {!paid ? (
            <Stepper
              label="shares"
              value={count}
              max={capacity[active]}
              change={setCount}
            />
          ) : (
            <p>Undo payments to change the split or add items.</p>
          )}
          <div>
            {payments.map((amount, i) => (
              <div className="service-share" key={i}>
                Share {i + 1} {i < paid && <span>Paid</span>}
                <strong>{money(amount)}</strong>
              </div>
            ))}
          </div>
          <button className="service-btn service-primary" onClick={settle}>
            <Check size={18} />
            {paid + 1 === payments.length ? "Settle" : "Pay share"}{" "}
            {money(payments[paid])}
          </button>
          {paid > 0 && (
            <button
              className="service-btn"
              onClick={() => {
                setCount(shares.length);
                update({ ...table, paid: paid - 1 });
              }}
            >
              <Undo2 size={16} />
              Undo last payment
            </button>
          )}
        </Modal>
      )}
      {panel === "done" && (
        <Modal title="Bill settled" close={close}>
          <p>
            {money(lastBill)} paid locally. Table {number} is ready for the next
            guests.
          </p>
          <button className="service-btn service-primary" onClick={close}>
            Back to floor
          </button>
        </Modal>
      )}
    </div>
  );
}
