// The contact page: the way to reach the operator is the page's job — the form
// sits where the eye lands, with what to send said once above it.
"use client";
import { InlineText, ProseSections } from "./PageSections";
import { SiteFooter, SiteHeader } from "../site/SiteChrome";
import type { NativeRouteProps } from "./registry";
import { useState } from "react";
import { uiStringsFor } from "../../lib/ui-strings";

const formatDate = (iso: string) => {
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime()) ? iso : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
};

export default function ContactPage({ content, config }: NativeRouteProps) {
  const strings = uiStringsFor("en");
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    setStatus("Sending…");
    try {
      const response = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(data.get("name") ?? ""),
          email: String(data.get("email") ?? ""),
          message: String(data.get("message") ?? ""),
          path: "/contact/",
        }),
      });
      const payload = (await response.json()) as { ok?: boolean; error?: string };
      setStatus(
        payload.ok
          ? "Thanks — your message is stored and we will reply by email."
          : `Sorry, the message was not stored (${payload.error ?? "try again"}).`
      );
      if (payload.ok) form.reset();
    } catch {
      setStatus("Sorry, the message could not be sent. Please try again.");
    } finally {
      setBusy(false);
    }
  }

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
        <div className="wrap contact-grid">
          <form
            className="contact-form"
            data-shipsite-contact
            onSubmit={submit}
            aria-label="Contact form"
          >
            <div className="field">
              <label htmlFor="contact-name">Your name</label>
              <input
                id="contact-name"
                name="name"
                type="text"
                autoComplete="name"
                placeholder="Optional"
              />
            </div>
            <div className="field">
              <label htmlFor="contact-email">Your email</label>
              <input
                id="contact-email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
              />
            </div>
            <div className="field">
              <label htmlFor="contact-message">Message</label>
              <textarea
                id="contact-message"
                name="message"
                rows={6}
                required
                placeholder="What is the message about?"
              />
            </div>
            <button className="btn-primary" type="submit" aria-busy={busy}>
              Send message
            </button>
            <p className="error-line" data-shipsite-status role="status" aria-live="polite">
              {status}
            </p>
          </form>
          <div className="contact-aside">
            {content.sections?.[0] ? (
              <section id={content.sections[0].id} className="section">
                <h2>{content.sections[0].title}</h2>
                <div className="section-flow">
                  <InlineText text={content.sections[0].body} />
                  {content.sections[0].items?.length ? (
                    <dl className="points">
                      {content.sections[0].items.map((item) => (
                        <div key={item.title} className="point">
                          <dt>{item.title}</dt>
                          <dd>
                            <InlineText text={item.body} />
                          </dd>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                </div>
              </section>
            ) : null}
          </div>
        </div>
        {content.sections && content.sections.length > 1 ? (
          <div className="wrap">
            <ProseSections sections={content.sections.slice(1)} />
          </div>
        ) : null}
        <div className="wrap">
          <p className="closing quiet">
            <a href="/about/">About this dog food calculator</a> ·{" "}
            <a href="/">Back to the dog food calculator</a>
          </p>
        </div>
        </article>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
