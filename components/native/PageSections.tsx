// Shared renderer for the approved copy's sections: prose, items, steps,
// tables and figures, in the content array's order. Frozen copy renders
// verbatim; the only markup it carries is markdown-style links.
import type { PageSection, PageImage, PageTable } from "../../lib/content";
import { Fragment, type ReactNode } from "react";

export function InlineText({ text, as = "p" }: { text: string; as?: "p" | "span" }) {
  const parts: ReactNode[] = [];
  const re = /\[([^\]]+)\]\(([^)]+)\)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let key = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(text.slice(last, m.index));
    parts.push(
      <a key={key++} href={m[2]}>
        {m[1]}
      </a>
    );
    last = m.index + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  const Tag = as;
  return <Tag>{parts}</Tag>;
}

export function Figure({ image, className }: { image: PageImage; className?: string }) {
  return (
    <figure className={className ? `plain ${className}` : "plain"}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.src} alt={image.alt} loading="lazy" />
      {(image.caption || image.credit) && (
        <figcaption>
          {image.caption}
          {image.credit ? ` (${image.credit})` : ""}
        </figcaption>
      )}
    </figure>
  );
}

export function PlainTable({ table }: { table: PageTable }) {
  // The checked date states once beside the table; source links render only
  // where the table's rows actually carry one, so the sentence never names
  // sources that are not linked on the page.
  const sources = [
    ...new Set(
      table.rows
        .map((r) => r.sourceUrl)
        .filter((u): u is string => Boolean(u))
    ),
  ];
  const host = (u: string) =>
    u.replace(/^https?:\/\/(www\.)?/, "").split("/")[0];
  return (
    <div className="table-box">
      <table className="plain">
        {table.caption && <caption>{table.caption}</caption>}
        <thead>
          <tr>
            {table.columns.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, i) => (
            <tr key={i}>
              {row.cells.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {table.lastCheckedAt ? (
        <p className="table-note">
          Figures checked{" "}
          <time dateTime={table.lastCheckedAt}>{table.lastCheckedAt}</time>
          {sources.length > 0
            ? sources.map((u, i) => (
                <Fragment key={u}>
                  {i === 0 ? " against " : ", "}
                  <a href={u}>{host(u)}</a>
                </Fragment>
              ))
            : "."}
        </p>
      ) : null}
    </div>
  );
}

export function ProseSections({ sections, faq }: { sections: PageSection[]; faq?: { question: string; answer: string }[] }) {
  return (
    <>
      {sections.map((s, i) => (
        <section
          key={s.id}
          id={s.id}
          className={i % 2 === 0 ? "section section-alt" : "section"}
        >
          {s.anchors?.map((a) => (
            <span key={a} id={a} className="anchor-alias" />
          ))}
          {s.id === "raw-dog-food" ? (
            /* Page-length: the raw-feeding depth folds under its own heading,
                one click away; every word of the copy stays on the page. */
            <details className="section-fold">
              <summary><h2>{s.title}</h2></summary>
              <div className="section-flow">
                <InlineText text={s.body} />
              </div>
            </details>
          ) : (
            <>
              <h2>{s.title}</h2>
              <div className="section-flow">
                <InlineText text={s.body} />
                {s.steps && s.steps.length > 0 && (
                  <ol className="steps">
                    {s.steps.map((st, i) => (
                      <li key={i}>
                        {typeof st === "string" ? (
                          st
                        ) : (
                          <>
                            {(st as { title?: string }).title && (
                              <strong>{(st as { title?: string }).title}</strong>
                            )}
                            <InlineText text={(st as { body?: string }).body ?? ""} />
                          </>
                        )}
                      </li>
                    ))}
                  </ol>
                )}
                {s.items && s.items.length > 0 && (
                  <dl className="points">
                    {s.items.map((it, i) => (
                      <div key={i} className="point">
                        <dt>{it.title}</dt>
                        <dd>
                          <InlineText text={it.body} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                )}
                {s.table && <PlainTable table={s.table} />}
                {s.image && <Figure image={s.image} />}
              </div>
            </>
          )}
          {s.id === "faq" && faq && faq.length > 0 && (
            <div className="faq-list">
              {faq.map((f, i) => (
                /* Page-length: questions stay visible as anchors, answers fold. */
                <div key={i} className="faq-item">
                  <details>
                    <summary>{f.question}</summary>
                    <InlineText text={f.answer} />
                  </details>
                </div>
              ))}
            </div>
          )}
        </section>
      ))}
    </>
  );
}
