import React from "react";
import { ArrowUpRight } from "lucide-react";
import Coast from "./Coast";
import type { Block } from "./model";

function Content({ block }: { block: Block }) {
  const { kind, value, variant } = block;
  switch (kind) {
    case "Masthead":
      return (
        <span className="broadcast-mast">
          <strong>
            <svg
              width="34"
              height="34"
              viewBox="-20 -20 40 40"
              aria-hidden="true"
            >
              {Array.from({ length: 20 }, (_, i) => (
                <path
                  key={i}
                  transform={`rotate(${18 * i})`}
                  fill="currentColor"
                  d="M-1.5-19H1.5L1 0H-1Z"
                />
              ))}
            </svg>
            {value}
          </strong>
          <span>
            THE SUNDAY EDIT
            <br />
            ISSUE Nº 024
          </span>
        </span>
      );
    case "Illustration":
      return <Coast dusk={variant} label={value} />;
    case "Heading":
      return <span className="broadcast-title">{value}</span>;
    case "Paragraph":
      return <span className="broadcast-copy">{value}</span>;
    case "Button":
      return (
        <span className="broadcast-link">
          {value}
          <ArrowUpRight size={17} />
        </span>
      );
    case "Divider":
      return <span className="broadcast-rule" />;
  }
}

export default function Paper({
  blocks,
  edit,
  open,
}: {
  blocks: Block[];
  edit?: (block: Block) => void;
  open: () => void;
}) {
  return (
    <article className="broadcast-paper" aria-label="Newsletter">
      {blocks.map((block) => {
        const content = <Content block={block} />;
        return edit || block.kind === "Button" ? (
          <button
            key={block.id}
            className="broadcast-piece"
            aria-label={edit ? "Edit " + block.kind : undefined}
            onClick={() => (edit ? edit(block) : open())}
          >
            {content}
          </button>
        ) : (
          <div className="broadcast-piece" key={block.id}>
            {content}
          </div>
        );
      })}
      {blocks.length > 0 && (
        <footer>
          Wayfarer Studio · 28 Plover Lane, Fremantle WA
          <br />
          You’re receiving this edition as a subscriber.
        </footer>
      )}
    </article>
  );
}
