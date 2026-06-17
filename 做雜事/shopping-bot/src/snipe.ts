import { chromium, type Page } from "playwright";
import { loadConfig, profilePath, waitUntil, fmt } from "./shared.js";

/**
 * 第二步:時間到自動點按鈕(加入購物車 / 直接購買),『結帳由你自己完成』。
 *
 * autoClick=true(預設):
 * - 提前打開商品頁、倒數
 * - 時間到後在 clickWindowMs 內反覆嘗試點 buttonTexts 的按鈕
 * - 點到後把瀏覽器留給你,你自己走結帳付款
 *
 * autoClick=false(保守模式):
 * - 時間到只『大聲提醒』並把頁面捲到購買按鈕,加入購物車與結帳全部你自己點
 */
async function tryClick(page: Page, texts: string[]): Promise<string | null> {
  for (const text of texts) {
    const btn = page.getByRole("button", { name: new RegExp(text) }).first();
    try {
      if (await btn.isVisible({ timeout: 150 })) {
        await btn.click({ timeout: 500, noWaitAfter: true });
        return text;
      }
    } catch {
      /* 換下一個文字 */
    }
    // 後備:不是 <button> 的可點元素
    const any = page.getByText(new RegExp(text)).first();
    try {
      if (await any.isVisible({ timeout: 100 })) {
        await any.click({ timeout: 500, noWaitAfter: true });
        return text;
      }
    } catch {
      /* 換下一個文字 */
    }
  }
  return null;
}

async function main() {
  const cfg = loadConfig();
  const targetMs = new Date(cfg.targetTime).getTime();
  if (Number.isNaN(targetMs)) throw new Error("config.json 的 targetTime 格式錯誤");

  const ctx = await chromium.launchPersistentContext(profilePath(cfg), {
    headless: false,
    viewport: null,
    args: ["--start-maximized"],
  });
  const page = ctx.pages()[0] ?? (await ctx.newPage());

  console.log(`🎯 目標時間:${fmt(targetMs)}`);
  console.log(`🛒 商品頁:${cfg.productUrl}`);
  console.log(`⚙️  模式:${cfg.autoClick ? "自動點擊(加入購物車/購買)" : "只提醒,不自動點"}`);

  // 提前打開商品頁
  const preOpenMs = targetMs - cfg.preOpenSeconds * 1000;
  if (Date.now() < preOpenMs) {
    console.log(`⏳ 等待中,將於 ${fmt(preOpenMs)} 先打開商品頁…`);
    await waitUntil(preOpenMs);
  }
  await page.goto(cfg.productUrl, { waitUntil: "domcontentloaded" }).catch(() => {});
  console.log("📄 商品頁已開啟,倒數中…(若出現驗證碼,請你手動處理)");

  // 倒數到搶購時間
  await waitUntil(targetMs);

  const BELL = String.fromCharCode(7);

  if (!cfg.autoClick) {
    // ── 保守模式:只提醒,不自動點 ──
    console.log(`\n🔔🔔🔔 開搶時間到!${fmt(Date.now())}`);
    console.log("👉 請『自己』在瀏覽器點「加入購物車」並結帳。機器人不會代點。\n");
    for (let i = 0; i < 5; i++) {
      process.stdout.write(BELL);
      await page.waitForTimeout(400);
    }
    for (const text of cfg.buttonTexts) {
      try {
        const el = page.getByText(new RegExp(text)).first();
        if (await el.isVisible({ timeout: 150 })) {
          await el.scrollIntoViewIfNeeded({ timeout: 500 });
          break;
        }
      } catch {
        /* ignore */
      }
    }
    console.log("🖐  瀏覽器保持開啟,一切操作交給你。完成後關閉視窗即可。");
    return; // 不關閉 context
  }

  // ── 自動點擊模式(預設)──
  console.log(`🔥 開搶!${fmt(Date.now())} 開始嘗試點按鈕…`);
  const deadline = Date.now() + cfg.clickWindowMs;
  let hit: string | null = null;
  let rounds = 0;
  while (Date.now() < deadline && !hit) {
    rounds++;
    hit = await tryClick(page, cfg.buttonTexts);
    if (!hit) await page.waitForTimeout(120);
  }

  if (hit) {
    process.stdout.write(BELL);
    console.log(`✅ 已點擊「${hit}」(嘗試 ${rounds} 次)。請到瀏覽器確認商品已加入/進入購買流程,然後『自己走結帳付款』。`);
  } else {
    console.log(`⚠️  ${cfg.clickWindowMs}ms 內沒點到按鈕(嘗試 ${rounds} 次)。可能售完、或按鈕文字不同。`);
    console.log("    請手動接手,並回頭調整 config.json 的 buttonTexts。");
  }

  console.log("🖐  瀏覽器保持開啟,結帳請你自己完成。完成後關閉視窗即可。");
  // 不關閉 context,把控制權交給使用者
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
