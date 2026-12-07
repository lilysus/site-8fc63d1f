// The home page: the comp's first screen (ochre field band, white tool card,
// hero photo) with the tool as the subject, then the approved sections.
import FeedingTool from "./FeedingTool";
import { Figure, InlineText, ProseSections } from "./PageSections";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

export default function HomePage({ content, config }: NativeRouteProps) {
  const strings = uiStringsFor("en");
  const cta = content.ctas?.[0];
  return (
    <>
      <SiteHeader config={config} />
      <main id="main">
        <div className="hero">
          <div className="wrap">
            <div className="hero-copy">
              <h1>{content.h1}</h1>
              <p className="lede"><InlineText text={content.heroText} as="span" /></p>
              <FeedingTool strings={strings} id="tool" />
            </div>
            {content.hero ? <Figure image={content.hero} className="hero-photo" /> : null}
          </div>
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
