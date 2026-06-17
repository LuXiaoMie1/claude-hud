import { chromium } from "playwright";
import { loadConfig, profilePath } from "./shared.js";

/**
 * 第一步:手動登入。
 * 開啟一個「持久化」瀏覽器,你自己登入蝦皮(含簡訊驗證碼等)。
 * 登入狀態會存在 profileDir,之後 snipe 直接沿用,不必再登入。
 */
async function main() {
  const cfg = loadConfig();
  const ctx = await chromium.launchPersistentContext(profilePath(cfg), {
    headless: false,
    viewport: null,
    args: ["--start-maximized"],
  });

  const page = ctx.pages()[0] ?? (await ctx.newPage());
  await page.goto("https://shopee.tw/buyer/login", { waitUntil: "domcontentloaded" }).catch(() => {});

  console.log("\n========================================");
  console.log("👉 請在這個瀏覽器視窗手動登入蝦皮(帳密 + 簡訊驗證碼)。");
  console.log("👉 登入成功、能看到你的帳號後,回到這個終端機按 Enter 結束。");
  console.log("   (登入狀態會被保存,下次搶購不用再登入)");
  console.log("========================================\n");

  await new Promise<void>((resolve) => {
    process.stdin.resume();
    process.stdin.once("data", () => resolve());
  });

  await ctx.close();
  console.log("✅ 登入狀態已保存。接下來把 config.json 的 productUrl 填好,就可以執行 npm run snipe。");
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
