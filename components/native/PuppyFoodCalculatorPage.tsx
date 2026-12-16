// Puppy food calculator: a full tool page — the puppy calculator sits
// directly under the headline (tool-first, like /cat-food-calculator/),
// then the approved prose (month table, worked example, FAQ) renders
// verbatim below it. Not an article embedding the tool: this is the
// tool's own page.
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
        <div className="wrap page-lead">
          <h1>{content.h1}</h1>
        </div>
          <div className="wrap tool-band">
            <section className="tool-block" aria-label="Puppy food calculator">
              <FeedingTool strings={strings} mode="puppy" id="puppy-tool" />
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
