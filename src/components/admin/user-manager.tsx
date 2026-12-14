"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Input } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";

interface UserRow {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
  activeTier: string;
  completionsCount: number;
  eventsCount: number;
}

export function AdminUserManager({ initialUsers }: { initialUsers: UserRow[] }) {
  const [users, setUsers] = useState(initialUsers);
  const [search, setSearch] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);

  const filtered = users.filter((u) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  async function toggleActive(u: UserRow) {
    setBusyId(u.id);
    try {
      const res = await fetch("/api/admin/users", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: u.id, isActive: !u.isActive }),
      });
      if (res.ok) {
        setUsers((prev) =>
          prev.map((item) =>
            item.id === u.id ? { ...item, isActive: !u.isActive } : item
          )
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-2xl font-bold text-[#123D2C]">
          User Management
        </h1>
        <div className="w-full max-w-xs">
          <Input
            placeholder="Search name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead>
              <tr className="border-b border-[#DDE5DF] bg-[#F7F9F5] text-xs font-bold uppercase text-[#5A675F]">
                <th className="px-5 py-3.5">User</th>
                <th className="px-5 py-3.5">Role / Plan</th>
                <th className="px-5 py-3.5">Activity</th>
                <th className="px-5 py-3.5">Joined</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#ECEFE9]">
              {filtered.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-4">
                    <p className="font-semibold text-[#17211B]">{u.name}</p>
                    <p className="text-xs text-[#5A675F]">{u.email}</p>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex gap-1.5">
                      <Badge variant={u.role === "USER" ? "neutral" : "forest"}>
                        {u.role}
                      </Badge>
                      <Badge variant="soft">{u.activeTier}</Badge>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-xs text-[#4E5C54]">
                    {u.completionsCount} workouts • {u.eventsCount} events
                  </td>
                  <td className="px-5 py-4 text-xs text-[#5A675F]">
                    {formatDate(u.createdAt)}
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant={u.isActive ? "lime" : "danger"}>
                      {u.isActive ? "Active" : "Suspended"}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-right">
                    {u.role === "USER" ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        loading={busyId === u.id}
                        onClick={() => toggleActive(u)}
                      >
                        {u.isActive ? "Suspend" : "Activate"}
                      </Button>
                    ) : null}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
