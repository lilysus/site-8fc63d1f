# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
_(none yet)_

## Product decisions
- 2026-12-11 · /cat-food-calculator/ is now the cat tool's own page, composed tool-first (h1+CTAs → FeedingTool cat tool → lede → tool-note → prose verbatim below); supersedes the 2026-12-09 "content-only, no calculator" entry — why: Post-launch findings route-8 first-screen-text (332>240 chars above tool) and article-embeds-instrument (guide embedding the whole tool) fixed in run_202c43da-9f8: the route's role is tool_variant in site-config, so the tool lives here once; approved copy stil (from run_202c43da-9f8)
- 2026-12-11 · Home calculator has a weight-loss preset (adult mode chip): visitor enters CURRENT weight, preset derives target = current × 0.8 (vet-supervision framing), sets factor 0.8 and computes kcal/grams/cups + meal split in one — why: Owner growth request strat-2026-12-12-71930c9a/23056149 (2026-12-12 run): keyword expansion "how much to feed an overweight dog" needed a working tool path, not copy alone; quick_check full + run_build_check passed with it. (from run_f859c870-244)
- 2026-12-09 · /cat-food-calculator/ is a content-only page (no calculator built): its frozen copy mentions "the calculator at the top of this page" but the run's instruction was explicit — render content/cat-food-calculator.json verba — why: Run's task defined the page as content ("no new tool … this is content"); copy is approved and renders as-is, same rule as every other page. A future run seeing the mismatch should leave it unless the owner asks for the tool. (from run_1bd5f690-5ce)
- 2026-12-07 · 设计契约已通过（check_design passes），首屏 render 已画（1/1 已用）：方向「称量台」——暖赭 #E4A73F 首屏色场 + 白份量卡 + 深瓶绿 #2F6B4F 主按钮/读数带，签名元素是每餐份量条；四条 tool_specs（dog/puppy/cat/raw）验收数值已冻结；手机端 Calculate 按钮 sticky 吸底是 render 实测修正。 — why: build 与 QA 按契约和首屏 render 执行，不要重开设计、改动冻结的验收数值或撤掉手机 sticky 按钮。深瓶绿主按钮为站长 2026-12-06 决策，调色建议（色相差 112°）已由站长决策覆盖。 (from run_1654c843-a84-design)
- 2026-12-06 · Dog Food Calculator 设计方向「称量台」：暖赭色带 #E4A73F + 白色份量卡 + 深瓶绿 #2F6B4F 主按钮，签名元素是按每餐切分的份量条；任务路径零广告零推销。 — why: P2/P6 要求首屏工具主导；竞品 T6/T11 的促销栈是反向差异化赢面，PRD 定为变现不进任务路径。 (from run_b228aa06-233-design)

## Open issues
_(none yet)_

## Lessons
- 2026-12-13 · Anchor/section checks on this site must run against the rendered DOM, not the page's flight payload: the payload embeds every route's composition (e.g. home's "limitations" cards appear in /cat-food-calculator/'s payload — why: The post-launch "cat page limitations/run-your-cat sections missing" item was unfounded: both sections and every link to them were removed in the 2026-12-13 tool-first recomposition (fb2aacf); the reviewed ver_26492467-dc8, the live preview and the working cop (from run_d2b4e430-f30)
- 2026-12-13 · Calculator-page copy must state the constants lib/feeding.ts actually uses (cat: RER = 70 × weight_kg^0.67; puppy: RER = 70 × expected-adult^0.75, month tiers ×3.0 <4 mo, ×2.0 4-12 mo, adult neutered ×1.6) — page copy on — why: Copy that contradicts the tool's printed result loses the visitor's trust and trips QA's section-repeat/consistency checks; next run editing these pages should derive table numbers from feeding.ts, not from memory. (from run_ae29e826-917)
- 2026-12-11 · Table label columns ("Ideal weight", "Daily kcal") must stay on one line on phones: shared rule in components/native/recipe-styles.ts sets `table.plain th:first-child, td:first-child{white-space:nowrap}` inside a scrolla — why: Post-launch finding (390px, label wrapped to 2 lines at 90px) fixed in run_9da263d4-e12; a per-page override would drift from this shared rule. (from run_9da263d4-e12)
- 2026-12-10 · route-1 first screen has a 240-char text budget: the hero photo's caption/credit render as .hero-note.photo-caption BELOW the tool (HomePage.tsx passes caption:undefined to Figure), and Field hints are aria-describedby p — why: Post-launch finding route-1:first-screen-text measured 259 chars above the tool's bottom (limit 240); fixed in run_10034e72 to 169/201 at 1440px and ~0 at 390px by relocating caption and hint semantics. (from run_10034e72-0bd)
- 2026-12-10 · Post-launch platform findings on this site have no record_fix ids (record_fix only accepts A1–A30 advice ids); do their verification with recheck_item/browser evidence and rely on the passing build check, don't burn call — why: Run_02c645d5 burned 6 failed record_fix calls for findings 1–6, all rejected; the findings were verified by direct browser/D1 checks instead. (from run_02c645d5-8e0)
- 2026-12-09 · Contact form messages are stored in D1 table shipsite_contact_messages (id "msg_"+16hex, path, payload JSON {name,email,message}, created_at), not the older contact_messages; migration 0002 applies it. — why: Platform finding B2 required that exact schema so the owner's inbox sees each message; inserting into contact_messages again would silently miss it. Also: turn-1's "no row" was a stale Worker deploy, not code — redeploy worker.mjs to the dev Worker before conc (from run_2bdca3a2-9c5)
- 2026-12-08 · add_page_link_missing (cross-page internal link) is only satisfied by the target route's own page copy — a sentence or related-pages link in content/*.json or that page's file — not by nav/footer config links or a sectio (from run_f613dcda-e54)
- 2026-12-07 · Never grey out or aria-disable a tool's submit button on input the tool can read (e.g. dog weight 0/empty): the dog-invalid acceptance sample presses the button and expects the error line "Enter an ideal weight above zer — why: Run's quality ruler blocked on tool-sample-failing:dog-food-calculator/dog-invalid because FeedingTool refused the press on weight 0; fixed in run's turn 2 (P17), check cleared after removal of aria-disabled/not-ready. (from run_6e844cf3-b15)
- 2026-12-06 · QA alignment probe flagged div.row "starts at x=239" on /: it measured the first text inside the tool card, not the block. div.row itself sits at the shared x=210 edge; do not "fix" the card padding over this note. — why: Measured with Playwright at 1440: container 190, main.container 190, div.row and all sections 210; 239 = 210 + tool-card 18px padding + control inset. (from run_23de409d-f09)
