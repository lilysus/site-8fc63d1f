// The home page: the approved first screen — one compact h1 as the tool's
// title, then the tool card itself filling the screen, then the short answer
// below the tool; the approved sections follow, banded full-bleed.
import FeedingTool from "./FeedingTool";
import ToolFold from "./ToolFold";
import { InlineText, ProseSections } from "./PageSections";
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
      <main id="main" tabIndex={-1}>
        <section className="hero">
          <h1>{content.h1}</h1>
          <div className="hero-tool">
            <FeedingTool strings={strings} mode="adult" id="tool" />
          </div>
          <p className="hero-intro">
            <InlineText text={content.heroText} as="span" />
          </p>
        </section>
        {/* Page-length: the sibling calculators fold behind one disclosure so
            the home's first screen stays the dog tool; every tool stays
            pressable by opening the fold. Raw ratios are no longer on this
            route's declared tools, so the fold carries puppy and cat only. */}
        <div className="wrap tool-band">
          <ToolFold
            id="more-tools"
            labelId="other-tools"
            label={strings.moreTools}
            showLabel={strings.show}
            hideLabel={strings.hide}
          >
            <section className="tool-block" aria-label={strings.toolPuppy}>
              <h2>{strings.toolPuppy}</h2>
              <FeedingTool strings={strings} mode="puppy" id="puppy-tool" />
            </section>
            <section className="tool-block" aria-label={strings.toolCat}>
              <h2>{strings.toolCat}</h2>
              <FeedingTool strings={strings} mode="cat" id="cat-tool" />
            </section>
          </ToolFold>
        </div>
        <ProseSections sections={content.sections ?? []} faq={content.faq} />
        {/* Closing: the page's one action, back at the tool at the top. */}
        {cta ? (
          <section className="closing" aria-label={cta.label}>
            <a className="btn-primary" href={cta.href}>
              {cta.label}
            </a>
          </section>
        ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
