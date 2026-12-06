import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { UI } from "@/lib/ui-strings";
import { renderCopy } from "@/components/native/Copy";
import type { SiteConfig } from "@/lib/site-config";

type Section = { id: string; title: string; body: string };
export type DocContent = {
  h1: string;
  heroText: string;
  sections: Section[];
  faq?: { question: string; answer: string }[];
  schema?: { dateModified?: string; name?: string };
};

// Legal pages share one reading layout: they answer the same job — a policy
// statement, in order, with its last-updated date beside the title.
export default function DocPage({ content, config }: { content: DocContent; config: SiteConfig }) {
  return (
    <>
      <SiteHeader config={config} />
      <a className="skip-link" href="#main">
        {UI.skipToContent}
      </a>
      <div className="hero hero-slim">
        <div className="container">
          <h1>{content.h1}</h1>
          <p className="lede">{renderCopy(content.heroText)}</p>
          {content.schema?.dateModified && (
            <p className="note">
              Last updated <time dateTime={content.schema.dateModified}>{content.schema.dateModified}</time>
            </p>
          )}
        </div>
      </div>
      <main id="main" className="container">
        <div className="doc-body">
          {content.sections.map((section) => (
            <section key={section.id} id={section.id}>
              <h2>{section.title}</h2>
              <p>{renderCopy(section.body)}</p>
            </section>
          ))}
          {content.faq && content.faq.length > 0 && (
            <section id="faq">
              <h2>Frequently asked questions</h2>
              <div className="faq-grid">
                {content.faq.map((item) => (
                  <div key={item.question}>
                    <h3>{item.question}</h3>
                    <p>{renderCopy(item.answer)}</p>
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
