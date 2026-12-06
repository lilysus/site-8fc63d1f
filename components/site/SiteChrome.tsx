import Link from "next/link";
import type { SiteConfig } from "@/lib/site-config";
import { UI } from "@/lib/ui-strings";

function BrandMark() {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className="brand-mark">
      <rect x="10" y="26" width="44" height="14" rx="7" fill="#2F6B4F" />
      <path d="M18 28 A14 14 0 0 0 46 28 Z" fill="#2F6B4F" />
      <rect x="14" y="22" width="36" height="6" rx="3" fill="#E4A73F" />
    </svg>
  );
}

export function SiteHeader({ config }: { config: SiteConfig }) {
  const home = config.nav[0]?.href ?? "/";
  return (
    <header className="site-header">
      <div className="container header-row">
        <Link className="brand" href={home}>
          <BrandMark />
          {UI.brandName}
        </Link>
        <nav aria-label="Main">
          {config.nav.map((item) => (
            <Link key={item.href} href={item.href} aria-current={item.href === home ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
          <Link href="/contact/">{UI.contactNav}</Link>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter({ config }: { config: SiteConfig }) {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-cols">
          {(config.footerGroups ?? []).map((group) => (
            <div key={group.title}>
              <h3>{group.title}</h3>
              {group.links.map((link) => (
                <Link key={link.href} href={link.href}>
                  {link.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
        <p className="footer-note">{config.footerNote || UI.footerNote}</p>
      </div>
    </footer>
  );
}
