import React, { useState, useRef } from "react";
import {
  ArrowDownRight,
  ArrowUpRight,
  ArrowLeftRight,
  ChevronDown,
  History,
  LayoutGrid,
  Search,
  Undo2,
  X,
  Wallet,
  Layers,
  TrendingUp,
} from "lucide-react";
import Chart, { Spark } from "./Chart";
import Ticket, { Modal } from "./Trade";
import {
  portfolio,
  stocks,
  deposit,
  opening,
  money,
  percent,
  signed,
  tone,
  type Stock,
  type Trade,
} from "./model";
import "./vault.css";

function Mark({ stock }: { stock: Stock }) {
  return (
    <span className="vault-mark" style={{ color: stock.colour }}>
      <svg viewBox="0 0 32 32" aria-hidden="true">
        <path d={stock.path} fill="currentColor" fillRule="evenodd" />
      </svg>
    </span>
  );
}

type Account = ReturnType<typeof portfolio>;
function Holdings({
  positions,
  selected,
  onPick,
  picker = false,
}: {
  positions: Account["positions"];
  selected: Stock;
  onPick: (stock: Stock) => void;
  picker?: boolean;
}) {
  const [search, setSearch] = useState(picker);
  const [query, setQuery] = useState("");
  const rows = positions.filter(({ stock }) =>
    (stock.symbol + " " + stock.name)
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <div className="vault-list">
      <div className="vault-between vault-listhead">
        {search ? (
          <input
            type="search"
            aria-label="Search holdings"
            placeholder="Search name or symbol"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Escape" && !picker) {
                setSearch(false);
                setQuery("");
              }
            }}
          />
        ) : (
          <h2>
            Holdings <span>{positions.filter((p) => p.units).length}</span>
          </h2>
        )}
        {!picker && (
          <button
            aria-label={search ? "Close search" : "Search holdings"}
            onClick={() => {
              setSearch(!search);
              setQuery("");
            }}
          >
            {search ? <X size={18} /> : <Search size={18} />}
          </button>
        )}
      </div>
      <div className="vault-between vault-columns">
        <span>Asset</span>
        <span>Price / Today</span>
      </div>
      {rows.map(({ stock, units }) => (
        <button
          key={stock.symbol}
          className="vault-row"
          aria-label={"Inspect " + stock.symbol}
          aria-pressed={selected === stock}
          onClick={() => onPick(stock)}
        >
          <Mark stock={stock} />
          <span>
            <b>{stock.symbol}</b>
            <small>
              {units
                ? units + (units === 1 ? " share" : " shares")
                : "Sold out"}
            </small>
          </span>
          <Spark stock={stock} />
          <span>
            <b>{money(stock.price)}</b>
            <small className={tone(stock.change)}>
              {percent(stock.change, stock.price - stock.change)}
            </small>
          </span>
        </button>
      ))}
      {!rows.length && (
        <p>
          No matching shares.{" "}
          <button className="vault-up" onClick={() => setQuery("")}>
            Clear search
          </button>
        </p>
      )}
    </div>
  );
}
function Ledger({ account, undo }: { account: Account; undo: () => void }) {
  return (
    <section className="vault-panel vault-history">
      <div className="vault-between">
        <h2>Trade history</h2>
        {account.history.length > opening.length && (
          <button className="vault-secondary" onClick={undo}>
            <Undo2 size={16} />
            Undo last trade
          </button>
        )}
      </div>
      <p>
        Starting cash {money(deposit)} · Newest trades first, including opening
        purchases.
      </p>
      <table>
        <thead>
          <tr>
            <th>Trade</th>
            <th>Shares</th>
            <th>Price</th>
            <th>Cash flow</th>
            <th>Cash after</th>
          </tr>
        </thead>
        <tbody>
          {account.history
            .map(({ stock, units, price, cash }, i) => (
              <tr key={i}>
                <td>
                  <div>
                    <Mark stock={stock} />
                    <span>
                      {stock.symbol}
                      <small>
                        {i < opening.length
                          ? "Opening"
                          : "Simulation " + (i - opening.length + 1)}
                      </small>
                    </span>
                  </div>
                </td>
                <td>
                  {units > 0 ? "Buy " : "Sell "}
                  {Math.abs(units)}
                  <small>at {money(price)}</small>
                </td>
                <td>{money(price)}</td>
                <td className={tone(-units)}>{signed(-units * price)}</td>
                <td>{money(cash)}</td>
              </tr>
            ))
            .reverse()}
        </tbody>
      </table>
    </section>
  );
}
export default function App() {
  const detail = useRef<HTMLElement>(null);
  const [selected, select] = useState(stocks[0]);
  const [trades, setTrades] = useState<Trade[]>([]);
  const [modal, setModal] = useState<"buy" | "sell" | "pick" | null>(null);
  const [history, setHistory] = useState(false);
  const [notice, setNotice] = useState<{
    message: string;
    canUndo: boolean;
  } | null>(null);
  const account = portfolio(trades);
  const { cash, total, invested, positions, today } = account;
  const { units, basis } = positions[stocks.indexOf(selected)];
  const value = units * selected.price;
  const close = () => setModal(null);
  function pick(stock: Stock) {
    const panel = detail.current;
    if (panel && panel.getBoundingClientRect().top < 0) {
      panel.scrollIntoView({ block: "start" });
      panel.querySelector("button")?.focus({ preventScroll: true });
    }
    select(stock);
    close();
    setNotice(null);
  }
  function undo() {
    setTrades(trades.slice(0, -1));
    setNotice({ message: "Last trade undone.", canUndo: false });
  }
  const listProps = { positions, selected, onPick: pick };
  return (
    <div className="vault-app">
      <header>
        <div className="vault-wrap">
          <div className="vault-brand">
            <svg width="35" height="32" viewBox="0 0 36 32" aria-hidden="true">
              <path fill="currentColor" d="M0 2h9l9 16L27 2h9L20 30h-4Z" />
              <path fill="currentColor" d="M13 2h10l-5 9Z" />
            </svg>
            Vault
          </div>
          <nav aria-label="Vault">
            <button
              aria-current={!history ? "page" : undefined}
              onClick={() => setHistory(false)}
            >
              <LayoutGrid size={17} />
              Portfolio
            </button>
            <button
              aria-current={history ? "page" : undefined}
              onClick={() => {
                setHistory(true);
                setNotice(null);
              }}
            >
              <History size={18} />
              Trade history
            </button>
          </nav>
          <div className="vault-mode">
            <i />
            Simulation
          </div>
          <span className="vault-avatar">JD</span>
        </div>
      </header>
      <main className="vault-wrap">
        <section className="vault-summary" aria-label="Account summary">
          <div>
            <h1>
              Portfolio value <span>AUD</span>
            </h1>
            <strong>{money(total)}</strong>
            <div className={"vault-daily " + tone(today)}>
              <ArrowUpRight size={17} />
              {signed(today)} ({percent(today, total - today)}){" "}
              <span>Today</span>
            </div>
          </div>
          <div>
            <span>
              <Layers size={16} />
              Invested
            </span>
            <b>{money(invested)}</b>
          </div>
          <div>
            <span>
              <Wallet size={16} />
              Available cash
            </span>
            <b className="vault-cash">{money(cash)}</b>
          </div>
          <div>
            <span>
              <TrendingUp size={17} />
              Total return
            </span>
            <b className={tone(total - deposit)}>{signed(total - deposit)}</b>
          </div>
        </section>
        {notice && (
          <div role="status" className="vault-notice">
            {notice.message}
            {notice.canUndo && (
              <button onClick={undo}>
                <Undo2 size={15} />
                Undo
              </button>
            )}
            <button aria-label="Dismiss" onClick={() => setNotice(null)}>
              <X size={16} />
            </button>
          </div>
        )}
        {history ? (
          <Ledger account={account} undo={undo} />
        ) : (
          <div className="vault-grid">
            <section ref={detail} className="vault-panel vault-detail">
              <div className="vault-between">
                <button
                  className="vault-company"
                  aria-label="Choose share"
                  onClick={() => setModal("pick")}
                >
                  <Mark stock={selected} />
                  <span>
                    <b>
                      {selected.symbol}
                      <ChevronDown size={16} />
                    </b>
                    <small>{selected.name}</small>
                  </span>
                </button>
                <div className="vault-actions">
                  <button
                    className="vault-primary"
                    onClick={() => setModal("buy")}
                  >
                    <ArrowDownRight size={17} />
                    Buy
                  </button>
                  <button
                    className="vault-secondary"
                    onClick={() => setModal("sell")}
                    disabled={!units}
                  >
                    <ArrowUpRight size={17} />
                    Sell
                  </button>
                </div>
              </div>
              <Chart key={selected.symbol} stock={selected} />
              <div className="vault-position">
                <div>
                  <span>Shares held</span>
                  <b>{units}</b>
                </div>
                <div>
                  <span>Avg. cost</span>
                  <b>{units ? money(basis / units) : "—"}</b>
                </div>
                <div>
                  <span>Market value</span>
                  <b>{money(value)}</b>
                </div>
                <div>
                  <span>Open gain</span>
                  <b className={tone(value - basis)}>
                    {units ? signed(value - basis) : "—"}
                  </b>
                </div>
              </div>
            </section>
            <aside className="vault-panel">
              <Holdings {...listProps} />
            </aside>
          </div>
        )}
        <footer>
          <ArrowLeftRight size={14} />
          Fictional prices · Simulated trades only · Resets on reload
        </footer>
      </main>
      {modal === "pick" ? (
        <Modal title="Choose share" close={close}>
          <Holdings {...listProps} picker />
        </Modal>
      ) : (
        modal && (
          <Ticket
            stock={selected}
            cash={cash}
            held={units}
            buy={modal === "buy"}
            close={close}
            submit={(trade) => {
              setTrades([...trades, trade]);
              setNotice({
                canUndo: true,
                message:
                  (trade.units > 0 ? "Bought " : "Sold ") +
                  Math.abs(trade.units) +
                  " " +
                  selected.symbol +
                  " at " +
                  money(selected.price) +
                  ".",
              });
              close();
            }}
          />
        )
      )}
    </div>
  );
}
