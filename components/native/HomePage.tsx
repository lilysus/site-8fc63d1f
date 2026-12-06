import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { uiStringsFor } from "@/lib/ui-strings";
import { renderCopy } from "@/components/native/Copy";
import type { SiteConfig } from "@/lib/site-config";
import {
  AdultCalculator,
  PuppyCalculator,
  CatCalculator,
  RawCalculator,
} from "./PortionCalculator";

type Section = {
  id: string;
  title: string;
  body: string;
  steps?: { title: string; body: string }[];
  items?: { title: string; body: string }[];
};

type HomeContent = {
  h1: string;
  heroText: string;
  sections: Section[];
  faq?: { question: string; answer: string }[];
};

export default function HomePage({ content, config }: { content: HomeContent; config: SiteConfig }) {
  const t = uiStringsFor("en");
  return (
    <>
      <SiteHeader config={config} />
      <a className="skip-link" href="#main">
        {t.skipToContent}
      </a>
      <div className="hero">
        <div className="container">
          <h1>{content.h1}</h1>
          <p className="lede">{renderCopy(content.heroText)}</p>
          <p className="note">{t.heroNote}</p>
        </div>
      </div>

      <main id="main" className="container">
        <div className="row" id="d-w">
          <AdultCalculator text={t} />
          <aside>
            <h2>{t.asideTitle}</h2>
            <p>{t.asideBody}</p>
            <p className="formula">{t.asideFormula}</p>
            <figure>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/hero-dog-bowl.png" alt={t.asidePhotoAlt} className="hero-photo" />
              <figcaption>{t.asidePhotoCaption}</figcaption>
            </figure>
          </aside>
        </div>

        <div className="tools-row">
          <section id="puppy-portions">
            <h2>{t.puppyTitle}</h2>
            <PuppyCalculator text={t} />
          </section>
          <section id="cat-portions">
            <h2>{t.catTitle}</h2>
            <CatCalculator text={t} />
          </section>
        </div>
        <section id="raw-portions" className="raw-section">
          <h2>{t.rawTitle}</h2>
          <RawCalculator text={t} />
        </section>

        {content.sections.map((section) => {
          if (section.id === "faq") {
            return (
              <section key={section.id} id={section.id}>
                <h2>{section.title}</h2>
                {section.body && <p>{renderCopy(section.body)}</p>}
                <div className="faq-grid">
                  {(content.faq ?? []).map((item) => (
                    <div key={item.question}>
                      <h3>{item.question}</h3>
                      <p>{renderCopy(item.answer)}</p>
                    </div>
                  ))}
                </div>
              </section>
            );
          }
          const list = section.steps ?? section.items ?? [];
          return (
            <section key={section.id} id={section.id}>
              <h2>{section.title}</h2>
              {section.body && <p className="section-body">{renderCopy(section.body)}</p>}
              {list.length > 0 && (
                <div className="step-grid">
                  {list.map((item) => (
                    <div key={item.title} className="step">
                      <h3>{item.title}</h3>
                      <p>{renderCopy(item.body)}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}

        <section className="closing">
          <h2>{t.closingTitle}</h2>
          <p>
            <a href="#d-w">{t.closingLabel}</a>
          </p>
        </section>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
