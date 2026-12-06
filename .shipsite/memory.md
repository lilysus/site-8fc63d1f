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
- 2026-12-06 · Dog Food Calculator 设计方向「称量台」：暖赭色带 #E4A73F + 白色份量卡 + 深瓶绿 #2F6B4F 主按钮，签名元素是按每餐切分的份量条；任务路径零广告零推销。 — why: P2/P6 要求首屏工具主导；竞品 T6/T11 的促销栈是反向差异化赢面，PRD 定为变现不进任务路径。 (from run_b228aa06-233-design)

## Open issues
_(none yet)_

## Lessons
- 2026-12-06 · QA alignment probe flagged div.row "starts at x=239" on /: it measured the first text inside the tool card, not the block. div.row itself sits at the shared x=210 edge; do not "fix" the card padding over this note. — why: Measured with Playwright at 1440: container 190, main.container 190, div.row and all sections 210; 239 = 210 + tool-card 18px padding + control inset. (from run_23de409d-f09)
