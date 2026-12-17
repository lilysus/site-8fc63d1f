"use client";
// Site chrome. The contract this file must keep: SiteHeader/SiteFooter
// signatures ({ config, currentPath? } / { config }), nav links carrying
// aria-current, config.brandLogo, config.footerGroups, config.footerNote,
// named links and buttons, and the skip link. The look is the site's own:
// a plain bar on the sage ground, the nav in one group, a drawer menu on
// phones (see app/globals.css).
import { usePathname } from "next/navigation";
import { uiStringsFor } from "../../lib/ui-strings";

type ChromeConfig = {
  brandName?: string | null;
  brandLogo?: string | null;
  nav?: { label: string; href: string }[];
  footerGroups?: { title: string; links: { label: string; href: string }[] }[];
  footerNote?: string | null;
};

const FALLBACK_NAV: { label: string; href: string }[] = [
  { label: "Puppy Food Calculator", href: "/puppy-food-calculator/" },
  { label: "Cat Food Calculator", href: "/cat-food-calculator/" },
  { label: "Feeding Guide", href: "/how-much-to-feed-my-dog/" },
  { label: "About", href: "/about/" },
];

const FALLBACK_GROUPS: { title: string; links: { label: string; href: string }[] }[] = [
  {
    title: "Calculators",
    links: [
      { label: "Dog Food Calculator", href: "/" },
      { label: "Puppy Food Calculator", href: "/puppy-food-calculator/" },
      { label: "Cat Food Calculator", href: "/cat-food-calculator/" },
    ],
  },
  {
    title: "Learn",
    links: [
      { label: "Feeding Guide", href: "/how-much-to-feed-my-dog/" },
      { label: "About", href: "/about/" },
      { label: "Contact", href: "/contact/" },
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Privacy Policy", href: "/privacy/" },
      { label: "Terms of Use", href: "/terms/" },
      { label: "Cookie Policy", href: "/cookies/" },
    ],
  },
];

function isActive(href: string, path: string): boolean {
  if (href === "/") return path === "/";
  return path === href || `${path}/` === href;
}

function navLink(item: { label: string; href: string }, path: string) {
  return (
    <a
      key={item.href}
      href={item.href}
      aria-current={isActive(item.href, path) ? "page" : undefined}
    >
      {item.label}
    </a>
  );
}

export function SiteHeader({
  config,
  currentPath,
}: {
  config: ChromeConfig;
  currentPath?: string;
}) {
  const pathname = usePathname();
  const path = currentPath ?? pathname ?? "/";
  const strings = uiStringsFor("en");
  const nav = config.nav?.length ? config.nav : FALLBACK_NAV;
  return (
    <>
      <a className="skip-link" href="#main">
        {strings.skip}
      </a>
      <header className="ss-header">
        <div className="ss-header-row">
          <a className="ss-brand" href="/" aria-label={`${config.brandName ?? "Dog Food Calculator"} — home`}>
            {config.brandLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img className="brand-logo" src={config.brandLogo} alt="" width={32} height={32} />
            ) : null}
            <span className="brand-name">{config.brandName ?? "Dog Food Calculator"}</span>
          </a>
          <nav className="ss-header-nav" aria-label="Main">
            {nav.map((item) => navLink(item, path))}
          </nav>
          <details className="ss-header-menu">
            <summary aria-label={strings.menu}>{strings.menu}</summary>
            <nav className="ss-header-drawer" aria-label="All pages">
              {nav.map((item) => navLink(item, path))}
            </nav>
          </details>
        </div>
      </header>
    </>
  );
}

export function SiteFooter({ config }: { config: ChromeConfig }) {
  const groups = config.footerGroups?.length ? config.footerGroups : FALLBACK_GROUPS;
  return (
    <footer className="ss-footer">
      <div className="ss-footer-inner">
        <div className="ss-footer-columns">
          {groups.map((group) => (
            <div key={group.title} className="ss-footer-group">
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
