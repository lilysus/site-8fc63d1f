// The home page: the approved first screen — one compact h1 as the tool's
// title, the bag-label card with the life-stage ticks filling the screen, the
// lede under the tool; the approved sections follow, ending in the accent
// closing band back at the tool.
import FeedingTool from "./FeedingTool";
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
        <section className="hero" id="calculator">
          <h1>{content.h1}</h1>
          <FeedingTool strings={strings} variant="home" id="tool" />
          <p className="hero-intro">
            <InlineText text={content.heroText} as="span" />
          </p>
        </section>
        <ProseSections sections={content.sections ?? []} faq={content.faq} />
        {/* Closing: the page's one action, back at the tool at the top. */}
        {cta ? (
          <section className="closing" aria-label={cta.label}>
            <a className="btn-primary" href="#calculator">
              {cta.label}
            </a>
          </section>
        ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
