import { expect, test, type Page } from "@playwright/test";

async function login(page: Page, email: string, password = "password123") {
  const succeeds = password === "password123";
  await page.goto("/login");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Log in" }).click();
  if (succeeds) await expect(page.getByRole("button", { name: "Log out" })).toBeVisible();
}

async function logout(page: Page) {
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page.getByRole("link", { name: "Log in", exact: true })).toBeVisible();
}

test("customer shops, admin manages stock and fulfils the order", async ({ page, context }) => {
  const email = `shopper-${Date.now()}@example.com`;
  const sku = `E2E-${Date.now()}`;
  const productName = `E2E Gadget ${Date.now()}`;

  // --- Customer: register, search, filter, add to cart, edit quantity, check out ---
  await page.goto("/register");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel(/^Password/).fill("password123");
  await page.getByRole("button", { name: "Register" }).click();
  await expect(page.getByText(email)).toBeVisible();

  // The session token lives in an HttpOnly cookie, never in script-accessible storage.
  const cookie = (await context.cookies()).find((c) => c.name === "minishop_session");
  expect(cookie?.httpOnly).toBe(true);
  expect(await page.evaluate(() => document.cookie)).not.toContain("minishop_session");
  expect(await page.evaluate(() => JSON.stringify({ ...localStorage }))).not.toContain("ey");

  await page.getByRole("link", { name: "Books" }).click();
  await expect(page.getByRole("heading", { name: "Rails in Practice" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Wireless Mouse" })).toHaveCount(0);

  await page.getByRole("link", { name: "All" }).click();
  await page.getByLabel("Search").fill("keyboard");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByRole("heading", { name: "Mechanical Keyboard" })).toBeVisible();

  await page.getByRole("link", { name: "Mechanical Keyboard" }).click();
  await expect(page.getByText("$89.99")).toBeVisible();
  await page.getByRole("button", { name: "Add to cart" }).click();
  await expect(page.getByText("Added to your cart")).toBeVisible();

  await page.getByRole("link", { name: "Cart" }).click();
  const row = page.getByRole("row", { name: /Mechanical Keyboard/ });
  await row.getByLabel(/Quantity for/).fill("2");
  await row.getByRole("button", { name: "Update" }).click();
  await expect(page.getByRole("row", { name: /Total/ })).toContainText("$179.98");

  await page.getByRole("button", { name: /Place order/ }).click();
  await expect(page.getByText("Order placed")).toBeVisible();
  await expect(page.getByRole("heading", { name: /Order #\d+/ })).toContainText("placed");
  const orderUrl = page.url();

  await page.getByRole("link", { name: "My orders", exact: true }).click();
  await expect(page.getByRole("link", { name: /#\d+/ }).first()).toBeVisible();

  // Customers cannot reach administration.
  await page.goto("/admin");
  await expect(page.getByText("Administrator access required")).toBeVisible();
  await logout(page);

  // --- Admin: create a product with opening stock, receive and withdraw, ship the order ---
  await login(page, "admin@example.com");
  await page.getByRole("link", { name: "Admin" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();

  await page.getByRole("link", { name: "Products" }).click();
  await page.getByRole("link", { name: "New product" }).click();
  await page.getByLabel("SKU").fill(sku);
  await page.getByLabel("Name").fill(productName);
  await page.getByLabel("Price (USD)").fill("19.99");
  await page.getByLabel("Opening stock").fill("3");
  await page.getByRole("button", { name: "Create product" }).click();
  await expect(page.getByText("Product created")).toBeVisible();

  await page.getByRole("link", { name: productName }).click();
  await page.getByLabel("Movement type").selectOption("receipt");
  await page.getByLabel("Quantity").fill("7");
  await page.getByRole("button", { name: "Record" }).click();
  await expect(page.getByRole("heading", { name: "Stock: 10 units" })).toBeVisible();

  await page.getByLabel("Movement type").selectOption("withdrawal");
  await page.getByLabel("Quantity").fill("11");
  await page.getByRole("button", { name: "Record" }).click();
  await expect(page.getByText(/Insufficient stock/)).toBeVisible();
  await expect(page.getByRole("heading", { name: "Stock: 10 units" })).toBeVisible();
  await expect(page.getByRole("row", { name: /receipt/i })).toHaveCount(2);

  await page.goto(orderUrl.replace("/orders/", "/admin/orders/"));
  await expect(page.getByText(email)).toBeVisible();
  await page.getByLabel(/Status of order/).selectOption("shipped");
  await page.getByRole("button", { name: "Update" }).click();
  await expect(page.getByText("Order status updated")).toBeVisible();
  await logout(page);

  // --- Customer sees the new status ---
  await login(page, email);
  await page.goto(orderUrl);
  await expect(page.getByRole("heading", { name: /Order #\d+/ })).toContainText("shipped");
});

test("invalid credentials show an error and anonymous users are sent to log in", async ({ page }) => {
  await login(page, "customer@example.com", "wrong-password");
  await expect(page.locator(".flash.error")).toContainText("Invalid email address or password");

  await page.goto("/cart");
  await expect(page).toHaveURL(/\/login/);
});
