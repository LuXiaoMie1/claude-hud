# shopee-cart-sniper(蝦皮秒殺・自動加入購物車)

時間一到自動點「加入購物車 / 直接購買」按鈕的小工具。
**登入和結帳都由你本人手動操作**,機器人只負責在搶購秒數精準點按鈕。

> 模式切換(`config.json` 的 `autoClick`):
> - `true`(預設):時間到自動點按鈕,結帳你自己走
> - `false`:只提醒、不代點,全部你自己來

> ⚠️ 注意
> - 自動化購物可能違反蝦皮使用條款,使用風險自負,帳號有被限制的可能。
> - 秒殺仍可能跳出**驗證碼**,屆時請你手動處理。
> - 本工具不代你保管帳號密碼,登入完全由你在瀏覽器手動完成。

---

## 安裝(在你本機執行)

```bash
cd 做雜事/shopping-bot
npm install
npx playwright install chromium
```

## 使用步驟

### 1. 設定
編輯 `config.json`:
- `productUrl`:貼上蝦皮 iPad 商品頁網址(必填)
- `targetTime`:搶購開始時間,預設 `2026-06-18T12:00:00+08:00`
- 其餘可用預設

### 2. 先手動登入(只需一次)
```bash
npm run login
```
會開啟瀏覽器 → 你自己登入蝦皮(含簡訊驗證碼)→ 回終端機按 Enter。
登入狀態會保存在 `.browser-profile/`(已被 .gitignore 排除,不會上傳)。

### 3. 開搶當下執行
建議在 `targetTime` 前幾分鐘執行:
```bash
npm run snipe
```
流程:
1. 提前 60 秒打開商品頁
2. 倒數到 12:00:00
3. 在 8 秒內反覆嘗試點「瘋搶 / 加入購物車」按鈕
4. 點到後**瀏覽器留給你,自己結帳**

---

## 調整按鈕文字
若沒點到,通常是按鈕文字不同。到商品頁看實際按鈕字樣,改 `config.json` 的 `buttonTexts` 陣列即可。

## 從雲端把程式抓回本機
這份程式是在 Claude 雲端工作階段寫的,已 push 到分支 `claude/shopping-bot-folder-4vz8hr`:
```bash
git fetch origin
git checkout claude/shopping-bot-folder-4vz8hr
```
