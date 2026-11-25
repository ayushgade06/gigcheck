// Captures README/Devpost screenshots from a running server. Usage: node scripts/screenshots.ts [baseUrl]
import { chromium, devices } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3100";
const browser = await chromium.launch();

async function shot(name: string, opts: { mobile: boolean; lang: "en" | "zh"; sample?: string; full?: boolean; scrollTo?: string }) {
  const ctx = await browser.newContext(opts.mobile ? { ...devices["Pixel 7"] } : { viewport: { width: 1280, height: 900 }, deviceScaleFactor: 2 });
  await ctx.addInitScript((l) => localStorage.setItem("gc.lang", l), opts.lang);
  const page = await ctx.newPage();
  await page.goto(base);
  await page.waitForTimeout(500); // let the stored language apply and the toggle transition finish
  if (opts.sample) {
    await page.locator(`[data-sample="${opts.sample}"]`).click();
    await page.waitForSelector("#verdict-title", { timeout: 30_000 });
    await page.waitForTimeout(900); // let entrance animations settle
  }
  if (opts.scrollTo) await page.locator(opts.scrollTo).scrollIntoViewIfNeeded();
  await page.screenshot({ path: `docs/screenshots/${name}.png`, fullPage: opts.full ?? false });
  await ctx.close();
  console.log("saved", name);
}

await shot("01-home-desktop-en", { mobile: false, lang: "en" });
await shot("02-high-risk-desktop-en", { mobile: false, lang: "en", sample: "mule", full: true });
await shot("03-true-pay-desktop-en", { mobile: false, lang: "en", sample: "tutor", full: true });
await shot("04-home-mobile-zh", { mobile: true, lang: "zh" });
await shot("05-high-risk-mobile-zh", { mobile: true, lang: "zh", sample: "mule", full: true });
await shot("06-true-pay-mobile-en", { mobile: true, lang: "en", sample: "tutor", full: true });
await shot("07-low-cafe-mobile-en", { mobile: true, lang: "en", sample: "cafe", full: true });
await browser.close();
