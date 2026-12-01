import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("button", { name: "何もしないを開始" })).toBeEnabled();
});

test("keyboard navigation focuses the visible page heading", async ({ page }, testInfo) => {
  const homeHeading = page.getByRole("heading", { level: 1, name: /何もしないを、/ });
  const recordsHeading = page.getByRole("heading", { level: 1, name: "積み重ねた、余白。" });
  const timer = page.getByRole("button", { name: "タイマー", exact: true });
  const records = page.getByRole("button", { name: "記録と実績", exact: true });

  await expect(page.locator("body")).toBeFocused();
  await page.screenshot({ path: testInfo.outputPath("timer.png") });

  await records.press("Enter");
  await expect(recordsHeading).toBeFocused();
  await page.screenshot({ path: testInfo.outputPath("records.png") });

  await timer.press("Enter");
  await expect(homeHeading).toBeFocused();

  await records.press("Enter");
  await page.getByRole("button", { name: "はじめての何もしないへ" }).press("Enter");
  await expect(homeHeading).toBeFocused();
});

test("keyboard cancellation of strict preparation restores the timer heading", async ({ page }) => {
  await page.getByRole("button", { name: "ゆるモード", exact: true }).press("Enter");
  const modeDialog = page.getByRole("dialog");
  await modeDialog.getByRole("radio", { name: /厳格モード/ }).check();
  await modeDialog.getByRole("button", { name: "このモードにする" }).press("Enter");

  // Freeze the countdown while testing focus and cancellation on both engines.
  const clockStart = Date.now();
  await page.clock.install({ time: clockStart });
  await page.clock.pauseAt(clockStart + 60_000);

  await page.getByRole("button", { name: "何もしないを開始" }).press("Enter");
  await expect(page.getByRole("heading", { name: "そっと、手を離しましょう。" })).toBeFocused();
  await page.getByRole("button", { name: "いったん戻る" }).press("Enter");
  await expect(page.getByRole("heading", { level: 1, name: /何もしないを、/ })).toBeFocused();
});

test("a short mobile viewport scrolls to the relaxed timer stop control", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 500 });
  await page.getByRole("button", { name: "何もしないを開始" }).click();
  const stop = page.getByRole("button", { name: "何もしないを終了" });
  await expect(stop).toBeVisible();
  await expect(stop).not.toBeInViewport({ ratio: 1 });

  await page.mouse.move(195, 440);
  await page.mouse.wheel(0, 500);
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(0);
  await expect(stop).toBeInViewport({ ratio: 1 });
  await page.screenshot({ path: testInfo.outputPath("relaxed-stop.png") });

  await stop.click();
  await expect(page.getByRole("heading", { level: 1, name: /おかえりなさい。/ })).toBeFocused();
});
