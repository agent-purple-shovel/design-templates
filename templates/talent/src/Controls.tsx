import React, { useLayoutEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";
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
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog
      className="talent-modal"
      ref={ref}
      aria-label={title}
      onCancel={close}
    >
      <div className="talent-between">
        <h2>{title}</h2>
        <button className="talent-square" aria-label="Close" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}
export function Menu({
  label,
  options,
  value,
  choose,
  children,
}: {
  label: string;
  options: string[];
  value: number;
  choose: (index: number) => void;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (!ref.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);
  function dismiss() {
    setOpen(false);
    trigger.current?.focus();
  }
  return (
    <div
      className="talent-menu"
      ref={ref}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape" && open) {
          e.preventDefault();
          e.stopPropagation();
          dismiss();
        }
        if (["ArrowDown", "ArrowUp"].includes(e.key)) {
          e.preventDefault();
          const list = Array.from(
            e.currentTarget.querySelectorAll<HTMLButtonElement>(
              ".talent-options button",
            ),
          );
          if (!open) {
            setOpen(true);
            return;
          }
          const i = list.indexOf(document.activeElement as HTMLButtonElement);
          list[
            i < 0
              ? value
              : (i + (e.key === "ArrowUp" ? -1 : 1) + list.length) % list.length
          ]?.focus();
        }
      }}
    >
      <button
        ref={trigger}
        aria-label={label}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        {children}
      </button>
      {open && (
        <div className="talent-options" role="group" aria-label={label}>
          {options.map((name, i) => (
            <button
              key={name}
              aria-pressed={value === i}
              onClick={() => {
                dismiss();
                choose(i);
              }}
            >
              {name}
              {i === value && <Check size={16} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
