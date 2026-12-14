import crypto from "crypto";
import Razorpay from "razorpay";

export type RazorpayMode = "live" | "demo" | "unconfigured";

export function isRazorpayConfigured(): boolean {
  return Boolean(
    process.env.RAZORPAY_KEY_ID &&
      process.env.RAZORPAY_KEY_SECRET &&
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
  );
}

export function isRazorpayDemoMode(): boolean {
  return !isRazorpayConfigured() && process.env.RAZORPAY_DEMO_MODE === "true";
}

export function getRazorpayPaymentMode(): RazorpayMode {
  if (isRazorpayConfigured()) return "live";
  if (isRazorpayDemoMode()) return "demo";
  return "unconfigured";
}

export function getRazorpayClient(): Razorpay {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new Error(
      "Razorpay credentials are not configured. Set RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET, and NEXT_PUBLIC_RAZORPAY_KEY_ID in your environment."
    );
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret,
  });
}

function getDemoHmacSecret(): string {
  const base = process.env.SESSION_SECRET || "fitroot-demo-razorpay-fallback-secret";
  return crypto.createHash("sha256").update(`${base}:razorpay_demo_v1`).digest("hex");
}

export function createDemoPaymentSignature(orderId: string, paymentId: string): string {
  return crypto
    .createHmac("sha256", getDemoHmacSecret())
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
}

export function verifyRazorpayPaymentSignature(params: {
  orderId: string;
  paymentId: string;
  signature: string;
}): boolean {
  let secret: string | undefined;

  if (isRazorpayConfigured()) {
    secret = process.env.RAZORPAY_KEY_SECRET;
  } else if (isRazorpayDemoMode() && params.orderId.startsWith("order_demo_")) {
    secret = getDemoHmacSecret();
  }

  if (!secret || !params.signature) return false;

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${params.orderId}|${params.paymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const receivedBuf = Buffer.from(params.signature, "utf8");

  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

export function verifyRazorpayWebhookSignature(
  rawBody: string,
  receivedSignature: string
): boolean {
  const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!webhookSecret || !receivedSignature) return false;

  const expected = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  const expectedBuf = Buffer.from(expected, "utf8");
  const receivedBuf = Buffer.from(receivedSignature, "utf8");

  if (expectedBuf.length !== receivedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}
