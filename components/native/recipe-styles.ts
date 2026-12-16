// The site's own visual recipe, ported from the approved first-screen comp
// (.shipsite/plan/approved-drafts/home.html) and extended with the shared
// chrome, the prose pages and the states the controls sheet draws. PageRenderer
// links this into every page's <head>; nothing styles the page but this file.
export const recipeStyles: string = `
:root{--background:#FAF6ED;--surface:#FFFFFF;--text:#21362B;--accent:#2F6B4F;--secondary:#E4A73F;--field:#E4A73F;--rc:20px;--rp:16px;--rk:10px;--text-display:clamp(2.0736rem,1.8236rem + 1.0255vw,2.7466rem);--type-display:clamp(2.0736rem,1.8236rem + 1.0255vw,2.7466rem);}
*{box-sizing:border-box;}
html{font-family:'Hanken Grotesk','Segoe UI',sans-serif;color:var(--text);background:var(--background);}
body{margin:0;font-size:17px;line-height:1.6;}
h1,h2,h3{text-wrap:balance;} p{text-wrap:pretty;}
a{color:var(--accent);}
/* ---------- chrome ---------- */
.skip-link{position:absolute;left:-9999px;top:0;background:var(--surface);color:var(--accent);padding:10px 16px;border-radius:0 0 8px 0;z-index:60;font-weight:700;}
.skip-link:focus-visible{left:0;}
.anchor-alias{display:block;height:0;}
header.site{background:var(--field);}
.wrap{max-width:1160px;margin:0 auto;padding:0 32px;}
nav.bar{display:flex;align-items:center;justify-content:space-between;padding:16px 0;gap:12px 16px;flex-wrap:wrap;}
.brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:18px;color:var(--text);text-decoration:none;min-height:44px;}
.brand svg{display:block;}
.links{display:flex;gap:28px;align-items:center;flex-wrap:wrap;}
	.links a{color:var(--text);text-decoration:underline;text-underline-offset:3px;font-weight:400;min-height:24px;display:inline-block;padding:4px 0;}
	.links a:hover{color:#0f2a1d;}
	.links a[aria-current="page"]{font-weight:700;text-decoration:none;border-bottom:2px solid var(--text);}
.hero-copy a,.page-lead a,.contact-aside a{color:var(--text);font-weight:700;}
.menu-toggle{display:none;}
footer.site{background:var(--field);margin-top:0;}
footer.site .cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:32px;padding:44px 0 28px;}
footer.site h2{font-size:14px;margin:0 0 10px;}
footer.site ul{list-style:none;margin:0;padding:0;display:grid;gap:8px;}
footer.site a{color:var(--text);text-decoration:underline;text-underline-offset:3px;min-height:24px;display:inline-block;padding:2px 0;}
footer.site .smallprint{font-size:13px;color:rgba(33,54,43,.8);padding:0 0 28px;max-width:72ch;}
/* ---------- hero + tool ---------- */
.hero{background:var(--field);}
.hero .wrap{display:grid;grid-template-columns:1fr;gap:18px;padding-top:6px;align-items:start;}
.hero-copy h1{font-size:var(--text-display, clamp(2.0736rem, 1.8236rem + 1.0255vw, 2.7466rem));line-height:1.08;margin:4px 0 6px;letter-spacing:-0.01em;}
.hero-copy .lede{font-size:18px;margin:0 0 12px;max-width:685px;}
/* HeroTool: h1, then the tool itself, then the lead, notes and links — the
   tool is the page's subject on the first screen at every width. */
.hero-copy{display:flex;flex-direction:column;align-items:flex-start;}
.hero-copy h1{order:0;}
.hero-copy .tool-card{order:1;}
.hero-copy .lede{order:2;}
.hero-copy .hero-note{order:3;}
.hero-copy .tool-guide-link{order:4;}
.hero-copy .last-updated{order:5;}
.tool-card{background:var(--surface);border-radius:var(--rc);padding:22px 24px;max-width:760px;}
.chips{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;}
.chip{border:1.5px solid rgba(33,54,43,.35);border-radius:999px;background:var(--surface);padding:8px 18px;min-height:44px;font:inherit;font-weight:400;cursor:pointer;transition:background .15s ease,color .15s ease;}
.chip:hover{background:#f1ead9;}
.chip[aria-pressed="true"]{background:var(--accent);color:#fff;border-color:var(--accent);font-weight:700;}
.grid{display:grid;grid-template-columns:1fr 1fr;gap:8px 16px;}
.field label{display:block;font-size:14px;font-weight:700;margin-bottom:3px;}
.field input,.field select{font:inherit;color:var(--text);background:var(--surface);border:1.5px solid rgba(33,54,43,.55);border-radius:var(--rk);padding:10px 12px;width:100%;min-height:44px;}
.field input:hover,.field select:hover{border-color:rgba(33,54,43,.6);}
.field input:focus-visible,.field select:focus-visible{outline:2.5px solid var(--accent);outline-offset:2px;}
.field.wide{grid-column:1 / -1;}
.btn-primary{background:var(--accent);color:#fff;border:none;border-radius:var(--rk);min-height:48px;padding:12px 24px;font:inherit;font-weight:700;cursor:pointer;width:100%;margin-top:10px;transition:filter .15s ease;}
.btn-primary:hover{filter:brightness(1.08);}
.btn-primary:active{filter:brightness(.92);}
.btn-primary:focus-visible{outline:2.5px solid var(--text);outline-offset:2px;}
.btn-primary[aria-disabled="true"]{filter:saturate(.55) brightness(.82);cursor:not-allowed;}
.btn-primary[aria-disabled="true"]:hover{filter:saturate(.55) brightness(.82);}
.btn-primary.not-ready{filter:saturate(.5) brightness(.8);cursor:not-allowed;}
.btn-primary.not-ready:hover{filter:saturate(.5) brightness(.8);}
.btn-primary.not-ready:active{filter:saturate(.5) brightness(.78);}
.last-updated{font-size:13px;color:rgba(33,54,43,.75);margin:10px 0 0;}
.download-plan{margin-top:14px;background:transparent;border:1.5px solid var(--accent);color:var(--text);border-radius:var(--rk);min-height:44px;padding:10px 20px;font:inherit;font-weight:600;cursor:pointer;width:100%;transition:filter .15s ease,background .15s ease;}
.download-plan:hover{filter:brightness(1.05);background:rgba(47,107,79,.08);}
.download-plan:focus-visible{outline:2.5px solid var(--text);outline-offset:2px;}
.error-line{color:#8a2d12;font-size:14px;font-weight:700;margin:10px 0 0;}
.hint{font-size:13px;color:rgba(33,54,43,.75);margin:10px 0 0;}
.tool-guide-link{font-size:13px;margin:10px 0 0;}
.tool-guide-link a{color:var(--accent);font-weight:600;}
/* The capability-actions group (start button + weight-loss preset) is one
   group, one width: both controls fill the card's column at every width. */
.capability-actions{display:grid;gap:10px;margin-top:10px;}
.capability-actions .btn-primary{margin-top:0;}
.capability-actions .chip{width:100%;}
/* Quiet folded-settings toggle (More options): a quiet link-styled control,
   never a second accent button. */
.more-options{justify-self:start;background:transparent;border:none;padding:2px 0;font:inherit;font-size:13px;font-weight:600;color:var(--accent);cursor:pointer;text-decoration:underline;text-underline-offset:3px;}
.more-options:hover{filter:brightness(1.08);}
.more-options:focus-visible{outline:2.5px solid var(--text);outline-offset:2px;}
/* Tool page lede below the tool (first-screen-text): styled like the
   page-lead lede it moved from. */
.tool-band .lede{font-size:18px;margin:0 0 12px;max-width:685px;}
/* Helper text and readout annotations are set compact so the whole tool loop
   (inputs, start, result, its controls, download) fits one 1440x900 screen. */
.field-hint{font-size:12px;line-height:1.5;color:rgba(33,54,43,.75);margin:3px 0 0;}
.readout .bar-label,.readout .disclaimer,.readout .supply,.readout .treats-line,.readout .hint-line{margin:8px 0 0;}
.readout .meal-list{margin:6px 0 0;}
.download-plan{margin-top:10px;}
.hint-line{font-size:13px;margin-top:8px;opacity:.95;}
.readout{background:var(--accent);color:#fff;border-radius:var(--rp);padding:16px 20px;margin-top:14px;font-variant-numeric:tabular-nums;animation:countin .3s ease-out;}
@keyframes countin{from{opacity:0;transform:translateY(6px);}to{opacity:1;transform:none;}}
.readout .big{font-size:34px;font-weight:700;line-height:1.1;}
.readout .big small{font-size:18px;font-weight:400;}
.readout .chain{display:flex;gap:18px;flex-wrap:wrap;font-size:14px;margin-top:8px;}
.portion-bar{display:flex;height:30px;border-radius:8px;overflow:hidden;margin-top:10px;}
.portion-bar span{background:var(--secondary);color:var(--text);font-size:13px;font-weight:700;display:flex;align-items:center;justify-content:center;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding:0 6px;}
.portion-bar span+span{border-left:2px solid var(--accent);}
.bar-label{font-size:13px;margin-top:6px;opacity:.9;}
.disclaimer{font-size:13px;margin-top:12px;opacity:.85;}
.hero-photo{border-radius:12px;overflow:hidden;align-self:stretch;max-height:560px;margin:0;}
.hero-photo img{width:100%;height:100%;object-fit:cover;display:block;}
.hero-photo figcaption{font-size:13px;color:var(--text);padding:10px 2px 0;}
/* ---------- prose sections ---------- */
/* One measure for reading text and one for headings, everywhere: the cap is
   in px so every font size lands on the same right edge. */
/* Balanced headline breaks and pretty-wrapped prose: no heading or lead
   ends on a short orphan line at the reading width. */
main h1,main h2,main h3,.lede{text-wrap:balance;}
main p,main li,main dd{text-wrap:pretty;}
.section-flow p,.section-flow li{max-width:560px;}
.faq-item dd,.contact-aside p,.terms-list p{max-width:685px;}
main p{max-width:685px;}
.section{margin-top:44px;}
/* One rhythm under every section's edge on every page: the heading sits the
   same 20px below the section's top whether the page is the home, a tool
   page or a guide, so the gap above each section's content never drifts. */
.section > .section-flow{margin-top:20px;}
/* Nothing sits beside a plain reading section, so its column is centred in
   the container — no half of any screen is left empty on one side. */
.section-flow{max-width:685px;margin:0 auto;}
.tool-band .lede,.tool-band .tool-note{margin-left:auto;margin-right:auto;}
#calculator.tool-block{max-width:760px;margin:0 auto;}
main h2{font-size:26px;font-weight:600;line-height:1.25;margin:0 auto 14px;letter-spacing:-0.01em;max-width:685px;}
.section-flow dd{max-width:685px;}
/* A section that pairs its prose with a visual aside never leaves an empty
   half: the aside carries the key numbers, a worked example or a diagram. */
.split{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:48px;align-items:start;}
.section-aside{background:#f1ead9;border-radius:var(--rk);padding:18px 20px;}
.section-aside h3{margin:0 0 10px;font-size:17px;font-weight:700;}
.section-aside .points{display:grid;gap:10px;margin:0;}
.section-aside .point dd{margin:0;font-size:15px;color:rgba(33,54,43,.85);}
@media (max-width:900px){.split{grid-template-columns:1fr;gap:24px;}}
.section-flow ul,.section-flow ol{margin:0 0 12px;padding-left:22px;display:grid;gap:8px;}
.section-flow dl{margin:0 0 12px;display:grid;gap:10px;}
.section-flow dt{font-weight:700;}
.section-flow dd{margin:0;}
/* Steps read as cards: one numbered block per step, scannable at a glance. */
ol.steps{list-style:none;counter-reset:step;margin:0 0 12px;padding:0;display:grid;gap:10px;}
.steps li{counter-increment:step;position:relative;background:var(--surface);border:1px solid rgba(33,54,43,.25);border-radius:var(--rk);padding:12px 14px 12px 50px;}
.steps li::before{content:counter(step);position:absolute;left:12px;top:12px;width:28px;height:28px;border-radius:50%;background:var(--accent);color:#fff;font-weight:700;font-size:14px;display:flex;align-items:center;justify-content:center;}
/* Each step scans: its bold phrase heads the card on its own line, the body
   follows under it — no 36-word sentence opening inline. */
.steps li strong{display:block;margin:0 0 2px;}
.table-note{font-size:13px;color:rgba(33,54,43,.8);margin:8px 0 0;}
.section-flow p{margin:0 0 12px;}
.faq-list{display:grid;gap:10px;margin:0 auto;max-width:685px;}
.faq-item summary{font-weight:700;font-size:17px;cursor:pointer;padding:8px 0;list-style:none;max-width:685px;}
.faq-item summary::-webkit-details-marker{display:none;}
.faq-item summary::before{content:"+";display:inline-block;width:1.1em;color:var(--accent,#2f6b4f);font-weight:700;}
.faq-item details[open] summary::before{content:"–";}
.faq-item summary:hover{color:#1e4a36;}
.faq-item details p{margin:2px 0 8px;font-size:15px;}
.faq-item details{border-bottom:1px solid rgba(33,54,43,.18);}
.faq-item details[open]{padding-bottom:4px;}
.section-fold summary{list-style:none;cursor:pointer;position:relative;}
.section-fold summary::-webkit-details-marker{display:none;}
.section-fold summary h2{display:inline;}
/* The +/– marker hangs in the container's own padding so the fold's heading
   starts on the same left edge every other block on the page uses. */
.section-fold summary::before{content:"+";position:absolute;left:-1.55em;top:.08em;color:var(--accent,#2f6b4f);font-weight:700;}
.section-fold[open] summary::before{content:"–";}
.section-fold[open]{padding-bottom:2px;}
.section-flow dd p,.section-flow li p{margin:0;}
.section-flow p,.section-flow li{max-width:560px;}
.faq-item details p,.contact-aside p,.terms-list p{max-width:685px;}
.table-box{overflow-x:auto;}
table.plain{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums;}
table.plain th:first-child,table.plain td:first-child{white-space:nowrap;}
table.plain th,table.plain td{border:1px solid rgba(33,54,43,.35);padding:8px 12px;text-align:left;}
table.plain th{background:#f1ead9;}
figure.plain{margin:0;}
figure.plain img{width:100%;border-radius:12px;display:block;}
figure.plain figcaption{font-size:13px;color:rgba(33,54,43,.8);padding-top:8px;}
/* ---------- prose pages ---------- */
.page-lead{padding:40px 32px 0;}
.page-lead h1{font-size:var(--text-display,clamp(2.0736rem,1.8236rem + 1.0255vw,2.7466rem));line-height:1.08;margin:0 auto 10px;letter-spacing:-0.01em;max-width:685px;}
.page-lead .lede{font-size:18px;margin:0 auto;max-width:685px;}
.cta-row{display:flex;gap:14px;flex-wrap:wrap;align-items:center;justify-content:center;margin:20px 0 0;}
.cta-row .btn-primary{width:auto;margin-top:0;min-height:44px;display:inline-flex;align-items:center;color:#fff;}
.cta-row .cta-secondary{color:var(--text);font-weight:700;text-decoration:underline;text-underline-offset:3px;min-height:44px;display:inline-flex;align-items:center;}
.cta-row .cta-secondary:hover{color:#0f2a1d;}
.terms-list{list-style:none;counter-reset:clause;margin:36px 0 0;padding:0;max-width:685px;}
.terms-list li{counter-increment:clause;margin:0;}
.terms-list li h2::before{content:counter(clause) ".\\00a0";color:var(--accent);}
.terms-list p{margin:0 0 12px;}
.terms-list ul{margin:0 0 12px;padding-left:22px;display:grid;gap:8px;}
.terms-list li ul dd,.terms-list strong{font-weight:700;}
.closing{margin:48px 0 56px;font-size:15px;}
.contact-grid{display:grid;grid-template-columns:minmax(0,7fr) minmax(0,5fr);gap:48px;padding:36px 32px 8px;align-items:start;}
.contact-aside .section{margin-top:0;}
@media (max-width:900px){
 .contact-grid{grid-template-columns:1fr;gap:24px;}
}
/* contact form */
.contact-form{display:grid;gap:14px;max-width:560px;}
.contact-form textarea{font:inherit;color:var(--text);background:var(--surface);border:1.5px solid rgba(33,54,43,.55);border-radius:var(--rk);padding:10px 12px;width:100%;min-height:140px;}
.contact-form textarea:hover{border-color:rgba(33,54,43,.6);}
.contact-form textarea:focus-visible{outline:2.5px solid var(--accent);outline-offset:2px;}
.hero-note{font-size:13px;color:rgba(33,54,43,.8);margin:12px 0 0;max-width:685px;}
/* the sibling calculators band on home */
.tool-band{padding:16px 32px 8px;}/* Page-length: the three sibling calculators fold behind one disclosure. */
.tool-fold-head{display:flex;align-items:center;gap:12px;min-height:48px;}
.tool-fold-head h2{margin:0;font-size:22px;font-weight:600;color:var(--accent);flex:1;max-width:none;}
.tool-fold-toggle{cursor:pointer;min-height:44px;padding:8px 18px;border:1.5px solid var(--accent);border-radius:8px;background:transparent;color:var(--accent);font-size:15px;font-weight:600;}
.tool-fold-open .tool-fold-toggle{margin-bottom:20px;}
.tool-block{margin:0 0 40px;}
.tool-block > h3{margin:0 0 10px;font-size:22px;font-weight:600;color:var(--text);}
.tool-note{max-width:685px;margin:0;padding:0 0 32px;font-size:14px;color:#5B6B60;}
@media (min-width:901px){
 /* The tool band's card keeps its white surface on the page edge the wrap's
    other blocks start on: its inner text is not double-indented there. */
 .tool-band .tool-card{padding-left:0;}
 /* The tool loop (inputs, start, result, its controls, download) fits one
    1440x900 screen: the result sets in two columns on desktop. */
 .readout{display:grid;grid-template-columns:1fr 1fr;column-gap:24px;grid-template-rows:repeat(5,auto);grid-auto-flow:column;align-items:start;}
}
@media (prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important;scroll-behavior:auto!important;}}
@media (max-width:900px){
 .hero .wrap{grid-template-columns:1fr;gap:24px;}
 .hero-photo{display:none;}
 .hero-copy h1{font-size:34px;}
 .grid{grid-template-columns:1fr;}
 .wrap{padding:0 18px;}
}
@media (max-width:720px){
 .menu-toggle{display:inline-flex;align-items:center;gap:8px;background:none;border:1.5px solid rgba(33,54,43,.35);border-radius:var(--rk);min-height:44px;padding:8px 14px;font:inherit;font-weight:700;color:var(--text);cursor:pointer;}
 .links[hidden]{display:none;}
 form .btn-primary{position:sticky;bottom:12px;box-shadow:0 4px 18px rgba(33,54,43,.25);}
 .hero-copy{display:flex;flex-direction:column;}
 html{scroll-behavior:smooth;}
}
`;
