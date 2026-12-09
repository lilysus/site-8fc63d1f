// The home page: the comp's first screen (ochre field band, white tool card,
// hero photo) with the tool as the subject, then the approved sections.
import FeedingTool from "./FeedingTool";
import ToolFold from "./ToolFold";
import { Figure, InlineText, ProseSections } from "./PageSections";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import FunnelVisit from "./FunnelVisit";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

export default function HomePage({ content, config }: NativeRouteProps) {
  const strings = uiStringsFor("en");
  const cta = content.ctas?.[0];
  return (
    <>
      <SiteHeader config={config} />
      <FunnelVisit />
      <main id="main">
        <div className="hero">
          <div className="wrap">
            <div className="hero-copy">
              <h1>{content.h1}</h1>
              <p className="lede"><InlineText text={content.heroText} as="span" /></p>
              <FeedingTool strings={strings} mode="adult" id="tool" />
              {content.heroNote ? (
                <p className="hero-note"><InlineText text={content.heroNote} as="span" /></p>
              ) : null}
            </div>
            {content.hero ? <Figure image={content.hero} className="hero-photo" /> : null}
          </div>
        </div>
        <div className="wrap tool-band" aria-labelledby="other-tools">
          {/* Page-length: the sibling calculators fold behind one disclosure so
              the home reads in about five screens; every tool stays pressable
              by opening the fold. */}
          <ToolFold id="more-tools" labelId="other-tools" label="More feeding calculators">
            <section className="tool-block" aria-label={strings.toolPuppy}>
              <h3>{strings.toolPuppy}</h3>
              <FeedingTool strings={strings} mode="puppy" id="puppy-tool" />
            </section>
            <section className="tool-block" aria-label={strings.toolCat}>
              <h3>{strings.toolCat}</h3>
              <FeedingTool strings={strings} mode="cat" id="cat-tool" />
            </section>
            <section className="tool-block" aria-label={strings.toolRaw}>
              <h3>{strings.toolRaw}</h3>
              <FeedingTool strings={strings} mode="raw" id="raw-tool" />
            </section>
          </ToolFold>
        </div>
        <div className="wrap">
          <ProseSections sections={content.sections ?? []} faq={content.faq} />
          {cta ? (
            <p className="closing">
              <a className="btn-primary" href={cta.href}>
                {cta.label}
              </a>
            </p>
          ) : null}
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
