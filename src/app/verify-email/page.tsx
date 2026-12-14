"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { FitrootLogo } from "@/components/ui/logo";
import { Card } from "@/components/ui/card";

function VerifyEmailInner() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [message, setMessage] = useState("Verifying email...");

  useEffect(() => {
    if (!token) {
      setStatus("error");
      setMessage("Missing verification token.");
      return;
    }

    fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token }),
    })
      .then(async (res) => {
        const data = (await res.json()) as { message?: string; error?: string };
        if (res.ok) {
          setStatus("ok");
          setMessage(data.message || "Email verified.");
        } else {
          setStatus("error");
          setMessage(data.error || "Invalid or expired link.");
        }
      })
      .catch(() => {
        setStatus("error");
        setMessage("Unable to verify right now.");
      });
  }, [token]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F9F5] px-4 py-12">
      <div className="w-full max-w-md space-y-6">
        <div className="flex justify-center">
          <FitrootLogo />
        </div>
        <Card className="p-8 text-center">
          {status === "ok" ? (
            <CheckCircle2 className="mx-auto h-12 w-12 text-[#123D2C]" />
          ) : status === "error" ? (
            <AlertCircle className="mx-auto h-12 w-12 text-red-600" />
          ) : (
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#123D2C] border-t-transparent" />
          )}
          <h1 className="mt-4 font-display text-xl font-bold text-[#123D2C]">
            {message}
          </h1>
          <div className="mt-6">
            <Link
              href="/dashboard"
              className="inline-flex h-11 items-center justify-center rounded-xl bg-[#123D2C] px-6 text-sm font-semibold text-white"
            >
              Go to Dashboard
            </Link>
          </div>
        </Card>
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F9F5]" />}>
      <VerifyEmailInner />
    </Suspense>
  );
}
