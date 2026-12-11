// Cat food calculator: this route IS the cat tool's own page (role
// tool_variant), so it is composed tool-first like the homepage's hero —
// h1 and the CTAs, then the calculator itself; the lede and the privacy
// line move below the tool (first-screen-text budget), and the approved
// prose (BCS, life stage, wet/dry conversion) renders verbatim below.
// Not an article that embeds an instrument: the tool lives here, once.
import FeedingTool from "./FeedingTool";
import { InlineText, ProseSections } from "./PageSections";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

export default function CatFoodCalculatorPage({ content, config }: NativeRouteProps) {
  const strings = uiStringsFor("en");
  return (
    <>
      <SiteHeader config={config} />
      <main id="main" tabIndex={-1}>
        <div className="wrap page-lead">
          <h1>{content.h1}</h1>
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
        <div className="wrap tool-band">
          <section id="calculator" className="tool-block" aria-label="Cat food calculator">
            <FeedingTool strings={strings} mode="cat" id="cat-tool" />
          </section>
          <p className="lede">
            <InlineText text={content.heroText} as="span" />
          </p>
          {content.toolNote ? <p className="tool-note">{content.toolNote}</p> : null}
        </div>
        <div className="wrap">
          <ProseSections sections={content.sections ?? []} />
          {content.faq && content.faq.length > 0 ? (
            <section id="faq" className="section">
              <h2>Cat feeding FAQ</h2>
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
      </main>
      <SiteFooter config={config} />
    </>
  );
}
