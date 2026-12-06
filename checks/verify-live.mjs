import { chromium, webkit } from "playwright";

const URL = process.env.SHIPSITE_URL || "http://127.0.0.1:8780";
const browser = process.env.SHIPSITE_BROWSER || "chromium";
const results = { controls: [], downloads: [], overflow: [], consoleErrors: [], failedRequests: [] };
let ok = true;

function record(name, good, detail) {
  results.controls.push({ name, ok: !!good, detail });
  if (!good) ok = false;
}

const b = await (browser === "webkit" ? webkit : chromium).launch();
const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
const page = await ctx.newPage();
page.on("console", (m) => { if (m.type() === "error") results.consoleErrors.push(m.text()); });
page.on("requestfailed", (r) => {
  const f = r.failure();
  const aborted = (f && f.errorText === "net::ERR_ABORTED") || r.isNavigationRequest();
  if (!aborted && r.url().startsWith(URL)) results.failedRequests.push(r.url());
});
page.on("response", (r) => { if (r.url().startsWith(URL) && r.status() >= 400) results.failedRequests.push(r.status() + " " + r.url()); });

await page.goto(URL + "/", { waitUntil: "networkidle" });

// --- adult dog flow: fill every input, compute, read the result
await page.selectOption('[data-tool-input="unit"]', "2.2046");
await page.fill('[data-tool-input="weight"]', "55");
await page.selectOption('[data-tool-input="activity"]', "1.8");
await page.selectOption('[data-tool-input="kcal-mode"]', "1");
await page.fill('[data-tool-input="kcal"]', "280");
await page.getByRole("button", { name: /Calculate/i }).first().click();
await page.waitForSelector('[data-tool-output]', { timeout: 5000 });
const out = await page.textContent('[data-tool-output]');
record("adult calculate (lb, cups mode shows cups + grams)", /783/.test(out || "") && /cup/i.test(out || "") && /1,409/.test(out || ""), "RER 783, daily kcal, cups+grams in result");

// reset clears back to idle
await page.getByRole("button", { name: /Reset/i }).first().click();
const gone = await page.$('[data-tool-output]');
record("reset clears the result", !gone, "no output node after Reset");

// kg + per-kg mode + meals split + bag estimate via More options
await page.selectOption('[data-tool-input="unit"]', "1");
await page.fill('[data-tool-input="weight"]', "10");
await page.selectOption('[data-tool-input="activity"]', "1.6");
await page.selectOption('[data-tool-input="kcal-mode"]', "1000");
await page.fill('[data-tool-input="kcal"]', "3800");
await page.getByRole("button", { name: /Calculate/i }).first().click();
await page.waitForSelector('[data-tool-output]');
const out2 = await page.textContent('[data-tool-output]');
record("kg calculate with 4,974 bag total", /4,974|4974/.test(out2 || ""), "30-day bag estimate present");
record("per-meal split shown", /per meal|Per meal/i.test(out2 || ""), "meal split in result");

// invalid input: no result, error state, aria-live message
await page.getByRole("button", { name: /Reset/i }).first().click();
await page.fill('[data-tool-input="weight"]', "0");
// not-ready state: the primary keeps its shape, aria-disabled, label names what is missing
const nr = page.locator('[data-jtbd-action="calculate"]').first();
record("not-ready primary shows aria-disabled + missing-input label", (await nr.getAttribute("aria-disabled")) === "true" && /weight/i.test(await nr.textContent() || ""), `label="${(await nr.textContent() || "").trim().slice(0, 40)}"`);
await nr.click({ force: true }); // aria-disabled buttons still answer by pointing at the empty input
const live = await page.textContent('[role="status"], [aria-live="polite"]').catch(() => "");
const state = await page.getAttribute('[data-capability="adult-dog-portions"]', "data-state");
record("invalid weight warns, does not compute", (live || "").length > 0 && state === "error", `state=${state}, message="${(live || "").slice(0, 60)}"`);

// mode chips switch the calculator
await page.getByRole("button", { name: /Puppy/i }).first().click();
const pw = await page.$('[data-tool-input="p-months"]');
record("Puppy chip shows age inputs", !!pw, "p-adult-weight / p-months visible");
await page.getByRole("button", { name: /Cat/i }).first().click();
const cs = await page.$('[data-tool-input="c-stage"]');
record("Cat chip shows stage select", !!cs, "c-stage visible");
await page.getByRole("button", { name: /Raw/i }).first().click();
const rk = await page.$('[data-tool-input="r-kcal"]');
record("Raw chip shows ratio + kcal inputs", !!rk, "r-kcal visible");
await page.getByRole("button", { name: /Adult Dog/i }).first().click();

// first screen: inputs + primary button in view at 1440x900 (with inputs loaded)
await page.fill('[data-tool-input="weight"]', "55");
await page.fill('[data-tool-input="kcal"]', "4000");
const inView = await page.evaluate(() => {
  const els = ['[data-tool-input="weight"]', '[data-tool-input="activity"]', '[data-tool-input="kcal"]'].map(s => document.querySelector(s)).filter(Boolean);
  const btn = [...document.querySelectorAll('button')].find(b => /Calculate|Enter a weight/i.test(b.textContent || ""));
  return els.every(e => e.getBoundingClientRect().bottom <= window.innerHeight) && !!btn && btn.getBoundingClientRect().bottom <= window.innerHeight;
});
record("tool loop fits first screen at 1440x900", !!inView, "inputs + Calculate within 900px");

// --- contact form
await page.goto(URL + "/contact/", { waitUntil: "networkidle" });
await page.fill('input[name="email"]', "visitor@example.com");
await page.fill('textarea[name="message"]', "A question about my dog's portions.");
await page.click('form[data-shipsite-contact] button[type="submit"]');
await page.waitForFunction(() => {
  const s = document.querySelector('[data-shipsite-status]');
  return s && s.textContent && /stored|sent|thank|received|error|invalid/i.test(s.textContent);
}, { timeout: 15000 });
const status = await page.textContent('[data-shipsite-status]');
record("contact form posts and reports storage", /stored|sent|thank|received/i.test(status || ""), `status: ${(status || "").trim().slice(0, 80)}`);

// legal pages exist
for (const p of ["/privacy/", "/terms/", "/cookies/"]) {
  const r = await page.goto(URL + p, { waitUntil: "load" });
  record("page " + p + " answers 200", r.status() === 200, String(r.status()));
}

// --- phone: tool first screen, compute, no horizontal overflow
const phone = await (browser === "webkit" ? webkit : chromium).launch();
const pctx = await phone.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
const pp = await pctx.newPage();
pp.on("console", (m) => { if (m.type() === "error") results.consoleErrors.push("phone: " + m.text()); });
await pp.addInitScript(() => { delete Navigator.prototype.gpu; });
await pp.goto(URL + "/", { waitUntil: "networkidle" });
await pp.selectOption('[data-tool-input="unit"]', "2.2046");
await pp.fill('[data-tool-input="weight"]', "55");
await pp.fill('[data-tool-input="kcal"]', "4000");
await pp.getByRole("button", { name: /Calculate/i }).first().click();
await pp.waitForSelector('[data-tool-output]');
record("phone (390, no WebGPU) computes a result", true, "result rendered at 390x844");
const phoneBtn = await pp.evaluate(() => {
  const btn = [...document.querySelectorAll('button')].find(b => /Calculate/i.test(b.textContent || ""));
  return btn ? btn.getBoundingClientRect().bottom <= window.innerHeight : false;
});
record("phone first screen shows Calculate", !!phoneBtn, "primary button within 844px");
const overflowPages = [];
for (const p of ["/", "/contact/", "/privacy/", "/terms/", "/cookies/"]) {
  await pp.goto(URL + p, { waitUntil: "networkidle" });
  const w = await pp.evaluate(() => document.documentElement.scrollWidth);
  if (w > 390) overflowPages.push(p + " " + w + "px");
}
results.overflow = overflowPages;
record("no horizontal overflow at 390", overflowPages.length === 0, overflowPages.join("; ") || "all pages fit");

record("no console errors", results.consoleErrors.length === 0, results.consoleErrors.join(" | ").slice(0, 120) || "clean");
record("no failed same-origin requests", results.failedRequests.length === 0, results.failedRequests.join(" | ").slice(0, 120) || "clean");

console.log("VERIFY_LIVE " + JSON.stringify(results));
await b.close(); await phone.close();
process.exit(ok ? 0 : 1);
