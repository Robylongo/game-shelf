import { test, expect } from "@playwright/test";

test("the built page honors overrides, reloads and changes in system theme", async ({
  page,
}) => {
  await page.route("https://**/*", (route) => route.abort());
  await page.goto("/");
  const body = page.locator("body");
  const light = "rgb(250, 250, 253)";
  const dark = "rgb(20, 21, 30)";
  const choose = (name) =>
    page.getByRole("button", { name, exact: true }).click();
  await choose("Settings");
  await expect(body).toHaveCSS("background-color", light);
  await choose("Dark");
  await expect(body).toHaveCSS("background-color", dark);
  await page.reload();
  await choose("Settings");
  await expect(body).toHaveCSS("background-color", dark);
  await page.emulateMedia({ colorScheme: "dark" });
  await choose("Light");
  await expect(body).toHaveCSS("background-color", light);
  await choose("System");
  await expect(body).toHaveCSS("background-color", dark);
  await page.emulateMedia({ colorScheme: "light" });
  await expect(body).toHaveCSS("background-color", light);
});
