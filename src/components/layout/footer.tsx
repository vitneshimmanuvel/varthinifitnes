import Link from "next/link";
import { Mail, MapPin, Phone, Instagram, Youtube, Linkedin } from "lucide-react";
import { FitrootLogo } from "@/components/ui/logo";

export function Footer() {
  return (
    <footer className="border-t border-[#1D4E3A] bg-[#123D2C] pb-20 text-[#E6EFE9] md:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="space-y-4">
            <FitrootLogo inverted />
            <p className="text-sm font-medium text-[#B7F36B]">
              Fitness that fits your life.
            </p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="FITROOT Instagram"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white transition-colors hover:bg-[#B7F36B] hover:text-[#123D2C]"
              >
                <Instagram className="h-4 w-4" />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="FITROOT YouTube"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white transition-colors hover:bg-[#B7F36B] hover:text-[#123D2C]"
              >
                <Youtube className="h-4 w-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="FITROOT LinkedIn"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white transition-colors hover:bg-[#B7F36B] hover:text-[#123D2C]"
              >
                <Linkedin className="h-4 w-4" />
              </a>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Platform
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#CBE0D3]">
              <li>
                <Link href="/workouts" className="hover:text-[#B7F36B]">
                  Workouts
                </Link>
              </li>
              <li>
                <Link href="/community" className="hover:text-[#B7F36B]">
                  Community Events
                </Link>
              </li>
              <li>
                <Link href="/nutrition" className="hover:text-[#B7F36B]">
                  Nutrition Education
                </Link>
              </li>
              <li>
                <Link href="/membership" className="hover:text-[#B7F36B]">
                  Membership Plans
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Account & Legal
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#CBE0D3]">
              <li>
                <Link href="/dashboard" className="hover:text-[#B7F36B]">
                  Member Dashboard
                </Link>
              </li>
              <li>
                <Link href="/login" className="hover:text-[#B7F36B]">
                  Login
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-[#B7F36B]">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-[#B7F36B]">
                  Terms of Service
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white">
              Contact
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#CBE0D3]">
              <li className="flex items-start gap-2.5">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-[#B7F36B]" />
                <a href="mailto:support@fitroot.in" className="hover:text-white">
                  support@fitroot.in
                </a>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#B7F36B]" />
                <span>+91 80 4123 7890</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#B7F36B]" />
                <span>4th Block, Koramangala, Bengaluru 560034</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-6 text-xs text-[#A8C4B4] sm:flex-row">
          <p>© {new Date().getFullYear()} FITROOT Wellness Technologies Pvt. Ltd.</p>
          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-white">
              Privacy Policy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
