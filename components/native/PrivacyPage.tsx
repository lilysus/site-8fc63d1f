// Privacy policy: a reading page in the site's system, its promise stated once
// up top, sections following, and a way back to the tool at the end.
import { InlineText, ProseSections } from "./PageSections";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

const formatDate = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
};

export default function PrivacyPage({ content, config }: NativeRouteProps) {
  const strings = uiStringsFor("en");
  return (
    <>
      <SiteHeader config={config} />
      <main id="main" tabIndex={-1}>
        <article>
        <div className="wrap page-lead">
          <h1>{content.h1}</h1>
          <p className="lede"><InlineText text={content.heroText} as="span" /></p>
          {content.lastUpdated ? (
            <p className="last-updated">
              <time dateTime={content.lastUpdated}>
                {strings.lastUpdated}: {formatDate(content.lastUpdated)}
              </time>
            </p>
          ) : null}
        </div>
        <div className="wrap">
          <ProseSections sections={content.sections ?? []} faq={content.faq} />
          <p className="closing quiet">
            <a href="/">Back to the dog food calculator</a> ·{" "}
            <a href="/about/">About this dog food calculator</a>
          </p>
        </div>
        </article>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
