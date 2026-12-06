import type { ReactNode } from "react";

/**
 * Renders approved frozen copy (content/*.json) prose in the page.
 * Supports the markdown the approved copy actually uses:
 *   [label](href) links and **bold** spans. Everything else passes through.
 */
export function renderCopy(text: string): ReactNode {
  const parts = text.split(/(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    const link = /^\[([^\]]+)\]\(([^)\s]+)\)$/.exec(part);
    if (link) {
      return (
        <a key={i} href={link[2]}>
          {link[1]}
        </a>
      );
    }
    const bold = /^\*\*([^*]+)\*\*$/.exec(part);
    if (bold) return <strong key={i}>{bold[1]}</strong>;
    return part;
  });
}
