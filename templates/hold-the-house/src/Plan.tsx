import React from "react";
import { Check, LockKeyhole, ArrowUp } from "lucide-react";
import type { Seat, Pair } from "./booking";

type Props = {
  plan: Seat[];
  open: string[];
  pair?: Pair;
  held: boolean;
  list: Pair[];
  onPick: (i: number) => void;
  onReturn: () => void;
};

function position({ row, angle }: Seat) {
  const radians = (angle * Math.PI) / 180;
  return {
    x: 360 + row.rx * Math.sin(radians),
    y: 104 + row.ry * Math.cos(radians),
  };
}
function Architecture({ plan }: Pick<Props, "plan">) {
  const rows = [...new Set(plan.map((s) => s.row))];
  return (
    <svg viewBox="0 0 720 520" aria-hidden="true" className="w-full">
      <g fill="none" stroke="#ae8650">
        {[0, 6, 16, 83, 87].map((n) => (
          <path
            key={n}
            strokeWidth={n === 6 ? 2 : 1}
            d={`M${14 + n} 125a${346 - n} ${374 - n} 0 0 0 ${692 - n * 2} 0`}
          />
        ))}
        {[false, true].map((flip) => (
          <g
            key={String(flip)}
            transform={flip ? "translate(720) scale(-1 1)" : undefined}
          >
            <path d="M14 125h100V95h105V24h155M20 125v-11H89V83h105V18h166M30 125v-6h62V89h108V12h160" />
            <path d="M104 95Q106 111 133 111H194V95M133 111V95m34 16V95" />
            <path d="M55 107C34 105 40 80 55 87C66 92 58 101 52 96Q61 84 66 66Q69 90 82 75C87 104 74 102 66 108Z" />
            <path d="M121 73q43 0 45-34M164 54q-22 7-23 15Q148 45 164 54M156 66q18-16 26-12Q180 67 156 66Z" />
            <path
              d="M204 15h15v74h-15zM201 9h21v8h-21zM201 88h21v8h-21zM209 20v65m5 0V20"
              fill="#e2c99b"
            />
            <path d="M31 126h75m-75 8h75" strokeWidth="2" />
          </g>
        ))}
        <path fill="#671d31" d="M225 12H495V86Q360 115 225 86Z" />
        <path d="M231 18H489V81Q360 109 231 81Z" stroke="#dab883" />
        <path d="M249 50h28m166 0h28M282 50l5-4 5 4-5 4zM428 50l5-4 5 4-5 4z" />
      </g>
      <g textAnchor="middle" fontFamily="Georgia,serif" fill="#6b2331">
        <text x="362" y="57" fill="#fff0ce" letterSpacing="5" fontSize="20">
          STAGE
        </text>
        {rows.map((row) => {
          const first = plan.find((s) => s.row === row)!;
          const { x, y } = position(first);
          return (
            <g key={row.letter} fontSize="16" fontStyle="italic">
              <text x={x} y={y - 19}>
                {row.letter}
              </text>
              <text x={720 - x} y={y - 19}>
                {row.letter}
              </text>
            </g>
          );
        })}
        {rows
          .filter((row, i) => row.section !== rows[i - 1]?.section)
          .map((row) => (
            <g
              key={row.letter}
              transform={`translate(360 ${104 + row.ry - 45})`}
            >
              <text fontSize="16" letterSpacing="3" y="5">
                {row.section.toUpperCase()}
              </text>
            </g>
          ))}
      </g>
    </svg>
  );
}
const keyItems = [
  ["clear", "Available"],
  ["restricted", "Restricted"],
  ["single", "Single only"],
  ["taken", "Taken"],
  ["selected", "Selected"],
];
export function Plan({
  plan,
  open,
  pair,
  held,
  list,
  onPick,
  onReturn,
}: Props) {
  return (
    <section id="plan" tabIndex={-1} aria-label="Seating plan">
      <div
        className="drawing"
        role="group"
        aria-label="Use left and right arrows to browse seats, then Enter to select a pair"
      >
        <Architecture plan={plan} />
        {plan.map((s) => {
          const selected = pair?.seats.includes(s);
          const index = list.findIndex((p) => p.seats.includes(s));
          const state = selected
            ? held
              ? "held"
              : "selected"
            : !open.includes(s.id)
              ? "taken"
              : index < 0
                ? "single"
                : s.row.restricted
                  ? "restricted"
                  : "clear";
          const { x, y } = position(s);
          const label =
            s.id +
            ", " +
            (state === "taken" || selected || held
              ? state
              : (s.row.restricted ? "restricted" : "clear") +
                " view" +
                (index < 0
                  ? ", single only"
                  : ", choose " + list[index].label));
          return (
            <button
              key={s.id}
              style={{
                left: (x / 720) * 100 + "%",
                top: (y / 520) * 100 + "%",
              }}
              className="seat"
              title={label}
              aria-label={label}
              data-state={state}
              data-seat={s.id}
              disabled={held || index < 0}
              tabIndex={s === pair?.seats[0] ? 0 : -1}
              onKeyDown={(e) => {
                if (!["ArrowRight", "ArrowLeft"].includes(e.key)) return;
                e.preventDefault();
                const controls = Array.from(
                  e.currentTarget.parentElement!.querySelectorAll<HTMLButtonElement>(
                    "button:enabled",
                  ),
                );
                const step = e.key === "ArrowRight" ? 1 : -1;
                controls[
                  (controls.indexOf(e.currentTarget) + step + controls.length) %
                    controls.length
                ].focus();
              }}
              onClick={() => onPick(index)}
            >
              <span className="mark" data-state={state}>
                {selected && (held ? <LockKeyhole /> : <Check />)}
              </span>
            </button>
          );
        })}
      </div>
      <div className="legend flex flex-wrap items-center justify-center">
        {keyItems.map(([state, title]) => (
          <span key={state} className="flex gap-2 items-center">
            <span className="mark" data-state={state}>
              {state === "selected" && (held ? <LockKeyhole /> : <Check />)}
            </span>
            {held && state === "selected" ? "Held" : title}
          </span>
        ))}
      </div>
      <button className="back" onClick={onReturn}>
        <ArrowUp size={16} aria-hidden />
        {pair ? pair.label + " · $" + pair.price : "Change performance"}
      </button>
    </section>
  );
}
