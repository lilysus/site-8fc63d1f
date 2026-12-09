// The site's shared chrome: the ochre bar with the brand mark and the nav, and
// the footer with its groups and the smallprint. Every top-level page the site
// publishes is reachable from one of them; the look is the approved comp's.
"use client";

import { usePathname } from "next/navigation";
import type { SiteConfig } from "@/lib/site-config";

export type ChromeProps = { config: SiteConfig; currentPath?: string };

const FALLBACK_GROUPS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Calculator",
    links: [
      { label: "Dog food calculator", href: "/" },
      { label: "Cat food calculator", href: "/cat-food-calculator/" },
      { label: "Contact", href: "/contact/" },
    ],
  },
  {
    title: "Trust",
    links: [
      { label: "Privacy policy", href: "/privacy/" },
      { label: "Terms of use", href: "/terms/" },
      { label: "Cookie policy", href: "/cookies/" },
    ],
  },
];

function BrandMark() {
  return (
    <svg width="40" height="22" viewBox="0 0 64 34" aria-hidden="true">
      <path d="M8 12h48a24 20 0 0 1-48 0Z" fill="#2F6B4F" />
      <path d="M17 10a15 8 0 0 1 30 0Z" fill="#FAF6ED" />
      <rect x="6" y="28" width="52" height="5" rx="2.5" fill="#2F6B4F" />
    </svg>
  );
}

export function SiteHeader({ config, currentPath }: ChromeProps) {
  const pathname = usePathname();
  const path = currentPath ?? pathname;
  const nav = config.nav?.length
    ? config.nav
    : [
        { label: "Home", href: "/" },
        { label: "Contact", href: "/contact/" },
      ];
  return (
    <>
      <a className="skip-link" href="#main">
        Skip to main content
      </a>
      <header className="site">
        <div className="wrap">
          <nav className="bar" aria-label="Main">
            <a className="brand" href="/">
              {config.brandLogo ? (
                <img className="brand-logo" src={config.brandLogo} alt="" />
              ) : (
                <BrandMark />
              )}
              {config.brandName}
            </a>
            <div className="links">
              {nav.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  aria-current={item.href === path ? "page" : undefined}
                >
                  {item.label}
                </a>
              ))}
            </div>
          </nav>
        </div>
      </header>
    </>
  );
}

export function SiteFooter({ config }: ChromeProps) {
  const groups = config.footerGroups?.length ? config.footerGroups : FALLBACK_GROUPS;
  return (
    <footer className="site">
      <div className="wrap">
        <div className="cols">
          {groups.map((group) => (
            <div key={group.title}>
              <h2>{group.title}</h2>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <a href={link.href}>{link.label}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <p className="smallprint">{config.footerNote}</p>
      </div>
    </footer>
  );
}
