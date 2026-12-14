"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { FitrootLogo } from "@/components/ui/logo";
import { Button } from "@/components/ui/button";
import { Card, Input } from "@/components/ui/card";

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [devVerifyUrl, setDevVerifyUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });
      const data = (await res.json()) as {
        error?: string;
        devVerificationUrl?: string;
      };
      if (!res.ok) {
        setError(data.error || "Unable to register.");
        return;
      }
      if (data.devVerificationUrl) {
        setDevVerifyUrl(data.devVerificationUrl);
      } else {
        router.push("/dashboard");
        router.refresh();
      }
    } catch {
      setError("Network error. Please try again.");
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
            Create account
          </h1>

          {devVerifyUrl ? (
            <div className="mt-6 space-y-4">
              <div className="flex items-start gap-3 rounded-xl border border-[#B7F36B] bg-[#F2F7F4] p-4 text-sm text-[#123D2C]">
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" />
                <div className="space-y-2">
                  <p className="font-semibold">Account created.</p>
                  <Link
                    href={devVerifyUrl}
                    className="inline-block font-semibold underline"
                  >
                    Verify email now
                  </Link>
                </div>
              </div>
              <Button
                type="button"
                className="w-full"
                onClick={() => {
                  router.push("/dashboard");
                  router.refresh();
                }}
              >
                Continue to Dashboard
              </Button>
            </div>
          ) : (
            <>
              {error ? (
                <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
                  {error}
                </div>
              ) : null}

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-[#17211B]">
                    Full name
                  </label>
                  <Input
                    id="name"
                    required
                    autoComplete="name"
                    placeholder="Arjun Nair"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-[#17211B]">
                    Email
                  </label>
                  <Input
                    id="email"
                    type="email"
                    required
                    autoComplete="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>

                <div>
                  <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-[#17211B]">
                    Password
                  </label>
                  <Input
                    id="password"
                    type="password"
                    required
                    minLength={8}
                    autoComplete="new-password"
                    placeholder="Min 8 chars, A-Z, a-z, 0-9"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>

                <Button type="submit" loading={loading} className="w-full">
                  Get Started
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </form>

              <p className="mt-6 text-center text-sm text-[#5A675F]">
                Already have an account?{" "}
                <Link href="/login" className="font-semibold text-[#123D2C] hover:underline">
                  Sign in
                </Link>
              </p>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
