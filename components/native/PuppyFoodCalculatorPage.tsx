// Puppy food calculator: a full tool page — the puppy calculator sits in
// the lead like on the homepage, then the approved prose (month table,
// worked example, FAQ) renders verbatim below it. Same reading-page
// system as /cat-food-calculator/.
import FeedingTool from "./FeedingTool";
import { InlineText, ProseSections } from "./PageSections";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

export default function PuppyFoodCalculatorPage({ content, config }: NativeRouteProps) {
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
          </div>
          <div className="wrap tool-band">
            <section className="tool-block" aria-label="Puppy food calculator">
              <FeedingTool strings={strings} mode="puppy" id="puppy-tool" />
            </section>
            {content.toolNote ? <p className="tool-note">{content.toolNote}</p> : null}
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
