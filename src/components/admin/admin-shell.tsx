"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  BookOpen,
  Calendar,
  CreditCard,
  Dumbbell,
  FileText,
  LogOut,
  Users,
  ArrowLeft,
} from "lucide-react";
import { FitrootLogo } from "@/components/ui/logo";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const adminNav = [
  { href: "/admin", label: "Analytics", icon: BarChart3 },
  { href: "/admin/workouts", label: "Workouts", icon: Dumbbell },
  { href: "/admin/events", label: "Events", icon: Calendar },
  { href: "/admin/nutrition", label: "Nutrition", icon: BookOpen },
  { href: "/admin/subscriptions", label: "Subscriptions", icon: CreditCard },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/content", label: "Site Content", icon: FileText },
];

export function AdminShell({
  user,
  children,
}: {
  user: { name: string; email: string; role: string };
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#F7F9F5]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-[#1D4E3A] bg-[#123D2C] text-white lg:flex">
        <div className="flex h-16 items-center justify-between border-b border-white/15 px-5">
          <FitrootLogo inverted href="/admin" />
          <Badge variant="lime">Admin</Badge>
        </div>

        <div className="border-b border-white/15 px-5 py-4">
          <p className="truncate font-display text-sm font-bold">{user.name}</p>
          <p className="truncate text-xs text-[#A8C4B4]">{user.role}</p>
        </div>

        <nav className="flex-1 space-y-1 p-3">
          {adminNav.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-[#B7F36B] font-semibold text-[#123D2C]"
                    : "text-[#D4E4DA] hover:bg-white/10 hover:text-white"
                )}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-white/15 p-3">
          <Link
            href="/"
            className="flex items-center gap-3 rounded-xl px-3.5 py-2 text-sm text-[#D4E4DA] hover:bg-white/10"
          >
            <ArrowLeft className="h-4 w-4" />
            Public Site
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2 text-sm text-[#D4E4DA] hover:bg-white/10"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Mobile Header + Scrollable Nav */}
      <header className="sticky top-0 z-30 border-b border-[#1D4E3A] bg-[#123D2C] text-white lg:hidden">
        <div className="flex h-14 items-center justify-between px-4">
          <FitrootLogo inverted href="/admin" />
          <Badge variant="lime">{user.role}</Badge>
        </div>
        <div className="flex gap-1.5 overflow-x-auto px-3 pb-2.5">
          {adminNav.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold",
                  active ? "bg-[#B7F36B] text-[#123D2C]" : "bg-white/10 text-white"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </header>

      <div className="lg:pl-64">
        <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {children}
        </main>
      </div>
    </div>
  );
}
