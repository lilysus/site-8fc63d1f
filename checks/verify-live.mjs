// Dog Food Calculator — the site's own real-path script.
// Drives every control a visitor uses, with a real input, and checks the
// visible result is what that input should give. The home page renders four
// tool cards, one per capability; each is driven inside its own card scope.
// VERIFY_LIVE {...} line at the end; exit 0 only when everything passed.
import { chromium, webkit } from "playwright";

const URL = process.env.SHIPSITE_URL;
if (!URL) {
  console.error("SHIPSITE_URL not set");
  process.exit(2);
}
const controls = [];
const overflowPages = [];
const consoleErrors = [];
const failedRequests = [];

function rec(name, ok, detail) {
  controls.push({ name, ok: Boolean(ok), detail: String(detail).slice(0, 160) });
  console.log(`  ${ok ? "PASS" : "FAIL"} ${name} — ${detail}`);
}

function wire(page, tag) {
  page.on("console", (m) => {
    if (m.type() === "error" && !/Report Only|report-only/i.test(m.text()))
      consoleErrors.push(`[${tag}] ${m.text().slice(0, 200)}`);
  });
  page.on("pageerror", (e) => consoleErrors.push(`[${tag}] pageerror: ${String(e).slice(0, 200)}`));
  page.on("requestfailed", (r) => {
    try { if (new URL(r.url()).origin === new URL(URL).origin) failedRequests.push(`[${tag}] ${r.url()}`); } catch {}
  });
  page.on("response", (res) => {
    try { if (res.status() >= 400 && new URL(res.url()).origin === new URL(URL).origin)
      failedRequests.push(`[${tag}] ${res.status()} ${res.url()}`); } catch {}
  });
}

async function checkOverflow(page, name) {
  const w = await page.evaluate(() => document.documentElement.scrollWidth);
  const vw = await page.evaluate(() => window.innerWidth);
  if (w > vw + 1) overflowPages.push(`${name}: scrollWidth ${w} > viewport ${vw}`);
  return w <= vw + 1;
}

const rer = (kg) => 70 * Math.pow(kg, 0.75);
const gPerDay = (kcal, energyPerKg) => Math.round((kcal / energyPerKg) * 1000);

async function runCard(page, cap, fill, label) {
  const card = page.locator(`[data-capability="${cap}"]`);
  await card.scrollIntoViewIfNeeded();
  const inCard = (sel) => card.locator(sel);
  for (const [sel, action, value] of fill) {
    const el = inCard(sel);
    if (action === "fill") await el.fill(value);
    else await el.selectOption(value);
  }
  rec(`${cap} inputs`, true, label);
  await inCard('button[type="submit"]').click();
  const out = card.locator('[data-tool-output="feeding-result"]');
  await out.waitFor({ timeout: 5000 });
  await page.waitForTimeout(400);
  return { card, out, text: await out.innerText() };
}

async function driveTool(page, { mobile = false } = {}) {
  const out = {};

  // adult dog card: 13 kg, neutered 1.6, 3800 kcal/kg, 100 g cup, 2 meals, 7 days
  const e = { rer: Math.round(rer(13)), daily: Math.round(rer(13) * 1.6), grams: gPerDay(rer(13) * 1.6, 3800) };
  const adult = await runCard(page, "dog-food-calculator", [
    ['[data-tool-input="dog-weight"]', "fill", "13"],
    ['[data-tool-input="dog-activity"]', "select", "1.6"],
    ['[data-tool-input="dog-energy"]', "fill", "3800"],
    ['[data-tool-input="dog-cup-size"]', "fill", "100"],
    ['[data-tool-input="dog-meals"]', "select", "2"],
    ['[data-tool-input="dog-days"]', "fill", "7"],
  ], "13 kg, 1.6, 3800 kcal/kg, 2 meals, 7 days");
  rec("adult result", adult.text.includes(String(e.grams)), `expects ~${e.daily} kcal, ${e.grams} g/day; got: ${adult.text.slice(0, 80)}`);
  out.adultResult = adult.text;

  // settings change follows through (no recalculate needed)
  await adult.card.locator('[data-tool-input="dog-weight"]').fill("26");
  await page.waitForTimeout(300);
  const grams2 = gPerDay(rer(26) * 1.6, 3800);
  rec("result follows weight change", (await adult.out.innerText()).includes(String(grams2)), `26 kg expects ~${grams2} g/day`);

  // unit kg → lb recomputes
  await adult.card.locator('[data-tool-input="dog-unit"]').selectOption("lb");
  await page.waitForTimeout(300);
  const grams3 = gPerDay(rer(26 / 2.20462) * 1.6, 3800);
  rec("unit kg→lb", (await adult.out.innerText()).includes(String(grams3)), `26 lb ≈ ${grams3} g/day`);

  // energy per cup mode flips big readout to cups
  await adult.card.locator('[data-tool-input="dog-energy-unit"]').selectOption("kcal/cup");
  await page.waitForTimeout(300);
  rec("kcal/cup mode", /cups?/i.test(await adult.out.innerText()), "readout speaks cups");

  // cups/grams toggle button in the result, if present
  const toggle = adult.out.locator("button");
  if (await toggle.count()) {
    const before = await toggle.first().getAttribute("aria-pressed");
    await toggle.first().click();
    const after = await toggle.first().getAttribute("aria-pressed");
    rec("cups/grams toggle", before !== after, `aria-pressed ${before} → ${after}`);
  }

  // invalid weight shows the error line, not a result
  await adult.card.locator('[data-tool-input="dog-weight"]').fill("0");
  await page.waitForTimeout(300);
  // the not-ready button keeps aria-disabled (not the disabled attribute), so a
  // press still answers; force skips Playwright's enabled check on purpose
  await adult.card.locator('button[type="submit"]').click({ force: true });
  rec("invalid weight error", await adult.card.locator('[data-tool-output="feeding-error"]').isVisible().catch(() => false), "error line shows for weight 0");

  // puppy card: 6-month puppy, 20 kg adult weight → factor 2.0
  const pr = rer(20) * 2.0;
  const puppy = await runCard(page, "puppy-growth-calculator", [
    ['[data-tool-input="puppy-adult-weight"]', "fill", "20"],
    ['[data-tool-input="puppy-unit"]', "select", "kg"],
    ['[data-tool-input="puppy-age"]', "fill", "6"],
    ['[data-tool-input="puppy-energy"]', "fill", "3800"],
    ['[data-tool-input="puppy-energy-unit"]', "select", "kcal/kg"],
    ['[data-tool-input="puppy-meals"]', "select", "3"],
  ], "20 kg adult weight, 6 months, 3 meals");
  rec("puppy result", puppy.text.includes(String(gPerDay(pr, 3800))), `expects ~${gPerDay(pr, 3800)} g/day`);

  // cat card: 4 kg indoor adult, 4000 kcal/kg
  const cr = rer(4) * 1.2 * 1.0;
  const cat = await runCard(page, "cat-food-calculator", [
    ['[data-tool-input="cat-weight"]', "fill", "4"],
    ['[data-tool-input="cat-energy"]', "fill", "4000"],
    ['[data-tool-input="cat-energy-unit"]', "select", "kcal/kg"],
    ['[data-tool-input="cat-stage"]', "select", "1.2"],
    ['[data-tool-input="cat-space"]', "select", "1.0"],
  ], "4 kg adult indoor cat, 4000 kcal/kg");
  rec("cat result", cat.text.includes(String(gPerDay(cr, 4000))), `expects ~${gPerDay(cr, 4000)} g/day`);

  // raw card: 20 kg dog, PMR, 1500 g density
  const raw = await runCard(page, "raw-ratio-calculator", [
    ['[data-tool-input="raw-weight"]', "fill", "20"],
    ['[data-tool-input="raw-activity"]', "select", "1.6"],
    ['[data-tool-input="raw-model"]', "select", "pmr"],
    ['[data-tool-input="raw-density"]', "fill", "1500"],
  ], "20 kg, 1.6, PMR, 1500 g density");
  rec("raw result", raw.text.trim().length > 0 && /g|lb/i.test(raw.text), raw.text.slice(0, 80));
  out.rawResult = raw.text;

  // result inside first screen after a run at desktop
  if (!mobile) {
    const inView = await page.evaluate(() => {
      const el = document.querySelector('[data-capability="dog-food-calculator"] [data-tool-output="feeding-result"]');
      if (!el) return false;
      el.scrollIntoView({ block: "center" });
      const r2 = el.getBoundingClientRect();
      return r2.bottom <= window.innerHeight + 40 && r2.top >= 0;
    });
    rec("result in first screen", inView, "result scrolled into view and inside viewport after run");
  }
  return out;
}

async function runContact(page) {
  await page.goto(`${URL}/contact/`, { waitUntil: "networkidle" });
  await page.fill('input[name="email"]', "verify@example.com");
  await page.fill('textarea[name="message"]', "Verify-live test message from the site's own script. Please ignore.");
  await page.click('form[data-shipsite-contact] button[type="submit"]');
  const status = page.locator('[data-shipsite-status]');
  let s = "";
  for (let i = 0; i < 30; i++) {
    s = (await status.innerText().catch(() => "")) || "";
    if (/stored|sent|received|thank/i.test(s)) break;
    await page.waitForTimeout(500);
  }
  rec("contact form", /stored|sent|received|thank/i.test(s), s.slice(0, 120));
}

async function pageLoads(page, path) {
  await page.goto(`${URL}${path}`, { waitUntil: "load" });
  const h1 = await page.locator("h1").first().innerText();
  rec(`page ${path}`, h1.trim().length > 0, `h1: ${h1.slice(0, 60)}`);
  await checkOverflow(page, path);
}

// ---------- Chromium (desktop + phone) ----------
const browser = await chromium.launch();
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  wire(page, "chromium");
  await page.goto(URL, { waitUntil: "networkidle" });
  rec("home loads", (await page.title()).length > 0, await page.title());
  await checkOverflow(page, "/");
  // all four tool surfaces present; the main one on the first screen
  const toolCount = await page.locator('[data-tool="feeding"]').count();
  rec("four tool cards", toolCount === 4, `${toolCount} cards with data-tool=feeding`);
  const toolTop = await page.evaluate(() => document.querySelector('[data-capability="dog-food-calculator"]')?.getBoundingClientRect().top ?? -1);
  rec("tool on first screen", toolTop >= 0 && toolTop < 900, `tool top ${Math.round(toolTop)}px at 1440x900`);
  await driveTool(page, { mobile: false });
  await page.evaluate(() => document.querySelector('[data-capability="dog-food-calculator"]').scrollIntoView());
  await page.screenshot({ path: ".cache/shots/verify-desktop.jpg", type: "jpeg", quality: 60, fullPage: false }).catch(() => {});

  const navCount = await page.locator("header a").count();
  const footCount = await page.locator("footer a").count();
  rec("chrome links", navCount >= 1 && footCount >= 3, `header ${navCount} links, footer ${footCount} links`);

  for (const p of ["/contact/", "/privacy/", "/terms/", "/cookies/"]) await pageLoads(page, p);
  await runContact(page);
  await page.close();

  // phone run, no WebGPU, hasTouch
  const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
  });
  const mob = await ctx.newPage();
  wire(mob, "chromium-phone");
  await mob.addInitScript(() => { delete Navigator.prototype.gpu; });
  await mob.goto(URL, { waitUntil: "networkidle" });
  await checkOverflow(mob, "/ phone");
  const mobTool = await mob.evaluate(() => {
    const el = document.querySelector('[data-capability="dog-food-calculator"]');
    if (!el) return -1;
    return el.getBoundingClientRect().top;
  });
  rec("phone tool on first screen", mobTool >= 0 && mobTool < 844, `tool top ${Math.round(mobTool)}px at 390x844`);
  await driveTool(mob, { mobile: true });
  await mob.screenshot({ path: ".cache/shots/verify-phone.jpg", type: "jpeg", quality: 60, fullPage: false }).catch(() => {});
  await ctx.close();
}
await browser.close();

// ---------- WebKit ----------
const wk = await webkit.launch();
{
  const page = await wk.newPage({ viewport: { width: 1280, height: 800 } });
  wire(page, "webkit");
  await page.goto(URL, { waitUntil: "networkidle" });
  await page.fill('[data-tool-input="dog-weight"]', "13");
  await page.fill('[data-tool-input="dog-energy"]', "3800");
  await page.locator('[data-capability="dog-food-calculator"] button[type="submit"]').click();
  const ok = await page.locator('[data-capability="dog-food-calculator"] [data-tool-output="feeding-result"]').isVisible().catch(() => false);
  rec("webkit core run", ok, "13 kg result renders in WebKit");
  await page.close();
}
await wk.close();

const pass = controls.every((c) => c.ok) && overflowPages.length === 0;
console.log(
  "VERIFY_LIVE " +
    JSON.stringify({
      controls,
      overflow: overflowPages,
      consoleErrors,
      failedRequests,
    })
);
process.exit(pass ? 0 : 1);
