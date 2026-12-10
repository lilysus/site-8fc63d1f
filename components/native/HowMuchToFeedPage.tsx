// Feeding guide: the page that teaches the method behind the calculator —
// same reading-page system as /about/, the approved copy renders verbatim.
// The lead carries the page's two calls to action (the calculator, and the
// formulas on /about/); the worked example and FAQ sit where the prose puts
// them.
import { InlineText, ProseSections } from "./PageSections";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import type { NativeRouteProps } from "./registry";

export default function HowMuchToFeedPage({ content, config }: NativeRouteProps) {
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
