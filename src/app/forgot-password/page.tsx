"use client";

import Link from "next/link";
import { useState } from "react";
import { FitrootLogo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Card, Input } from "@/components/ui/card";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [devResetUrl, setDevResetUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = (await res.json()) as {
        message?: string;
        error?: string;
        devResetUrl?: string;
      };
      if (!res.ok) {
        setError(data.error || "Unable to send reset link.");
        return;
      }
      setMessage(data.message || "Reset link issued.");
      if (data.devResetUrl) setDevResetUrl(data.devResetUrl);
    } catch {
      setError("Network error.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F9F5] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <FitrootLogo />
        </div>

        <Card className="p-6 sm:p-8">
          <h1 className="font-display text-2xl font-bold text-[#123D2C]">
            Reset password
          </h1>

          {error ? (
            <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          ) : null}

          {message ? (
            <div className="mt-4 space-y-2 rounded-xl border border-[#B7F36B] bg-[#F2F7F4] px-4 py-3 text-sm text-[#123D2C]">
              <p>{message}</p>
              {devResetUrl ? (
                <Link href={devResetUrl} className="inline-block font-semibold underline">
                  Open reset link
                </Link>
              ) : null}
            </div>
          ) : null}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[#17211B]">
                Email
              </label>
              <Input
                id="email"
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <Button type="submit" loading={loading} className="w-full">
              Send reset link
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-[#5A675F]">
            <Link href="/login" className="font-semibold text-[#123D2C] hover:underline">
              Back to Sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}
