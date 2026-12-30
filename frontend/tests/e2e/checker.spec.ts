import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

const SCAM = "GlucoVanish drops cure type 2 diabetes in 21 days. Throw away your insulin. Order now.";
const sticker = (page: Page) => page.getByRole("region", { name: "Result" }).getByRole("heading", { level: 2 });

async function checkText(page: Page, text: string) {
  await page.getByLabel("The ad, word for word").fill(text);
  await page.getByRole("button", { name: "Check this ad" }).click();
}

const expectAccessible = async (page: Page) => {
  const { violations } = await new AxeBuilder({ page }).analyze();
  expect(violations.map((v) => `${v.id}: ${v.nodes[0].html}`)).toEqual([]);
};
const expectNoSidewaysScroll = async (page: Page) =>
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);

test("a fake cure is flagged with its words and reasons", async ({ page }) => {
  const problems: string[] = [];
  page.on("console", (message) => { if (message.type() === "error") problems.push(message.text()); });
  await page.goto("/");
  await expectAccessible(page);
  await checkText(page, SCAM);
  await expect(sticker(page)).toHaveText("Do not rely on this ad");
  await expect(page.locator("mark").first()).toContainText("cure type 2 diabetes");
  await expect(page.getByRole("heading", { name: /give up prescribed treatment/ })).toBeVisible();
  await page.waitForTimeout(300);
  await expectAccessible(page);
  await expectNoSidewaysScroll(page);
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.screenshot({ path: `test-results/result-${test.info().project.name}.png`, fullPage: true });
  expect(problems).toEqual([]);
});

test("editing the ad removes the old verdict", async ({ page }) => {
  await page.goto("/");
  await checkText(page, SCAM);
  await expect(sticker(page)).toBeVisible();
  await page.getByLabel("The ad, word for word").fill("Something else");
  await expect(sticker(page)).toHaveCount(0);
});

test("each example gives the result it is meant to show", async ({ page }) => {
  for (const [name, title] of [["Sugar cure", "Do not rely on this ad"], ["Knee oil", "Do not rely on this ad"], ["Slimming tea", "Check before you buy"], ["Vitamin tablet", "No known warning signs"]]) {
    await page.goto("/");
    await page.getByRole("button", { name: new RegExp(name) }).click();
    await page.getByRole("button", { name: "Check this ad" }).click();
    await expect(sticker(page)).toHaveText(title);
  }
});

test("a screenshot is read on the device, then checked", async ({ page, context }) => {
  const draw = await context.newPage();
  await draw.setContent(`<div id="ad" style="width:640px;padding:30px;font:28px Arial;background:#fff">Our herbal capsules cure cancer in 30 days. No side effects. Order today.</div>`);
  const picture = await draw.locator("#ad").screenshot();
  await draw.close();

  const elsewhere: string[] = [];
  page.on("request", (request) => { if (/^https?:/.test(request.url()) && new URL(request.url()).hostname !== "localhost") elsewhere.push(request.url()); });
  await page.goto("/");
  await page.getByText("Screenshot", { exact: true }).click();
  await page.getByLabel("Picture of the ad").setInputFiles({ name: "ad.png", mimeType: "image/png", buffer: picture });
  await expect(page.getByLabel("Text we will check")).toHaveValue(/cure cancer in 30 days/, { timeout: 25_000 });
  await expect(sticker(page)).toHaveCount(0);
  await page.getByRole("button", { name: "Check this ad" }).click();
  await expect(sticker(page)).toHaveText("Do not rely on this ad");
  expect(elsewhere).toEqual([]);
});

test("each input button starts afresh, and Clear still works", async ({ page }) => {
  const picture = { name: "broken.png", mimeType: "image/png", buffer: Buffer.from("not a picture") };
  await page.goto("/");
  await checkText(page, SCAM);
  await page.getByText("Screenshot", { exact: true }).click();
  await expect(sticker(page)).toHaveCount(0);
  await expect(page.getByLabel("Text we will check")).toHaveValue("");

  await page.getByLabel("Picture of the ad").setInputFiles(picture);
  await expect(page.getByAltText("Your picture")).toHaveCount(1);
  await page.getByText("Web link", { exact: true }).click();
  await page.getByLabel("Address of the page").fill("example.com");
  await page.getByText("Screenshot", { exact: true }).click();
  await expect(page.getByAltText("Your picture")).toHaveCount(0);
  await page.getByText("Web link", { exact: true }).click();
  await expect(page.getByLabel("Address of the page")).toHaveValue("");

  await page.getByLabel("Address of the page").fill("example.com");
  await page.getByRole("button", { name: "Clear" }).click();
  await expect(page.getByLabel("Address of the page")).toHaveValue("");
  await expect(page.getByRole("radio", { name: "Web link" })).toBeChecked();
});

test("the input buttons work from the keyboard", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("radio", { name: "Paste text" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByLabel("Picture of the ad")).toBeVisible();
  await expect(page.getByRole("radio", { name: "Screenshot" })).toBeChecked();
});

test("a Hindi screenshot is captured word for word and flagged", async ({ page, context }) => {
  const ad = "शुगर को जड़ से खत्म करें सिर्फ 30 दिन में। इंसुलिन बंद। फोन करें 98765 43210";
  const draw = await context.newPage();
  await draw.setContent(`<div id="ad" style="width:640px;padding:30px;font:30px 'Nirmala UI','Noto Sans Devanagari',sans-serif;background:#1c4fa1;color:#fff">${ad}</div>`);
  const picture = await draw.locator("#ad").screenshot();
  await draw.close();
  await page.goto("/");
  await page.getByText("Screenshot", { exact: true }).click();
  await page.getByLabel("Picture of the ad").setInputFiles({ name: "ad.png", mimeType: "image/png", buffer: picture });
  const captured = page.getByLabel("Text we will check");
  await expect(captured).not.toHaveValue("", { timeout: 25_000 });
  expect((await captured.inputValue()).normalize("NFC").replace(/\s+/g, " ")).toBe(ad.normalize("NFC"));
  await page.getByRole("button", { name: "Check this ad" }).click();
  await expect(sticker(page)).toHaveText("Do not rely on this ad");
  await expect(page.getByRole("link", { name: "1915" })).toBeVisible();
});

test("a new picture removes the old verdict even when it cannot be read", async ({ page }) => {
  await page.goto("/");
  await checkText(page, SCAM);
  await expect(sticker(page)).toBeVisible();
  await page.getByText("Screenshot", { exact: true }).click();
  await page.getByLabel("Picture of the ad").setInputFiles({ name: "broken.png", mimeType: "image/png", buffer: Buffer.from("not a picture") });
  await expect(page.getByRole("alert").filter({ hasText: /picture/ })).toBeVisible({ timeout: 20_000 });
  await expect(sticker(page)).toHaveCount(0);
});

test("a slow page does not overwrite text typed meanwhile", async ({ page }) => {
  await page.route("**/api/page", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    await route.fulfill({ json: { success: true, error: null, data: { title: "", text: SCAM, truncated: false, url: "https://example.com" } } });
  });
  await page.goto("/");
  await page.getByText("Web link", { exact: true }).click();
  await page.getByLabel("Address of the page").fill("example.com");
  await page.getByRole("button", { name: "Open and check" }).click();
  await page.getByLabel("Text we will check").fill("My own words");
  await page.waitForTimeout(1_000);
  await expect(page.getByLabel("Text we will check")).toHaveValue("My own words");
  await expect(sticker(page)).toHaveCount(0);
});

test("a private address is refused with a plain message", async ({ page }) => {
  await page.goto("/");
  await page.getByText("Web link", { exact: true }).click();
  await page.getByLabel("Address of the page").fill("http://127.0.0.1:3177/");
  await page.getByRole("button", { name: "Open and check" }).click();
  await expect(page.getByText("That does not look like a public web address")).toBeVisible();
});

test("a failed FDA search is never shown as no records", async ({ page }) => {
  await page.route("**/api/fda?*", (route) => route.fulfill({ json: { success: true, error: null, data: { recalls: { status: "failed" }, approvals: { status: "none" } } } }));
  await page.goto("/");
  await checkText(page, SCAM);
  await page.getByLabel(/Search US FDA/).fill("GlucoVanish");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByText("We do not know whether there are records")).toBeVisible();
});

test("the method page is accessible and fits the screen", async ({ page }) => {
  await page.goto("/how-it-works");
  await expect(page.getByRole("heading", { name: "How often it is right" })).toBeVisible();
  await expectAccessible(page);
  await expectNoSidewaysScroll(page);
  await page.screenshot({ path: `test-results/method-${test.info().project.name}.png`, fullPage: true });
});

test("pasting an ad and checking it shows the verdict on screen", async ({ page }) => {
  await page.goto("/");
  await checkText(page, SCAM);
  await expect(sticker(page)).toBeInViewport();
});

test("an ad blocker's hiding rules leave every input on screen", async ({ page }) => {
  await page.goto("/");
  // Copied from EasyList, plus the two sibling names this form used.
  await page.addStyleTag({ content: "#ad-text, #ad-image, #ad-link, .ad-link { display: none !important }" });
  await expect(page.getByLabel("The ad, word for word")).toBeVisible();
  await page.getByText("Screenshot", { exact: true }).click();
  await expect(page.getByLabel("Picture of the ad")).toBeVisible();
  await page.getByText("Web link", { exact: true }).click();
  await expect(page.getByLabel("Address of the page")).toBeVisible();
});
