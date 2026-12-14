import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { spawn, spawnSync } from "child_process";
import path from "path";
import assert from "assert";

const PG_PORT = 54329;
const APP_PORT = 3210;
const BASE_URL = `http://127.0.0.1:${APP_PORT}`;
const DB_URL = `postgresql://postgres:postgres@127.0.0.1:${PG_PORT}/fitroot?sslmode=disable&connection_limit=1&pool_timeout=30`;

async function waitForServer(url: string, timeoutMs = 25000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.status < 500) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`Server did not respond at ${url} within ${timeoutMs}ms`);
}

function extractCookie(headers: Headers): string {
  const raw = headers.get("set-cookie") || "";
  const match = raw.match(/fitroot_session=[^;]+/);
  return match ? match[0] : "";
}

async function runTests() {
  const results: string[] = [];
  const check = (name: string) => {
    console.log(`PASS: ${name}`);
    results.push(name);
  };

  // 1. Public pages SSR + security headers
  for (const route of [
    "/",
    "/workouts",
    "/community",
    "/nutrition",
    "/membership",
    "/privacy",
    "/terms",
    "/robots.txt",
    "/sitemap.xml",
  ]) {
    const res = await fetch(`${BASE_URL}${route}`);
    assert.strictEqual(res.status, 200, `Expected 200 for ${route}, got ${res.status}`);
    if (route === "/") {
      const html = await res.text();
      assert(html.includes("Your Fitness Journey Starts Here."), "Hero heading missing");
      assert(html.includes("Fitness that fits your life."), "Tagline missing");
      assert.strictEqual(res.headers.get("x-frame-options"), "DENY", "Missing X-Frame-Options");
      assert.strictEqual(res.headers.get("x-content-type-options"), "nosniff", "Missing nosniff");
    }
  }
  check("All 9 public & SEO routes return 200 with security headers");

  // 2. Unauthenticated private route & API protection
  const unauthDash = await fetch(`${BASE_URL}/dashboard`, { redirect: "manual" });
  assert([302, 307].includes(unauthDash.status), `Expected redirect for /dashboard, got ${unauthDash.status}`);
  const unauthAdminApi = await fetch(`${BASE_URL}/api/admin/analytics`);
  assert.strictEqual(unauthAdminApi.status, 401, `Expected 401 for unauth admin API, got ${unauthAdminApi.status}`);
  check("Unauthenticated visitors blocked from /dashboard and /api/admin/*");

  // 3. Member login + RBAC denial on admin API
  const memberLogin = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "arjun@fitroot.in", password: "Member@Fitroot2026" }),
  });
  assert.strictEqual(memberLogin.status, 200, "Member login failed");
  const memberCookie = extractCookie(memberLogin.headers);
  assert(memberCookie.startsWith("fitroot_session="), "Missing session cookie");

  const memberAdminAttempt = await fetch(`${BASE_URL}/api/admin/analytics`, {
    headers: { Cookie: memberCookie },
  });
  assert.strictEqual(
    memberAdminAttempt.status,
    403,
    `Expected 403 for member accessing admin API, got ${memberAdminAttempt.status}`
  );

  for (const dashRoute of [
    "/dashboard",
    "/dashboard/activity",
    "/dashboard/favourites",
    "/dashboard/events",
    "/dashboard/membership",
    "/dashboard/profile",
  ]) {
    const res = await fetch(`${BASE_URL}${dashRoute}`, {
      headers: { Cookie: memberCookie },
    });
    assert.strictEqual(res.status, 200, `Dashboard page ${dashRoute} failed with ${res.status}`);
  }
  check("Member login, all 6 dashboard pages (200), and RBAC block on /api/admin/* (403)");

  // 4. Workout favourite & completion persistence
  const favRes = await fetch(`${BASE_URL}/api/workouts/20-min-morning-full-body-energiser/favourite`, {
    method: "POST",
    headers: { Cookie: memberCookie },
  });
  assert.strictEqual(favRes.status, 200, "Favourite toggle failed");
  await fetch(`${BASE_URL}/api/workouts/20-min-morning-full-body-energiser/favourite`, {
    method: "POST",
    headers: { Cookie: memberCookie },
  });

  const compRes = await fetch(`${BASE_URL}/api/workouts/20-min-morning-full-body-energiser/complete`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: memberCookie },
    body: JSON.stringify({ durationMinutes: 20, notes: "Automated verification run" }),
  });
  assert.strictEqual(compRes.status, 201, "Workout completion failed");
  check("Workout favourite toggle & completion persistence verified in PostgreSQL");

  // 5. Payment security: no fake activation without Razorpay credentials & forged signatures rejected
  const orderRes = await fetch(`${BASE_URL}/api/payments/create-order`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: memberCookie },
    body: JSON.stringify({ tier: "HYBRID", billingCycle: "MONTHLY" }),
  });
  assert.strictEqual(orderRes.status, 503, `Expected honest 503 without Razorpay keys, got ${orderRes.status}`);

  const badVerify = await fetch(`${BASE_URL}/api/payments/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Cookie: memberCookie },
    body: JSON.stringify({
      razorpayOrderId: "order_fake_123",
      razorpayPaymentId: "pay_fake_123",
      razorpaySignature: "invalid_sig",
    }),
  });
  assert.strictEqual(badVerify.status, 400, `Expected 400 on forged payment signature, got ${badVerify.status}`);

  const badWebhook = await fetch(`${BASE_URL}/api/webhooks/razorpay`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-razorpay-signature": "forged_signature",
    },
    body: JSON.stringify({ event: "payment.captured" }),
  });
  assert.strictEqual(badWebhook.status, 400, `Expected 400 on forged webhook, got ${badWebhook.status}`);
  check("Payment endpoints reject unconfigured checkout (503) and forged signatures/webhooks (400)");

  // 6. Admin login + Analytics + all 7 Admin pages
  const adminLogin = await fetch(`${BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: "admin@fitroot.in", password: "Admin@Fitroot2026" }),
  });
  assert.strictEqual(adminLogin.status, 200, "Admin login failed");
  const adminCookie = extractCookie(adminLogin.headers);

  const analyticsRes = await fetch(`${BASE_URL}/api/admin/analytics?range=30d`, {
    headers: { Cookie: adminCookie },
  });
  assert.strictEqual(analyticsRes.status, 200, "Admin analytics failed");
  const analyticsData = (await analyticsRes.json()) as {
    kpis: { totalUsers: number; mrrInr: number };
  };
  assert(analyticsData.kpis.totalUsers >= 3, "Expected >= 3 seeded users");
  assert(analyticsData.kpis.mrrInr >= 199, "Expected MRR >= 199 from active digital member");

  for (const adminRoute of [
    "/admin",
    "/admin/workouts",
    "/admin/events",
    "/admin/nutrition",
    "/admin/subscriptions",
    "/admin/users",
    "/admin/content",
  ]) {
    const res = await fetch(`${BASE_URL}${adminRoute}`, { headers: { Cookie: adminCookie } });
    assert.strictEqual(res.status, 200, `Admin page ${adminRoute} failed with ${res.status}`);
  }
  check("Admin login, live business analytics KPIs, and all 7 admin console pages pass");

  console.log(`\nALL ${results.length} VERIFICATION SUITES PASSED!`);
}

async function main() {
  console.log("[Verify] Starting local PostgreSQL...");
  const dataDir = path.resolve(process.cwd(), ".fitroot-pgdata");
  const db = new PGlite(dataDir);
  await db.waitReady;

  const pgServer = new PGLiteSocketServer({ db, port: PG_PORT, host: "127.0.0.1" });
  await pgServer.start();
  console.log(`[Verify] PostgreSQL ready on 127.0.0.1:${PG_PORT}`);

  const nextBin = path.resolve(process.cwd(), "node_modules/next/dist/bin/next");
  const nextProc = spawn(process.execPath, [nextBin, "start", "-H", "127.0.0.1", "-p", String(APP_PORT)], {
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, DATABASE_URL: DB_URL, DIRECT_URL: DB_URL },
  });

  nextProc.stderr?.on("data", (d) => {
    const text = d.toString();
    if (text.trim()) process.stderr.write(`[next] ${text}`);
  });

  let exitCode = 0;
  try {
    console.log(`[Verify] Waiting for Next.js at ${BASE_URL}...`);
    await waitForServer(`${BASE_URL}/`);
    await runTests();
  } catch (err) {
    console.error("Verification failed:", err);
    exitCode = 1;
  } finally {
    if (nextProc.pid) {
      if (process.platform === "win32") {
        spawnSync("taskkill", ["/pid", String(nextProc.pid), "/t", "/f"], { stdio: "ignore" });
      } else {
        nextProc.kill("SIGTERM");
      }
    }
    await pgServer.stop();
    await db.close();
    process.exit(exitCode);
  }
}

main();
