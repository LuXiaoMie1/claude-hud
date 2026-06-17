import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
export const projectRoot = resolve(__dirname, "..");

export interface Config {
  productUrl: string;
  targetTime: string;
  autoClick: boolean;
  preOpenSeconds: number;
  clickWindowMs: number;
  buttonTexts: string[];
  profileDir: string;
}

export function loadConfig(): Config {
  const raw = readFileSync(resolve(projectRoot, "config.json"), "utf8");
  const cfg = JSON.parse(raw) as Config;
  if (!cfg.productUrl || cfg.productUrl.includes("請貼上")) {
    throw new Error("⚠️  請先在 config.json 把 productUrl 換成真正的蝦皮商品網址");
  }
  return cfg;
}

export function profilePath(cfg: Config): string {
  return resolve(projectRoot, cfg.profileDir);
}

/** 等到目標時間,最後 2 秒改用 busy-spin 提高精準度 */
export async function waitUntil(targetMs: number): Promise<void> {
  while (true) {
    const remaining = targetMs - Date.now();
    if (remaining <= 0) return;
    if (remaining > 2000) {
      await new Promise((r) => setTimeout(r, Math.min(remaining - 2000, 1000)));
    } else {
      // 最後 2 秒空轉,避免 setTimeout 誤差
      while (Date.now() < targetMs) {
        /* spin */
      }
      return;
    }
  }
}

export function fmt(ms: number): string {
  const d = new Date(ms);
  return d.toLocaleString("zh-TW", { timeZone: "Asia/Taipei", hour12: false });
}
