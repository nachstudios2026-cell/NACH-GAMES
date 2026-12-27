import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { resolve } from "node:path";

const base = process.env.SITE_URL || "http://127.0.0.1:4173";
const out = resolve("assets/game-covers");
await mkdir(out, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1 });
page.setDefaultTimeout(12000);
await page.goto(base, { waitUntil: "domcontentloaded" });
await page.locator("#gamesGrid .game-card").first().waitFor();
await page.addStyleTag({ content: `
  #gameModal .game-window { width: 760px !important; }
  #gameStage { aspect-ratio: 16 / 9 !important; min-height: 0 !important; padding: 14px !important; overflow: hidden !important; }
  #gameStage > div { max-width: 100% !important; }
` });

const cases = [
  { id: "xo", prepare: async () => {
    const cells = page.locator("#gameStage .xo-cell");
    await cells.nth(0).click(); await cells.nth(4).click(); await cells.nth(1).click();
  }},
  { id: "memory", prepare: async () => {
    const cards = page.locator("#gameStage .memory-card");
    await cards.nth(0).click(); await cards.nth(1).click();
  }},
  { id: "reaction", prepare: async () => {
    await page.locator("#reactBox").click();
    await page.waitForFunction(() => document.querySelector("#reactBox")?.classList.contains("ready"), { timeout: 7000 });
  }},
  { id: "2048", prepare: async () => {
    await page.locator("#grid2048").click();
    for (const key of ["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown", "ArrowLeft", "ArrowUp"]) {
      await page.keyboard.press(key);
    }
  }},
  { id: "penalty", prepare: async () => {
    await page.locator('#gameStage [data-dir="center"]').click();
    await page.waitForTimeout(180);
  }}
];

for (const item of cases) {
  await page.locator(`#gamesGrid button[data-play="${item.id}"]`).click();
  await page.locator("#gameModal.open #gameStage").waitFor();
  await item.prepare();
  await page.waitForTimeout(120);
  await page.locator("#gameStage").screenshot({
    path: resolve(out, `${item.id}.webp`),
    type: "webp",
    quality: 82,
    animations: "disabled"
  });
  await page.locator("#closeGame").click();
  await page.locator("#gameModal").waitFor({ state: "hidden" });
  console.log(`Captured actual gameplay: ${item.id}`);
}
await browser.close();
