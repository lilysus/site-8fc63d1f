// Terms of use: the clauses as a numbered reading page — the order is the
// contract's, so the sections count themselves plainly.
import { InlineText, ProseSections } from "./PageSections";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

const formatDate = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
};

export default function TermsPage({ content, config }: NativeRouteProps) {
  const strings = uiStringsFor("en");
  const sections = content.sections ?? [];
  return (
    <>
      <SiteHeader config={config} />
      <main id="main" tabIndex={-1}>
        <article>
        <div className="wrap page-lead">
          <h1>{content.h1}</h1>
          <p className="lede"><InlineText text={content.heroText} as="span" /></p>
          {content.lastUpdated ? (
            <p className="last-updated">
              <time dateTime={content.lastUpdated}>
                {strings.lastUpdated}: {formatDate(content.lastUpdated)}
              </time>
            </p>
          ) : null}
        </div>
        <div className="wrap">
          <ol className="terms-list">
            {sections.map((section) => (
              <li key={section.id} id={section.id}>
                <h2>{section.title}</h2>
                <InlineText text={section.body} />
                {section.items?.length ? (
                  <ul>
                    {section.items.map((item) => (
                      <li key={item.title}>
                        <strong>{item.title}.</strong> <InlineText text={item.body} />
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ol>
          {content.faq?.length ? <ProseSections sections={[]} faq={content.faq} /> : null}
          <p className="closing quiet">
            <a href="/">Back to the dog food calculator</a>
          </p>
        </div>
        </article>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
