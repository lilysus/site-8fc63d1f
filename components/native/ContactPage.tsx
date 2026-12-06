"use client";

import { useState } from "react";
import { SiteFooter, SiteHeader } from "@/components/site/SiteChrome";
import { UI } from "@/lib/ui-strings";
import { renderCopy } from "@/components/native/Copy";
import type { SiteConfig } from "@/lib/site-config";

type Section = { id: string; title: string; body: string; items?: { title: string; body: string }[] };
type ContactContent = { h1: string; heroText: string; sections: Section[] };

export default function ContactPage({ content, config }: { content: ContactContent; config: SiteConfig }) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.includes("@") || message.trim().length === 0) {
      setStatus(UI.statusInvalid);
      return;
    }
    setSending(true);
    setStatus(UI.sending);
    try {
      const res = await fetch("/api/_site/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, message }),
      });
      setStatus(res.ok ? UI.statusSent : UI.statusError);
      if (res.ok) {
        setMessage("");
      }
    } catch {
      setStatus(UI.statusError);
    } finally {
      setSending(false);
    }
  }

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
        </div>
      </div>
      <main id="main" className="container">
        <div className="row row-contact">
          <div className="contact-copy">
            {content.sections.map((section) => (
              <section key={section.id} id={section.id}>
                <h2>{section.title}</h2>
                {section.body && <p>{renderCopy(section.body)}</p>}
                {section.items && (
                  <ul>
                    {section.items.map((item) => (
                      <li key={item.title}>
                        <strong>{item.title}</strong> — {renderCopy(item.body)}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
          <div className="tool-card contact-card">
            <h2>{UI.contactFormTitle}</h2>
            <p>{UI.contactFormLead}</p>
            <form data-shipsite-contact onSubmit={submit}>
              <div className="field">
                <label htmlFor="cf-email">{UI.emailLabel}</label>
                <input
                  id="cf-email"
                  name="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="cf-message">{UI.messageLabel}</label>
                <textarea
                  id="cf-message"
                  name="message"
                  required
                  rows={6}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                />
              </div>
              <button type="submit" className="calculate" aria-busy={sending} disabled={sending}>
                {sending ? UI.sending : UI.sendLabel}
              </button>
              <p data-shipsite-status role="status" aria-live="polite" className="form-status">
                {status}
              </p>
            </form>
          </div>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
