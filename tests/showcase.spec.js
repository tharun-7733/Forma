import { test, expect } from "@playwright/test";
import { randomUUID } from "node:crypto";
test("browse the seeded gallery on desktop and mobile", async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 940 });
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
  await page.getByLabel("Bio").fill("Testing KudosDev");
  await button("Save profile");
  await expect(page.getByText("Testing KudosDev")).toBeVisible();
  await page.getByText("Publish project", { exact: true }).click();
  await page.getByLabel("Project name").fill("Test studio");
  await page.getByLabel("Description").fill("An example project description");
  await page.getByLabel("Technologies").fill("React,Express");
  await button("Publish project");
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
  await button("Delete project");
  await button("Confirm deletion");
  await expect(page.getByText("No projects here yet")).toBeVisible();
  await page.getByText("Sign out").click();
  await expect(page.getByText("Sign in")).toBeVisible();
});
