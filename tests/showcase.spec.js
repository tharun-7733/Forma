import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
test("browse the seeded gallery on desktop and mobile", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 940 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const open = page.getByRole("button", { name: "Open Sonora" });
  await expect(open).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
  if (process.env.CAPTURE)
    await page.screenshot({ path: "docs/explore.png", fullPage: true });
  await page.getByRole("searchbox").fill("Web Audio");
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByRole("searchbox").clear();
  await page.getByRole("searchbox").blur();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(open).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    390,
  );
  if (process.env.CAPTURE) await page.screenshot({ path: "docs/mobile.png" });
  await page.getByLabel("Filter by category").selectOption("AI");
  await expect(page.getByLabel("Open Solstice")).toBeVisible();
  await expect(open).toHaveCount(0);
  await page.getByLabel("Filter by category").selectOption("All");
  await page.setViewportSize({ width: 1280, height: 900 });
  await open.click();
  await expect(page.getByRole("dialog")).toContainText("WAV");
  if (process.env.CAPTURE) await page.screenshot({ path: "docs/detail.png" });
});
test("sign up, edit profile, publish, react, comment, edit and remove", async ({
  page,
}) => {
  await page.goto("/");
  const dialog = page.getByRole("dialog");
  const button = (name) =>
    dialog.getByRole("button", { name, exact: true }).click();
  await page.getByRole("button", { name: "Sign in" }).click();
  await button("New here? Create an account");
  await page.getByLabel("Display name").fill("Test Developer");
  await page.getByLabel("Email").fill(randomUUID() + "@example.invalid");
  await page.getByLabel("Password").fill(randomUUID());
  await button("Create account");
  await page.getByLabel("My profile").click();
  await page.getByText("Edit profile").click();
  await page.getByLabel("Bio").fill("Testing Forma");
  await button("Save profile");
  await expect(page.getByText("Testing Forma")).toBeVisible();
  await page.getByText("Publish project", { exact: true }).click();
  await page.getByLabel("Project name").fill("Test studio");
  await page.getByLabel("Description").fill("An example project description");
  await page.getByLabel("Technologies").fill("React,Express");
  await page
    .getByLabel("Custom thumbnail")
    .setInputFiles("public/sculpture.png");
  await expect(dialog.getByAltText("Test studio thumbnail")).toBeVisible();
  await page
    .getByLabel("GitHub repository")
    .fill("https://github.com/tharun-7733/Forma.git");
  await page.getByLabel("Live demo URL").fill("https://example.com/");
  await button("Publish project");
  await expect(dialog.getByText("View on GitHub")).toHaveAttribute(
    "href",
    "https://github.com/tharun-7733/Forma",
  );
  await expect(dialog.getByText("Live demo", { exact: true })).toHaveAttribute(
    "href",
    "https://example.com/",
  );
  await expect(page.locator("article .custom img")).toHaveJSProperty(
    "naturalWidth",
    960,
  );

  await button("Give kudos");
  await expect(dialog.getByLabel("Remove kudos")).toBeVisible();
  await page.getByRole("textbox", { name: "Comment" }).fill("Test feedback");
  await button("Post comment");
  await expect(dialog.getByText("Test feedback")).toBeVisible();
  await button("Edit project");
  await page.getByLabel("Project name").fill("Updated studio");
  await button("Save changes");
  await expect(
    dialog.getByRole("heading", { name: "Updated studio" }),
  ).toBeVisible();
  await expect(dialog.getByAltText("Updated studio thumbnail")).toBeVisible();
  await button("Edit project");
  await expect(page.getByLabel("GitHub repository")).toHaveValue(
    "https://github.com/tharun-7733/Forma",
  );
  await page.getByLabel("GitHub repository").clear();
  await button("mint cover");
  await button("Save changes");
  await expect(dialog.locator(".cover.mint")).toBeVisible();
  await expect(dialog.getByText("View on GitHub")).toHaveCount(0);
  await expect(dialog.getByText("Live demo", { exact: true })).toBeVisible();
  await button("Delete project");
  await button("Confirm deletion");
  await expect(page.getByText("No projects here yet")).toBeVisible();
  await page.getByText("Sign out").click();
  await expect(page.getByText("Sign in")).toBeVisible();
});

test("bookmark, revisit, change layout and use keyboard search", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Forma/);
  await page.getByRole("button", { name: "Save Sonora", exact: true }).click();
  await page.reload();
  await page.getByRole("button", { name: "Saved", exact: true }).click();
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByLabel("List view").click();
  await expect(page.locator(".grid.list")).toBeVisible();
  await page.getByRole("button", { name: "Unsave Sonora" }).click();
  await expect(page.getByText("No saved projects yet")).toBeVisible();
  await page.getByText("Explore projects", { exact: true }).click();
  await page.keyboard.press("/");
  await expect(page.getByRole("searchbox")).toBeFocused();
  await page.keyboard.type("nonexistent123");
  await page.getByText("Clear filters").click();
  await page.getByLabel("Search for Web Audio").click();
  await expect(page.locator("article")).toHaveCount(1);
});

test("reduced motion, manual rotation and animation controls", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const canvas = page.locator(".scene canvas");
  const still = page.getByAltText("Iridescent knot");
  await expect(canvas.or(still)).toBeVisible();
  if (await still.isVisible()) {
    await expect(still).toHaveJSProperty("complete", true);
    return;
  }
  await expect(page.getByLabel("Play animation")).toBeVisible();
  await canvas.focus();
  const before = await canvas.screenshot();
  await page.keyboard.press("ArrowRight");
  expect(before.equals(await canvas.screenshot())).toBeFalsy();
  await page.getByLabel("Play animation").click();
  await page.getByLabel("Pause animation").click();
  await expect(page.getByLabel("Play animation")).toBeVisible();
});
test("no horizontal overflow in the gallery, list and project dialog", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByLabel("Open Sonora")).toBeVisible();
  const checkWidths = async () => {
    for (const width of [
      320, 361, 390, 621, 740, 751, 800, 901, 1031, 1190, 1440,
    ]) {
      await page.setViewportSize({ width, height: 820 });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      );
      expect.soft(overflow, "page at " + width).toBe(0);
    }
  };
  await checkWidths();
  await page.getByLabel("List view").click();
  await checkWidths();
  await page.setViewportSize({ width: 320, height: 710 });
  await page.getByLabel("Open Sonora").click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(
    await page
      .getByRole("dialog")
      .evaluate((d) => d.scrollWidth - d.clientWidth),
  ).toBe(0);
});

test("the gallery works without WebGL", async ({ page }) => {
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === "webgl" ? null : getContext.call(this, type, ...args);
    };
  });
  await page.goto("/");
  const image = page.getByAltText("Iridescent knot");
  await expect(image).toBeVisible();
  await expect
    .poll(() => image.evaluate((el) => el.naturalWidth))
    .toBeGreaterThan(0);
  await page.getByRole("button", { name: "Productivity", exact: true }).click();
  await expect(page.locator("article")).toHaveCount(1);
  await page.getByLabel("Open Sonora").click();
  await expect(page.getByRole("dialog")).toBeVisible();
});
