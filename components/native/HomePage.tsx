// The home page: the comp's first screen (ochre field band, white tool card,
// hero photo) with the tool as the subject, then the approved sections.
import FeedingTool from "./FeedingTool";
import ToolFold from "./ToolFold";
import { Figure, InlineText, ProseSections } from "./PageSections";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import FunnelVisit from "./FunnelVisit";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

const formatDate = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
};

export default function HomePage({ content, config }: NativeRouteProps) {
  const strings = uiStringsFor("en");
  const cta = content.ctas?.[0];
  return (
    <>
      <SiteHeader config={config} />
      <FunnelVisit />
      <main id="main" tabIndex={-1}>
        <div className="hero">
          <div className="wrap">
            <div className="hero-copy">
              <h1>{content.h1}</h1>
              <p className="lede"><InlineText text={content.heroText} as="span" /></p>
              <FeedingTool strings={strings} mode="adult" id="tool" />
              <p className="tool-guide-link">
                <a href="#weight-loss-what">{strings.weightLossSectionLink}</a>
              </p>
              {content.heroNote ? (
              <p className="hero-note"><InlineText text={content.heroNote} as="span" /></p>
            ) : null}
            {content.hero?.caption ? (
              /* First-screen-text: the photo's caption and credit are
                  explanation, not a field hint — they live below the tool,
                  out of the first screen's reading path. */
              <p className="hero-note photo-caption">
                {content.hero.caption}
                {content.hero.credit ? ` (${content.hero.credit})` : ""}
              </p>
            ) : null}
              {content.lastUpdated ? (
                <p className="last-updated">
                  <time dateTime={content.lastUpdated}>
                    {strings.lastUpdated}: {formatDate(content.lastUpdated)}
                  </time>
                </p>
              ) : null}
            </div>
            {/* First-screen-text: the hero photo stays in the band without its
                caption; caption and credit render below the tool instead. */}
            {content.hero ? (
              <Figure image={{ ...content.hero, caption: undefined, credit: undefined }} className="hero-photo" />
            ) : null}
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
        </div>
        {/* Closing-entry: the page's own closing block sits outside the shared
            prose wrap, so the page ends with one short line and one action
            that links back to the tool above. */}
        {cta ? (
          <section className="wrap closing" aria-label={cta.label}>
            <p>{content.closingNote}</p>
            <p>
              <a className="btn-primary" href={cta.href}>
                {cta.label}
              </a>
            </p>
          </section>
        ) : null}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
