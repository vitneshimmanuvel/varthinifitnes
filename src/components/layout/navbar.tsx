"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Menu,
  X,
  LayoutDashboard,
  ShieldCheck,
  Home,
  Dumbbell,
  Users,
  Salad,
  Crown,
  ArrowUpRight,
} from "lucide-react";
import { FitrootLogo } from "@/components/ui/logo";
import { cn } from "@/lib/utils";

interface NavbarProps {
  user?: {
    id: string;
    name: string;
    role: string;
  } | null;
}

const navLinks = [
  { href: "/", label: "Home", icon: Home },
  { href: "/workouts", label: "Workouts", icon: Dumbbell },
  { href: "/community", label: "Community", icon: Users },
  { href: "/nutrition", label: "Nutrition", icon: Salad },
  { href: "/membership", label: "Membership", icon: Crown },
];

export function Navbar({ user }: NavbarProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const isAdmin = user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-40 transition-all duration-300",
          scrolled
            ? "border-b border-[#D5E0D8] bg-[#F7F9F5]/90 shadow-[0_8px_28px_-18px_rgba(18,61,44,0.22)] backdrop-blur-xl"
            : "border-b border-transparent bg-[#F7F9F5]/80 backdrop-blur-md"
        )}
      >
        <div className="mx-auto flex h-[68px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <FitrootLogo />

          <nav
            className="hidden items-center gap-1 rounded-full border border-[#DDE5DF] bg-white/85 p-1 shadow-[0_1px_2px_rgba(18,61,44,0.04)] md:flex"
            aria-label="Primary"
          >
            {navLinks.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "relative rounded-full px-4 py-1.5 text-sm font-medium transition-colors duration-200",
                    active
                      ? "text-[#123D2C] font-semibold"
                      : "text-[#47564E] hover:text-[#123D2C]"
                  )}
                >
                  {active ? (
                    <motion.span
                      layoutId="fitroot-nav-pill"
                      transition={{ type: "spring", stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-full bg-[#E6EFE9]"
                    />
                  ) : null}
                  <span className="relative z-10">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-2.5 md:flex">
            {user ? (
              <>
                {isAdmin ? (
                  <Link
                    href="/admin"
                    className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#CBD6CE] bg-white px-4 text-sm font-semibold text-[#123D2C] transition-all hover:border-[#123D2C] hover:bg-[#E6EFE9]"
                  >
                    <ShieldCheck className="h-4 w-4" />
                    Admin
                  </Link>
                ) : null}
                <Link
                  href="/dashboard"
                  className="group inline-flex h-10 items-center gap-1.5 rounded-full bg-[#123D2C] px-5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#1A523B] hover:shadow-md"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  className="rounded-full px-4 py-2 text-sm font-semibold text-[#123D2C] transition-colors hover:bg-[#E6EFE9]"
                >
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="group inline-flex h-10 items-center gap-1.5 rounded-full bg-[#123D2C] px-5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#1A523B] hover:shadow-[0_10px_24px_-8px_rgba(18,61,44,0.45)]"
                >
                  Get Started
                  <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 md:hidden">
            {!user ? (
              <Link
                href="/signup"
                className="inline-flex h-9 items-center rounded-full bg-[#123D2C] px-3.5 text-xs font-semibold text-white"
              >
                Get Started
              </Link>
            ) : (
              <Link
                href="/dashboard"
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#123D2C] px-3.5 text-xs font-semibold text-white"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Dashboard
              </Link>
            )}
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#D4DFD7] bg-white text-[#123D2C]"
              aria-label="Toggle menu"
              aria-expanded={open}
            >
              {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {open ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-[#DDE5DF] bg-white md:hidden"
            >
              <div className="space-y-1 px-4 pb-5 pt-3">
                {navLinks.map((link) => {
                  const Icon = link.icon;
                  const active =
                    link.href === "/"
                      ? pathname === "/"
                      : pathname.startsWith(link.href);
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl px-4 py-3 text-sm font-semibold transition-colors",
                        active
                          ? "bg-[#123D2C] text-white"
                          : "text-[#324038] hover:bg-[#F2F7F4]"
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      {link.label}
                    </Link>
                  );
                })}

                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-[#ECEFE9] pt-4">
                  {user ? (
                    <>
                      <Link
                        href="/dashboard"
                        className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-[#123D2C] text-sm font-semibold text-white"
                      >
                        <LayoutDashboard className="h-4 w-4" />
                        Dashboard
                      </Link>
                      {isAdmin ? (
                        <Link
                          href="/admin"
                          className="inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-[#CBD6CE] text-sm font-semibold text-[#123D2C]"
                        >
                          <ShieldCheck className="h-4 w-4" />
                          Admin
                        </Link>
                      ) : (
                        <Link
                          href="/dashboard/profile"
                          className="inline-flex h-11 items-center justify-center rounded-xl border border-[#CBD6CE] text-sm font-semibold text-[#123D2C]"
                        >
                          Profile
                        </Link>
                      )}
                    </>
                  ) : (
                    <>
                      <Link
                        href="/login"
                        className="inline-flex h-11 items-center justify-center rounded-xl border border-[#CBD6CE] text-sm font-semibold text-[#123D2C]"
                      >
                        Login
                      </Link>
                      <Link
                        href="/signup"
                        className="inline-flex h-11 items-center justify-center rounded-xl bg-[#B7F36B] text-sm font-bold text-[#123D2C]"
                      >
                        Get Started
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      {/* Native-app-like Public Mobile Bottom Bar */}
      <nav
        aria-label="Mobile quick navigation"
        className="fixed inset-x-3 bottom-3 z-40 grid grid-cols-5 rounded-2xl border border-[#1D4E3A]/15 bg-[#123D2C]/95 p-1.5 text-white shadow-[0_14px_34px_-8px_rgba(11,38,27,0.45)] backdrop-blur-xl md:hidden"
      >
        {navLinks.map((link) => {
          const Icon = link.icon;
          const active =
            link.href === "/"
              ? pathname === "/"
              : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "flex flex-col items-center justify-center gap-0.5 rounded-xl py-1.5 text-[10px] font-semibold transition-all",
                active
                  ? "bg-[#B7F36B] text-[#123D2C]"
                  : "text-[#CBE0D3] active:scale-95"
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{link.label === "Membership" ? "Plans" : link.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}
