"use client";

import Link from "next/link";
import { useState } from "react";
import { Calendar, ExternalLink, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";

interface RegEventItem {
  registrationId: string;
  status: string;
  event: {
    id: string;
    title: string;
    category: string;
    eventDate: string;
    locationName: string;
    city: string;
    mapUrl: string | null;
  };
}

export function RegisteredEventsList({ initial }: { initial: RegEventItem[] }) {
  const [items, setItems] = useState(initial);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function cancelBooking(eventId: string) {
    setBusyId(eventId);
    try {
      const res = await fetch(`/api/community/events/${eventId}/register`, {
        method: "DELETE",
      });
      if (res.ok) {
        setItems((prev) =>
          prev.map((it) =>
            it.event.id === eventId ? { ...it, status: "CANCELLED" } : it
          )
        );
      }
    } finally {
      setBusyId(null);
    }
  }

  if (items.length === 0) {
    return (
      <Card className="p-10 text-center">
        <p className="font-display text-lg font-bold text-[#123D2C]">
          No event registrations yet
        </p>
        <Link
          href="/community"
          className="mt-4 inline-flex h-10 items-center rounded-xl bg-[#123D2C] px-5 text-sm font-semibold text-white"
        >
          Browse Community Events
        </Link>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <Card
          key={item.registrationId}
          className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
        >
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant={item.status === "REGISTERED" ? "lime" : "neutral"}>
                {item.status}
              </Badge>
              <span className="text-xs font-semibold text-[#5A675F]">
                {item.event.category.replace(/_/g, " ")}
              </span>
            </div>
            <h2 className="font-display text-lg font-bold text-[#17211B]">
              {item.event.title}
            </h2>
            <div className="flex flex-wrap gap-4 text-xs text-[#4E5C54]">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-[#123D2C]" />
                {formatDateTime(item.event.eventDate)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-[#123D2C]" />
                {item.event.locationName}, {item.event.city}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {item.event.mapUrl ? (
              <a
                href={item.event.mapUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-9 items-center gap-1 rounded-xl border border-[#CBD6CE] px-3 text-xs font-semibold text-[#123D2C] hover:bg-[#F2F7F4]"
              >
                Map
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : null}
            {item.status === "REGISTERED" ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                loading={busyId === item.event.id}
                onClick={() => cancelBooking(item.event.id)}
              >
                Cancel
              </Button>
            ) : null}
          </div>
        </Card>
      ))}
    </div>
  );
}
