import Link from "next/link";
import { FitrootLogo } from "@/components/ui/logo";
import { Card } from "@/components/ui/card";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F9F5] px-4">
      <FitrootLogo />
      <Card className="mt-6 w-full max-w-md p-8 text-center">
        <p className="font-display text-4xl font-extrabold text-[#123D2C]">404</p>
        <h1 className="mt-2 font-display text-xl font-bold text-[#17211B]">
          Page not found
        </h1>
        <Link
          href="/"
          className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-[#123D2C] px-6 text-sm font-semibold text-white"
        >
          Back to Home
        </Link>
      </Card>
    </div>
  );
}
