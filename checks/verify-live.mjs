// Dog Food Calculator — the site's own real-path script (current DOM contract).
// One FeedingTool per tool page: feed-dog on / (adult/puppy/cat modes),
// feed-puppy on /puppy-food-calculator/, feed-cat on /cat-food-calculator/.
// Drives every control a visitor uses, checks the visible result against the
// lib formulas (rerDog = 70·kg^0.75, catRer = 70·kg^0.67, CUP_GRAMS = 96),
// the CSV download, the contact form, all nine pages, first-screen geometry
// at 1440x900 and 390x844 (touch, no WebGPU), and WebKit.
// LOCAL_SMOKE=1 skips the contact form and tolerates local static-serve /api
// 5xx; the deployed run (verify_live) never sets it. Exit 0 only when all pass.
import { chromium, webkit } from "playwright";
import { readFile } from "fs/promises";

const URL = process.env.SHIPSITE_URL;
if (!URL) {
  console.error("SHIPSITE_URL not set");
  process.exit(2);
}
const SMOKE = process.env.LOCAL_SMOKE === "1";

const controls = [];
const downloads = [];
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
    try {
      const u = new URL(res.url());
      if (u.origin === new URL(URL).origin && res.status() >= 400) {
        if (SMOKE && u.pathname.startsWith("/api/")) return; // static serve has no Worker
        failedRequests.push(`[${tag}] ${res.status()} ${res.url()}`);
      }
    } catch {}
  });
}

async function checkOverflow(page, name) {
  const w = await page.evaluate(() => document.documentElement.scrollWidth);
  const vw = await page.evaluate(() => window.innerWidth);
  if (w > vw + 1) overflowPages.push(`${name}: scrollWidth ${w} > viewport ${vw}`);
  return w <= vw + 1;
}

const R = Math.round;
const rer = (kg) => 70 * Math.pow(kg, 0.75);
const catRer = (kg) => 70 * Math.pow(kg, 0.67);

const capSel = (cap) => `[data-capability="${cap}"]`;
const field = (page, cap, id) => page.locator(`${capSel(cap)} [data-tool-input="${id}"]`);
const resultBox = (page, cap) => page.locator(`${capSel(cap)} [data-tool-output]`);
const submitBtn = (page, cap) => page.locator(`${capSel(cap)} button[type="submit"]`);
const capOf = (page) =>
  page.evaluate(() => document.querySelector("section.ss-tool")?.getAttribute("data-capability") || "");

async function expectResult(page, cap, kcal, grams, label) {
  await submitBtn(page, cap).click();
  await resultBox(page, cap).locator(".ss-result").waitFor({ timeout: 5000 });
  await page.waitForTimeout(250);
  const raw = await resultBox(page, cap).innerText();
  const text = raw.replace(/,/g, ""); // the readout formats thousands as 1,324
  const ok = text.includes(String(kcal)) && text.includes(String(grams));
  rec(label, ok, `expects ${kcal} kcal / ${grams} g; got: ${raw.replace(/\s+/g, " ").slice(0, 80)}`);
  return text;
}

const PAGES = ["/", "/puppy-food-calculator/", "/cat-food-calculator/", "/how-much-to-feed-my-dog/", "/about/", "/contact/", "/privacy/", "/terms/", "/cookies/"];

// ---------- Chromium: desktop 1440x900 ----------
const browser = await chromium.launch();
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  wire(page, "chromium");
  await page.goto(URL, { waitUntil: "networkidle" });
  rec("home loads", (await page.title()).length > 0, await page.title());
  await checkOverflow(page, "/");
  const toolTop = await page.evaluate(() => {
    const el = document.querySelector('[data-capability="feed-dog"]');
    return el ? el.getBoundingClientRect().top : -1;
  });
  rec("tool on first screen", toolTop >= 0 && toolTop < 900, `tool top ${R(toolTop)}px at 1440x900`);

  const cap = "feed-dog";
  // ADULT: 13 kg, activity 1.6, 3800 kcal/kg
  await field(page, cap, "ideal-weight").fill("13");
  await field(page, cap, "unit").selectOption("kg");
  await field(page, cap, "activity").selectOption("1.6");
  await field(page, cap, "label-energy").fill("3800");
  await field(page, cap, "energy-unit").selectOption("kcal_kg");
  const k1 = rer(13) * 1.6;
  await expectResult(page, cap, R(k1), R((k1 / 3800) * 1000), "adult 13 kg result");

  // first screen after a run: tool, primary, result and csv all inside 900
  const geo = await page.evaluate((c) => {
    const root = document.querySelector(`[data-capability="${c}"]`);
    const csv = root.querySelector("button.ss-csv");
    return {
      tool: root.getBoundingClientRect().bottom,
      primary: root.querySelector('button[type="submit"]').getBoundingClientRect().bottom,
      result: root.querySelector("[data-tool-output]").getBoundingClientRect().bottom,
      csv: csv ? csv.getBoundingClientRect().bottom : -1,
    };
  }, cap);
  rec(
    "one-screen loop after run",
    geo.primary <= 905 && geo.result <= 905 && geo.csv <= 905 && geo.tool <= 905,
    `bottoms: tool ${R(geo.tool)}, primary ${R(geo.primary)}, result ${R(geo.result)}, csv ${R(geo.csv)} (viewport 900)`
  );

  // a setting changes the answer: activity 1.6 → 1.2
  await field(page, cap, "activity").selectOption("1.2");
  const k2 = rer(13) * 1.2;
  await expectResult(page, cap, R(k2), R((k2 / 3800) * 1000), "activity change follows");

  // kg → lb recompute (26 lb)
  await field(page, cap, "unit").selectOption("lb");
  await field(page, cap, "ideal-weight").fill("26");
  const k3 = rer(26 / 2.2046226218) * 1.2;
  await expectResult(page, cap, R(k3), R((k3 / 3800) * 1000), "unit kg→lb");

  // kcal per cup mode (350 kcal/cup): grams come from CUP_GRAMS = 96
  await field(page, cap, "energy-unit").selectOption("kcal_cup");
  await field(page, cap, "label-energy").fill("350");
  const k4 = rer(26 / 2.2046226218) * 1.2;
  await expectResult(page, cap, R(k4), R((k4 / 350) * 96), "kcal/cup mode");

  // not-ready: empty weight keeps the button pressable but marks it not ready
  await field(page, cap, "ideal-weight").fill("");
  await page.waitForTimeout(200);
  const notReady = await submitBtn(page, cap).getAttribute("aria-disabled");
  const nrLabel = ((await submitBtn(page, cap).innerText()) || "").trim();
  rec("not-ready state", notReady === "true" && nrLabel.length > 0, `aria-disabled=${notReady}, label "${nrLabel.slice(0, 44)}"`);

  // weight 0 is refused as not-ready, the label naming what is missing (P17:
  // the tool reads the input and tells the visitor; never the disabled attribute)
  await field(page, cap, "ideal-weight").fill("0");
  await page.waitForTimeout(250);
  const zeroGate = await submitBtn(page, cap).getAttribute("aria-disabled");
  const zeroLabel = ((await submitBtn(page, cap).innerText()) || "").trim();
  rec("weight 0 gated not-ready with a naming label", zeroGate === "true" && zeroLabel.length > 0, `aria-disabled=${zeroGate}, label "${zeroLabel.slice(0, 44)}"`);
  await field(page, cap, "ideal-weight").fill("13");
  await page.waitForTimeout(200);
  rec("ready again after restore", (await submitBtn(page, cap).getAttribute("aria-disabled")) !== "true", "weight 13 restored");

  // restore adult inputs
  await field(page, cap, "ideal-weight").fill("13");
  await field(page, cap, "unit").selectOption("kg");
  await field(page, cap, "activity").selectOption("1.6");
  await field(page, cap, "label-energy").fill("3800");
  await field(page, cap, "energy-unit").selectOption("kcal_kg");

  // More options: 3 meals, 30 days of food
  await page.locator(`${capSel(cap)} .ss-tool-more summary`).click();
  await field(page, cap, "meals-per-day").fill("3");
  await field(page, cap, "food-for-days").fill("30");
  const k5 = rer(13) * 1.6;
  const text5 = await expectResult(page, cap, R(k5), R((k5 / 3800) * 1000), "meals/days change follows");
  const supplyKg = Number((((k5 / 3800) * 1000 * 30) / 1000).toFixed(1));
  rec("supply line for 30 days", text5.includes(String(supplyKg)), `expects ~${supplyKg} kg total`);

  // CSV download: real file, non-empty, csv name
  const [dl] = await Promise.all([
    page.waitForEvent("download"),
    page.locator(`${capSel(cap)} button.ss-csv`).click(),
  ]);
  const dlPath = await dl.path();
  const buf = await readFile(dlPath);
  const head = buf.subarray(0, 90).toString();
  const okDl = dl.suggestedFilename().endsWith(".csv") && buf.length > 30 && /[0-9]/.test(head);
  downloads.push({ name: "feeding plan csv", ok: okDl, type: head.replace(/\s+/g, " ").slice(0, 40), bytes: buf.length });
  rec("csv download", okDl, `${dl.suggestedFilename()} ${buf.length} bytes, starts "${head.slice(0, 30).replace(/\s+/g, " ")}"`);

  // PUPPY mode on the home tool: 20 kg adult weight at 6 months (factor 2.0)
  await page.locator(`${capSel(cap)} [data-tool-input="life-stage"] input[value="puppy"]`).check();
  await page.waitForTimeout(250);
  await field(page, cap, "age-months").fill("6");
  await field(page, cap, "expected-adult-weight").fill("20");
  await field(page, cap, "unit").selectOption("kg");
  await field(page, cap, "label-energy").fill("3800");
  await field(page, cap, "energy-unit").selectOption("kcal_kg");
  const kp = rer(20) * 2.0;
  await expectResult(page, cap, R(kp), R((kp / 3800) * 1000), "puppy mode 20 kg @ 6 mo");

  // CAT mode on the home tool: 4 kg adult indoor (stage 1.0 × activity 1.2)
  await page.locator(`${capSel(cap)} [data-tool-input="life-stage"] input[value="cat"]`).check();
  await page.waitForTimeout(250);
  await field(page, cap, "ideal-weight").fill("4");
  // no stage select on the home tool: cat mode keeps the default stage (adult, 1.0)
  await field(page, cap, "activity").selectOption("1.2");
  await field(page, cap, "label-energy").fill("4000");
  await field(page, cap, "energy-unit").selectOption("kcal_kg");
  const kc = catRer(4) * 1.0 * 1.2;
  await expectResult(page, cap, R(kc), R((kc / 4000) * 1000), "cat mode 4 kg indoor");

  const navCount = await page.locator("header a").count();
  const footCount = await page.locator("footer a").count();
  rec("chrome links", navCount >= 1 && footCount >= 3, `header ${navCount} links, footer ${footCount} links`);

  // sibling tool pages run their own tool with a real input
  await page.goto(`${URL}/puppy-food-calculator/`, { waitUntil: "networkidle" });
  const capP = await capOf(page);
  await field(page, capP, "age-months").fill("6");
  await field(page, capP, "expected-adult-weight").fill("20");
  await field(page, capP, "unit").selectOption("kg");
  await field(page, capP, "label-energy").fill("3800");
  await field(page, capP, "energy-unit").selectOption("kcal_kg");
  await expectResult(page, capP, R(kp), R((kp / 3800) * 1000), "puppy page tool runs");

  await page.goto(`${URL}/cat-food-calculator/`, { waitUntil: "networkidle" });
  const capC = await capOf(page);
  await field(page, capC, "ideal-weight").fill("4");
  await page.locator(`${capSel(capC)} select[data-tool-input="life-stage"]`).selectOption("adult");
  await field(page, capC, "activity").selectOption("1.2");
  await field(page, capC, "label-energy").fill("4000");
  await field(page, capC, "energy-unit").selectOption("kcal_kg");
  await expectResult(page, capC, R(kc), R((kc / 4000) * 1000), "cat page tool runs");

  // every page loads with an h1 and no overflow
  for (const p of PAGES) {
    await page.goto(`${URL}${p}`, { waitUntil: "load" });
    const h1 = ((await page.locator("h1").first().innerText().catch(() => "")) || "").trim();
    rec(`page ${p}`, h1.length > 0, `h1: ${h1.slice(0, 60)}`);
    await checkOverflow(page, p);
  }

  if (!SMOKE) {
    await page.goto(`${URL}/contact/`, { waitUntil: "networkidle" });
    await page.fill('input[name="email"]', "verify@example.com");
    await page.fill('textarea[name="message"]', "Verify-live test message from the site's own script. Please ignore.");
    await page.click('form[data-shipsite-contact] button[type="submit"]');
    const status = page.locator("[data-shipsite-status]");
    let s = "";
    for (let i = 0; i < 30; i++) {
      s = (await status.innerText().catch(() => "")) || "";
      if (/stored|sent|received|thank/i.test(s)) break;
      await page.waitForTimeout(500);
    }
    rec("contact form", /stored|sent|received|thank/i.test(s), s.slice(0, 120));
  }
  await page.close();

  // ---------- phone 390x844, touch, no WebGPU ----------
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const mob = await ctx.newPage();
  wire(mob, "phone");
  await mob.addInitScript(() => { delete Navigator.prototype.gpu; });
  await mob.goto(URL, { waitUntil: "networkidle" });
  await checkOverflow(mob, "/ phone");
  const mTool = await mob.evaluate(() => {
    const el = document.querySelector('[data-capability="feed-dog"]');
    return el ? el.getBoundingClientRect().top : -1;
  });
  rec("phone tool on first screen", mTool >= 0 && mTool < 844, `tool top ${R(mTool)}px at 390x844`);
  const primBottom = await mob.evaluate(() => document.querySelector('[data-capability="feed-dog"] button[type="submit"]').getBoundingClientRect().bottom);
  rec("phone primary on first screen", primBottom <= 844, `primary bottom ${R(primBottom)} (viewport 844)`);
  await mob.locator('[data-capability="feed-dog"] [data-tool-input="ideal-weight"]').fill("13");
  await mob.locator('[data-capability="feed-dog"] [data-tool-input="activity"]').selectOption("1.6");
  await mob.locator('[data-capability="feed-dog"] [data-tool-input="label-energy"]').fill("3800");
  await mob.locator('[data-capability="feed-dog"] [data-tool-input="energy-unit"]').selectOption("kcal_kg");
  const mp = rer(13) * 1.6;
  await mob.locator('[data-capability="feed-dog"] button[type="submit"]').click();
  await mob.locator('[data-capability="feed-dog"] [data-tool-output] .ss-result').waitFor({ timeout: 5000 });
  const mText = await mob.locator('[data-capability="feed-dog"] [data-tool-output]').innerText();
  rec("phone run returns result", mText.includes(String(R(mp))) && mText.includes(String(R((mp / 3800) * 1000))), `expects ${R(mp)} kcal / ${R((mp / 3800) * 1000)} g`);
  const resTop = await mob.evaluate(() => document.querySelector('[data-capability="feed-dog"] [data-tool-output]').getBoundingClientRect().top);
  rec("phone result starts on first screen", resTop < 844, `result top ${R(resTop)} (viewport 844)`);
  await checkOverflow(mob, "/ phone after run");
  await mob.screenshot({ path: ".cache/shots/verify-phone.jpg", type: "jpeg", quality: 60 }).catch(() => {});
  await ctx.close();
}
await browser.close();

// ---------- WebKit: the core job ----------
const wk = await webkit.launch();
{
  const wpage = await wk.newPage({ viewport: { width: 1280, height: 800 } });
  wire(wpage, "webkit");
  await wpage.goto(URL, { waitUntil: "networkidle" });
  await wpage.locator('[data-capability="feed-dog"] [data-tool-input="ideal-weight"]').fill("13");
  await wpage.locator('[data-capability="feed-dog"] [data-tool-input="activity"]').selectOption("1.6");
  await wpage.locator('[data-capability="feed-dog"] [data-tool-input="label-energy"]').fill("3800");
  await wpage.locator('[data-capability="feed-dog"] button[type="submit"]').click();
  const wkOk = await wpage.locator('[data-capability="feed-dog"] [data-tool-output] .ss-result').isVisible().catch(() => false);
  rec("webkit core run", wkOk, "13 kg result renders in WebKit");
  await wpage.close();
}
await wk.close();

const pass = controls.every((c) => c.ok) && overflowPages.length === 0;
console.log(
  "VERIFY_LIVE " +
    JSON.stringify({ controls, downloads, overflow: overflowPages, consoleErrors, failedRequests })
);
process.exit(pass ? 0 : 1);
