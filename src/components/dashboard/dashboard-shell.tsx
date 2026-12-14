"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Activity,
  Calendar,
  CreditCard,
  Dumbbell,
  Heart,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  User,
} from "lucide-react";
import { FitrootLogo } from "@/components/ui/logo";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface ShellProps {
  user: {
    name: string;
    email: string;
    role: string;
    activeTier: string;
  };
  children: React.ReactNode;
}

const navItems = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/activity", label: "Activity", icon: Activity },
  { href: "/dashboard/favourites", label: "Favourites", icon: Heart },
  { href: "/dashboard/events", label: "Events", icon: Calendar },
  { href: "/dashboard/membership", label: "Plan", icon: CreditCard },
  { href: "/dashboard/profile", label: "Profile", icon: User },
];

export function DashboardShell({ user, children }: ShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const isAdmin = user.role === "ADMIN" || user.role === "SUPER_ADMIN";

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#F7F9F5] pb-20 lg:pb-0">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[#DDE5DF] bg-white lg:flex">
        <div className="flex h-16 items-center justify-between border-b border-[#ECEFE9] px-5">
          <FitrootLogo />
        </div>

        <div className="border-b border-[#ECEFE9] px-5 py-4">
          <p className="truncate font-display text-sm font-bold text-[#17211B]">{user.name}</p>
          <p className="truncate text-xs text-[#5A675F]">{user.email}</p>
          <div className="mt-2.5 flex items-center gap-2">
            <Badge variant={user.activeTier === "FREE" ? "neutral" : "lime"}>
              {user.activeTier}
            </Badge>
          </div>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/dashboard"
                ? pathname === "/dashboard"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#123D2C] text-white"
                    : "text-[#3E4C44] hover:bg-[#E6EFE9] hover:text-[#123D2C]"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}

          <div className="my-3 border-t border-[#ECEFE9]" />

          <Link
            href="/workouts"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#3E4C44] hover:bg-[#E6EFE9] hover:text-[#123D2C]"
          >
            <Dumbbell className="h-4 w-4" />
            Browse Workouts
          </Link>

          {isAdmin ? (
            <Link
              href="/admin"
              className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-[#123D2C] hover:bg-[#E6EFE9]"
            >
              <ShieldCheck className="h-4 w-4" />
              Admin Panel
            </Link>
          ) : null}
        </nav>

        <div className="border-t border-[#ECEFE9] p-3">
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#4E5C54] hover:bg-red-50 hover:text-red-700"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-[#DDE5DF] bg-white/95 px-4 backdrop-blur-md lg:hidden">
        <FitrootLogo />
        <div className="flex items-center gap-2">
          <Badge variant={user.activeTier === "FREE" ? "neutral" : "lime"}>
            {user.activeTier}
          </Badge>
          <button
            type="button"
            onClick={handleLogout}
            aria-label="Logout"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#DDE5DF] text-[#4E5C54]"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="lg:pl-64">
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>

      {/* Native-App-Like Mobile Bottom Navigation */}
      <nav
        aria-label="Mobile dashboard navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#DDE5DF] bg-white/95 px-1 py-1.5 backdrop-blur-md lg:hidden"
      >
        {[navItems[0], navItems[1], navItems[3], navItems[4], navItems[5]].map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/dashboard"
              ? pathname === "/dashboard"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center gap-1 rounded-xl py-1.5 text-[11px] font-semibold transition-colors",
                active ? "bg-[#E6EFE9] text-[#123D2C]" : "text-[#5A675F]"
              )}
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
