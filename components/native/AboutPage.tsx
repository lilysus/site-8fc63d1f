// About page: the entity hub — what the calculator is and how it works, told
// once, in the site's reading-page system. The approved copy renders verbatim;
// the lead carries the page's two calls to action and the questions sit at the
// end, the way the prose pages do it.
import { InlineText, ProseSections } from "./PageSections";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

const formatDate = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
};

export default function AboutPage({ content, config }: NativeRouteProps) {
  const strings = uiStringsFor("en");
  return (
    <>
      <SiteHeader config={config} />
      <main id="main" tabIndex={-1}>
        <article>
          <div className="wrap page-lead">
            <h1>{content.h1}</h1>
            <p className="lede">
              <InlineText text={content.heroText} as="span" />
            </p>
            {content.ctas?.length ? (
              <div className="cta-row">
                {content.ctas.map((cta) => (
                  <a
                    key={cta.href}
                    className={cta.primary ? "btn-primary" : "cta-secondary"}
                    href={cta.href}
                  >
                    {cta.label}
                  </a>
                ))}
              </div>
            ) : null}
            {content.lastUpdated ? (
              <p className="last-updated">
                <time dateTime={content.lastUpdated}>
                  {strings.lastUpdated}: {formatDate(content.lastUpdated)}
                </time>
              </p>
            ) : null}
          </div>
          <div className="wrap">
            <ProseSections sections={content.sections ?? []} />
            {content.faq && content.faq.length > 0 ? (
              <section id="faq" className="section">
                <div className="section-flow">
                  <dl className="faq-list">
                    {content.faq.map((f, i) => (
                      <div key={i} className="faq-item">
                        <dt>{f.question}</dt>
                        <dd>
                          <InlineText text={f.answer} />
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </section>
            ) : null}
          </div>
        </article>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
