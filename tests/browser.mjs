import { chromium } from "playwright-core";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const fixture = process.env.FIXTURE;
assert(
  fixture?.startsWith("/tmp/control-test.") &&
    process.env.DB_HOST === fixture.slice(0, -8),
);
const require = createRequire(fixture + "/package.json");
const { Pool } = require("pg"),
  jwt = require("jsonwebtoken");
const db = new Pool({
  host: process.env.DB_HOST,
  database: "postgres",
  user: process.env.DB_USER,
});
const base = "http://127.0.0.1:15492",
  backend = process.env.CRM_API_URL;
const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM || "/usr/bin/chromium",
  headless: true,
});
const context = await browser.newContext({
  viewport: { width: 1360, height: 900 },
});
const p = await context.newPage();
p.setDefaultTimeout(6500);
const errors = [];
p.on("pageerror", (e) => errors.push(e.message));
const click = (name) => p.getByRole("button", { name, exact: true }).click();
const fill = (name, value) => p.locator('[name="' + name + '"]').fill(value);
const visible = (text) => p.getByText(text, { exact: false }).first().waitFor();
const goto = (path) => p.goto(base + path, { waitUntil: "networkidle" });
const confirm = () => click("Confirm");
async function login(password = "Fixture123!", email = "control@example.test") {
  await fill("email", email);
  await fill("password", password);
  await click("Sign in");
  await p.waitForURL("**/dashboard");
  await visible("Welcome back,");
}
try {
  const preflight = await fetch(backend + "/api/admin/login", {
    method: "OPTIONS",
    headers: {
      Origin: "http://localhost:3002",
      "Access-Control-Request-Method": "POST",
      "Access-Control-Request-Headers": "content-type",
    },
  });
  assert.equal(preflight.status, 403);
  assert.equal((await fetch(base + "/api/admin/me")).status, 403);
  assert.equal(
    (
      await fetch(base + "/api/admin/logout", {
        method: "POST",
        headers: {
          Origin: "http://localhost:3001",
          "X-Control-Center": "admin",
        },
      })
    ).status,
    403,
  );
  await goto("/organizations");
  assert(p.url().endsWith("/login"));

  await fill("email", "control@example.test");
  await fill("password", "wrong");
  await click("Sign in");
  await visible("Invalid email or password");
  await login();
  await visible("No organizations yet");
  await p.route(
    "**/api/admin/organization/all",
    async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 450));
      await route.fulfill({ status: 503, json: { message: "Unavailable" } });
    },
    { times: 1 },
  );
  await click("Refresh dashboard");
  await p.locator('[aria-busy="true"]').waitFor();
  await visible("The CRM service is unavailable");
  await click("Refresh dashboard");
  await visible("No organizations yet");
  const adminCookie = (await context.cookies()).find(
    (c) => c.name === "__Host-crm-control",
  );
  assert(
    adminCookie?.httpOnly &&
      adminCookie.secure &&
      adminCookie.sameSite === "Strict",
  );
  assert(!(await p.evaluate(() => document.cookie.includes("crm-control"))));
  console.log(
    "PASS preflight, origin checks, protected URL, invalid and valid login, cookie flags, empty dashboard",
  );
  await click("Toggle sidebar");
  await click("Switch theme");
  await p.waitForTimeout(300);
  assert.equal(
    await p
      .locator("aside")
      .first()
      .evaluate((e) => e.offsetWidth),
    72,
  );
  await p.reload({ waitUntil: "networkidle" });
  assert(await p.locator("html.dark").count());
  await click("Switch theme");
  await click("Toggle sidebar");
  await p.getByText("New organization").click();
  await fill("name", "Isolated Systems");
  await fill("email", "team@example.test");
  await click("Create organization");
  await visible("Account access");
  const detail = p.url();
  const id = detail.split("/").at(-1);
  await db.query(
    "INSERT INTO organization_update_requests(organization_id, requested_data) VALUES ($1,$2)",
    [id, { legal_name: "Isolated Example Ltd" }],
  );
  await p.reload({ waitUntil: "networkidle" });
  await click("Approve changes");
  await confirm();
  await visible("accepted");
  assert.equal(
    (await db.query("SELECT legal_name FROM organizations WHERE id=$1", [id]))
      .rows[0].legal_name,
    "Isolated Example Ltd",
  );
  for (const status of ["suspended", "inactive", "active"]) {
    await p.locator("select").selectOption(status);
    await click("Change status");
    await confirm();
    await p.locator("dialog").waitFor({ state: "detached" });
    await visible("Account access");
    assert.equal(
      (await db.query("SELECT status FROM organizations WHERE id=$1", [id]))
        .rows[0].status,
      status,
    );
  }
  await p.getByText("Create administrator").click();
  await fill("name", "Fixture User");
  await fill("email", "org@example.test");
  await fill("password_hash", "Example2!");
  await click("Create administrator");
  await confirm();
  await visible("was created as an organization admin");
  console.log(
    "PASS creation, details, update approval, all three access states, admin provisioning",
  );
  const user = (
    await db.query(
      "UPDATE users SET email_verified=true RETURNING id,session_version",
    )
  ).rows[0];
  const regular = jwt.sign(
    { id: user.id, type: "organization_user", version: user.session_version },
    process.env.JWT_SECRET,
    { expiresIn: "1h" },
  );
  assert.equal(
    (
      await fetch(backend + "/api/user/me", {
        headers: { Authorization: "Bearer " + regular },
      })
    ).status,
    200,
  );
  assert.equal(
    (
      await fetch(backend + "/api/admin/me", {
        headers: { Authorization: "Bearer " + regular },
      })
    ).status,
    403,
  );
  const other = await browser.newContext();
  const tab = await other.newPage();
  for (const value of [
    regular,
    jwt.sign({ type: "super_admin" }, process.env.JWT_SECRET, {
      expiresIn: -1,
    }),
  ]) {
    await other.addCookies([{ ...adminCookie, value }]);
    await tab.goto(base + "/dashboard");
    await tab.waitForURL("**/login");
  }
  await other.close();
  await db.query(
    "INSERT INTO organizations(name,slug,status,created_at) SELECT 'Company '||i,'company-'||i,(ARRAY['active','inactive','suspended'])[1+i%3],now()-i*interval '10 days' FROM generate_series(1,16) i",
  );
  await goto("/dashboard");
  await visible("Registration");
  await p.waitForTimeout(500);
  assert((await p.locator(".recharts-surface").count()) >= 2);
  await goto("/organizations");
  await click("Next page");
  await visible("Company 16");
  await p.getByPlaceholder("Search name, email, GSTIN…").fill("Isolated");
  await visible("1 records");
  await p.setViewportSize({ width: 390, height: 844 });
  for (const path of [
    "/dashboard",
    "/organizations",
    "/users",
    "/profile",
    "/settings",
  ]) {
    await goto(path);
    assert(
      await p.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
      path,
    );
  }
  await click("Open navigation");
  await click("Close navigation");
  await p.setViewportSize({ width: 1360, height: 900 });
  console.log(
    "PASS role isolation, expired JWT, charts, filtering, pagination, themes, mobile and desktop navigation",
  );
  await goto("/profile");
  await fill("email", "updated@example.test");
  await fill("password", "Fixture123!");
  await click("Update email");
  await confirm();
  await p
    .locator("section b")
    .filter({ hasText: "updated@example.test" })
    .waitFor();
  await goto("/settings");
  await fill("old_password", "Fixture123!");
  await fill("new_password", "Updated1!");
  await fill("confirm", "Updated1!");
  await click("Update password");
  await confirm();
  await p.waitForURL("**/login");
  await login("Updated1!", "updated@example.test");
  await click("Account menu");
  await click("Sign out");
  await click("Confirm sign out");
  await p.waitForURL("**/login");
  assert(!(await context.cookies()).some((c) => c.name === adminCookie.name));
  await goto("/reset");
  await p.locator("input[type=email]").fill("updated@example.test");
  await click("Send code");
  await visible("Check your inbox");
  await fill("otp", readFileSync(fixture + "/otp", "utf8"));
  const verify = p.waitForResponse((r) => r.url().endsWith("verify-otp"));
  await click("Verify code");
  assert(!("reset_token" in (await (await verify).json())));
  await fill("password", "Recovered2!");
  await fill("confirm", "Recovered2!");
  await click("Reset password");
  await p.waitForURL("**/login");
  await login("Recovered2!", "updated@example.test");
  await db.query("UPDATE super_admins SET session_version=session_version+1");
  await click("Refresh dashboard");
  await p.waitForURL("**/login");
  assert.deepEqual(errors, []);
  console.log(
    "PASS profile, password change, logout, OTP recovery, session revocation and browser error check",
  );
} catch (e) {
  console.error(
    p.url(),
    await p
      .getByRole("alert")
      .allTextContents()
      .catch(() => []),
    errors,
  );
  throw e;
} finally {
  await db.end();
  await browser.close();
}
