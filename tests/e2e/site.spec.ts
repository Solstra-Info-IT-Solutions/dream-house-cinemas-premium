import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const routes = ["/", "/about", "/production", "/rental", "/works", "/book", "/contact"];
const widths = [320, 360, 375, 390, 414, 430, 480, 768, 820, 1024, 1280, 1366, 1440, 1600, 1920];

test.describe("route smoke and responsive overflow", () => {
  for (const route of routes) {
    test(`${route} renders without horizontal page overflow at every target width`, async ({ page }, testInfo) => {
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        const response = await page.goto(route, { waitUntil: "domcontentloaded" });
        expect(response?.status(), `HTTP status for ${route} at ${width}px`).toBe(200);
        await expect(page.locator("main")).toBeVisible();
        const dimensions = await page.evaluate(() => ({
          viewport: document.documentElement.clientWidth,
          document: document.documentElement.scrollWidth,
          body: document.body.scrollWidth,
        }));
        expect(
          Math.max(dimensions.document, dimensions.body),
          `horizontal overflow on ${route} at ${width}px: ${JSON.stringify(dimensions)}`,
        ).toBeLessThanOrEqual(dimensions.viewport + 2);
        if (width === 390 || width === 1440) {
          // Reveal motion-only content for the static visual baseline; live scroll behaviour
          // is tested separately with a real scroll interaction.
          await page.addStyleTag({
            content: `
              main [style*="opacity:0"],
              main [style*="opacity: 0"] {
                opacity: 1 !important;
                transform: none !important;
              }
            `,
          });
          const routeName = route === "/" ? "home" : route.slice(1);
          await page.screenshot({
            path: testInfo.outputPath(`${routeName}-${width}.jpg`),
            type: "jpeg",
            quality: 65,
            fullPage: true,
            animations: "disabled",
          });
        }
      }
    });
  }
});

test("mobile navigation opens and navigates to booking", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = page.getByRole("button", { name: "Toggle navigation" });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  const mobileNav = page.locator("#dhc-mobile-navigation");
  await expect(mobileNav).toBeVisible();
  const bookNow = mobileNav.getByRole("link", { name: "Book Now" });
  await expect(bookNow).toHaveAttribute("href", "/book");
  await bookNow.click();
  await expect(page).toHaveURL(/\/book(?:\?.*)?$/);
});

test("rental catalogue expands and collapses without losing items", async ({ page }) => {
  await page.goto("/rental");
  const cards = page.locator(".dhc-catalogue-card");
  await expect(cards).toHaveCount(9);
  const more = page.getByRole("button", { name: "View more" });
  await expect(more).toHaveAttribute("aria-expanded", "false");
  await more.click();
  await expect(cards).toHaveCount(23);
  await expect(page.getByRole("button", { name: "View less" })).toHaveAttribute("aria-expanded", "true");
  await page.getByRole("button", { name: "View less" }).click();
  await expect(cards).toHaveCount(9);
});

test("work categories open category-specific portfolio listings", async ({ page }) => {
  await page.goto("/works");
  const categories = page.locator(".source-category-grid .source-category-card");
  await expect(categories).toHaveCount(5);
  const firstCategory = categories.first();
  const href = await firstCategory.getAttribute("href");
  expect(href).toMatch(/^\/works\/category\//);
  await firstCategory.click();
  await expect(page).toHaveURL(/\/works\/category\//);
  await expect(page.getByRole("link", { name: "Back to Our Work" })).toBeVisible();
  await expect(page.locator(".source-work-grid .source-work-card").first()).toBeVisible();
});

test("booking query preselects equipment and estimate updates from checkbox selection", async ({ page }) => {
  await page.goto("/book?type=rental&item=S1H%20camera%20body");
  await page.getByRole("button", { name: "Equipment Rental Request" }).click();
  const cameraItem = page.locator(".dhc-booking-picker label").filter({ hasText: "S1H camera body" });
  const checkbox = cameraItem.locator('input[type="checkbox"]');
  await expect(checkbox).toBeChecked();
  await expect(page.locator(".dhc-booking-estimate strong")).toHaveText("₹2,000");
  await checkbox.uncheck();
  await expect(page.locator(".dhc-booking-estimate strong")).toHaveText("₹0");
  await checkbox.check();
  await expect(page.locator(".dhc-booking-estimate strong")).toHaveText("₹2,000");
});

test("booking checkboxes render at the intended compact size", async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/book?type=rental");
  const checkbox = page.locator('.dhc-booking-picker input[type="checkbox"]').first();
  const size = await checkbox.evaluate((element) => {
    const rect = element.getBoundingClientRect();
    return { width: rect.width, height: rect.height };
  });
  expect(size.width).toBe(16);
  expect(size.height).toBe(16);
  const firstLabel = page.locator(".dhc-booking-picker fieldset label").first();
  for (const width of [320, 360, 390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const geometry = await firstLabel.evaluate((label) => {
      const name = label.querySelector("span")!;
      return {
        labelWidth: label.getBoundingClientRect().width,
        nameWidth: name.getBoundingClientRect().width,
        nameScrollWidth: name.scrollWidth,
        nameClientWidth: name.clientWidth,
      };
    });
    expect(geometry.labelWidth, `label width at ${width}px`).toBeGreaterThan(180);
    expect(geometry.nameWidth, `equipment name width at ${width}px`).toBeGreaterThan(100);
    expect(geometry.nameScrollWidth, `equipment name wrapping at ${width}px`)
      .toBeLessThanOrEqual(geometry.nameClientWidth + 1);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({
    path: testInfo.outputPath("booking-rental-picker-390.jpg"),
    type: "jpeg",
    quality: 70,
    fullPage: true,
    animations: "disabled",
  });
});

test("booking tabs expose their selected state accessibly", async ({ page }) => {
  await page.goto("/book");
  const production = page.getByRole("button", { name: "Production Enquiry" });
  const rental = page.getByRole("button", { name: "Equipment Rental Request" });
  await expect(production).toHaveAttribute("aria-pressed", "true");
  await rental.click();
  await expect(rental).toHaveAttribute("aria-pressed", "true");
  await expect(production).toHaveAttribute("aria-pressed", "false");
});

for (const route of routes) {
  test(`${route} has no automated WCAG 2.2 AA accessibility violations`, async ({ page }) => {
    await page.goto(route);
    const results = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze();
    expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
  });
}


test("enquiry forms expose accessible names and required constraints", async ({ page }) => {
  await page.goto("/book");
  await expect(page.getByRole("textbox", { name: "Your name" })).toHaveAttribute("required", "");
  await expect(page.getByRole("textbox", { name: "Phone or WhatsApp number" })).toHaveAttribute("required", "");
  await expect(page.getByRole("textbox", { name: "Email address" })).toHaveAttribute("type", "email");
  await expect(page.getByRole("textbox", { name: "Project type" })).toHaveAttribute("required", "");
  await expect(page.getByRole("textbox", { name: "Shoot location" })).toHaveAttribute("required", "");
  await page.goto("/contact");
  await expect(page.getByRole("textbox", { name: "Your name" })).toHaveAttribute("required", "");
  await expect(page.getByRole("textbox", { name: "Message" })).toHaveAttribute("required", "");
});

test("baseline security headers are present on page responses", async ({ page }) => {
  const response = await page.goto("/");
  const headers = await response?.allHeaders();
  expect(headers?.["x-content-type-options"]).toBe("nosniff");
  expect(headers?.["x-frame-options"]).toBe("SAMEORIGIN");
  expect(headers?.["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers?.["permissions-policy"]).toContain("camera=()");
});

test("key cinema imagery loads successfully", async ({ page }) => {
  await page.goto("/");
  const logo = page.locator(".dhc-nav .brand img").first();
  await expect.poll(() => logo.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0), {
    message: "Header logo should load as a real image",
    timeout: 15_000,
  }).toBe(true);
  await page.goto("/rental");
  const heroImage = page.locator(".source-page-visual img");
  await expect.poll(() => heroImage.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth > 0), {
    message: "Rental hero image should load as a real image",
    timeout: 15_000,
  }).toBe(true);
});

test("key routes remain usable in landscape orientation", async ({ page }) => {
  for (const route of routes) {
    for (const viewport of [{ width: 844, height: 390 }, { width: 932, height: 430 }, { width: 1366, height: 768 }]) {
      await page.setViewportSize(viewport);
      const response = await page.goto(route, { waitUntil: "domcontentloaded" });
      expect(response?.status()).toBe(200);
      const dimensions = await page.evaluate(() => ({
        viewport: document.documentElement.clientWidth,
        document: document.documentElement.scrollWidth,
      }));
      expect(dimensions.document, `landscape overflow on ${route} at ${viewport.width}x${viewport.height}`)
        .toBeLessThanOrEqual(dimensions.viewport + 2);
    }
  }
});


test("all primary interface text uses the single Playfair Display family", async ({ page }) => {
  await page.goto("/");
  const fontLoaded = await page.evaluate(async () => {
    await document.fonts.ready;
    return document.fonts.check('16px "Playfair Display"');
  });
  expect(fontLoaded).toBe(true);
  const homeFamilies = await page.locator("body, .dhc-nav a, .dhc-hero h1, .dhc-hero p, .button-gold, footer")
    .evaluateAll((elements) => elements.map((element) => getComputedStyle(element).fontFamily));
  for (const family of homeFamilies) {
    expect(family).toBe('"Playfair Display"');
  }
  await page.goto("/book");
  const formFamilies = await page.locator("input, textarea, select, button, label")
    .evaluateAll((elements) => elements.map((element) => getComputedStyle(element).fontFamily));
  for (const family of formFamilies) {
    expect(family).toBe('"Playfair Display"');
  }
});


test("scroll-reveal service cards become visible when they enter the viewport", async ({ page }) => {
  await page.goto("/");
  const firstService = page.locator(".dhc-service").first();
  await firstService.scrollIntoViewIfNeeded();
  await expect.poll(
    () => firstService.evaluate((element) => Number(getComputedStyle(element).opacity)),
    { message: "service card should reveal on scroll", timeout: 5_000 },
  ).toBe(1);
});


test("published category portfolio cards load their production imagery", async ({ page }) => {
  await page.goto("/works");
  const categories = page.locator(".source-category-grid .source-category-card");
  await expect(categories).toHaveCount(5);
  const count = await categories.count();
  let checkedProjects = 0;
  for (let index = 0; index < count; index += 1) {
    const category = categories.nth(index);
    const label = await category.innerText();
    const expectedCount = Number(label.match(/(\d+) films/i)?.[1] ?? 0);
    if (expectedCount === 0) continue;
    const href = await category.getAttribute("href");
    expect(href).toBeTruthy();
    await page.goto(href!);
    const cards = page.locator(".source-work-grid .source-work-card");
    await expect(cards).toHaveCount(expectedCount);
    const images = cards.locator("img");
    for (let imageIndex = 0; imageIndex < await images.count(); imageIndex += 1) {
      const image = images.nth(imageIndex);
      await image.scrollIntoViewIfNeeded();
      await expect.poll(
        () => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0),
        { message: `portfolio image in category ${index + 1} should load`, timeout: 15_000 },
      ).toBe(true);
    }
    checkedProjects += expectedCount;
    await page.goto("/works");
  }
  expect(checkedProjects).toBeGreaterThan(0);
});


test("all cinematic homepage video backdrops load metadata for muted inline playback", async ({ page }) => {
  await page.goto("/");
  const videos = page.locator("main video");
  const count = await videos.count();
  expect(count).toBeGreaterThanOrEqual(4);
  for (let index = 0; index < count; index += 1) {
    const video = videos.nth(index);
    await expect(video).toHaveAttribute("autoplay", "");
    await expect(video).toHaveAttribute("muted", "");
    await expect(video).toHaveAttribute("playsinline", "");
    await expect.poll(
      () => video.evaluate((element: HTMLVideoElement) => element.readyState >= 1 && element.videoWidth > 0),
      { message: `homepage video ${index + 1} should load metadata and a video frame`, timeout: 20_000 },
    ).toBe(true);
  }
});


test("mobile navigation is keyboard-operable with a visible focus indicator", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  const toggle = page.getByRole("button", { name: "Toggle navigation" });
  await expect(toggle).toBeFocused();
  const outlineWidth = await toggle.evaluate((element) => getComputedStyle(element).outlineWidth);
  expect(outlineWidth).toBe("2px");
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
});

test("Book Now remains readable on hover and has no arrow glyph", async ({ page }) => {
  await page.goto("/");
  const bookNow = page.getByRole("link", { name: "Book Now" }).first();
  await bookNow.hover();
  const styles = await bookNow.evaluate((element) => ({
    color: getComputedStyle(element).color,
    visibility: getComputedStyle(element).visibility,
    opacity: getComputedStyle(element).opacity,
    text: element.textContent ?? "",
  }));
  expect(styles.visibility).toBe("visible");
  expect(Number(styles.opacity)).toBeGreaterThan(0.9);
  expect(styles.color).not.toBe("rgba(0, 0, 0, 0)");
  expect(styles.text).not.toMatch(/[→➜➝➤]/);
});


test("desktop primary navigation links target the correct routes", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const nav = page.locator(".dhc-nav");
  for (const [label, href] of [
    ["About", "/about"],
    ["Production", "/production"],
    ["Equipment", "/rental"],
    ["Our Work", "/works"],
    ["Contact", "/contact"],
    ["Book Now", "/book"],
  ]) {
    await expect(nav.getByRole("link", { name: label, exact: true }).first()).toHaveAttribute("href", href);
  }
});

test("email fields reject malformed addresses with native validation", async ({ page }) => {
  await page.goto("/contact");
  const email = page.getByRole("textbox", { name: "Email address" });
  await email.fill("not-an-email");
  expect(await email.evaluate((element: HTMLInputElement) => element.validity.typeMismatch)).toBe(true);
  await email.fill("client@example.com");
  expect(await email.evaluate((element: HTMLInputElement) => element.validity.typeMismatch)).toBe(false);
});


test("mobile header brand name and descriptor remain readable", async ({ page }) => {
  for (const width of [320, 360, 390, 430]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/");
    const brand = page.locator(".dhc-nav .brand");
    const menu = page.getByRole("button", { name: "Toggle navigation" });
    const geometry = await brand.evaluate((element) => {
      const menu = document.querySelector(".dhc-nav .mobile-menu")!;
      const name = element.querySelector(".brand-name")!;
      const descriptor = name.querySelector("small")!;
      const brandRect = element.getBoundingClientRect();
      const menuRect = menu.getBoundingClientRect();
      return {
        nameSize: Number.parseFloat(getComputedStyle(name).fontSize),
        descriptorSize: Number.parseFloat(getComputedStyle(descriptor).fontSize),
        brandRight: brandRect.right,
        menuLeft: menuRect.left,
        menuWidth: menuRect.width,
      };
    });
    expect(geometry.nameSize, `brand name at ${width}px`).toBeGreaterThanOrEqual(12);
    expect(geometry.descriptorSize, `brand descriptor at ${width}px`).toBeGreaterThanOrEqual(10);
    expect(geometry.menuWidth).toBeLessThanOrEqual(56);
    expect(geometry.brandRight, `brand/menu collision at ${width}px`).toBeLessThanOrEqual(geometry.menuLeft - 6);
    await expect(menu).toBeVisible();
  }
});


test("all public routes are free of visible placeholder copy and placeholder alt text", async ({ page }) => {
  for (const route of routes) {
    await page.goto(route);
    await expect(page.getByText(/placeholder/i)).toHaveCount(0);
    const placeholderAlt = page.locator('img[alt*="placeholder" i]');
    await expect(placeholderAlt).toHaveCount(0);
  }
});


test("contact page production still loads instead of a placeholder block", async ({ page }) => {
  await page.goto("/contact");
  const image = page.getByAltText("Film production crew working on set");
  await image.scrollIntoViewIfNeeded();
  await expect.poll(
    () => image.evaluate((element: HTMLImageElement) => element.complete && element.naturalWidth > 0),
    { message: "contact production image should load", timeout: 15_000 },
  ).toBe(true);
});
