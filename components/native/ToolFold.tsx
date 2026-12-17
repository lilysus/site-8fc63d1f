"use client";
// One disclosure for the sibling calculators. A real button (aria-expanded +
// aria-controls) so keyboard, screen reader and tooling can all open the fold;
// the tools inside stay in the DOM and become pressable once it is open.
import { useState, type ReactNode } from "react";

export default function ToolFold({
  id,
  labelId,
  label,
  showLabel = "Show",
  hideLabel = "Hide",
  children,
}: {
  id: string;
  labelId: string;
  label: string;
  showLabel?: string;
  hideLabel?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className={open ? "tool-fold tool-fold-open" : "tool-fold"}>
      <div className="tool-fold-head">
        <h2 id={labelId}>{label}</h2>
        <button
          type="button"
          className="tool-fold-toggle"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? hideLabel : showLabel}
        </button>
      </div>
      <div id={id} hidden={!open}>
        {children}
      </div>
    </div>
  );
}
