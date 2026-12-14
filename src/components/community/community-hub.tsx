"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Calendar, CheckCircle2, Clock, ExternalLink, MapPin, Users, Lock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ImageFrame } from "@/components/ui/motion";
import { cn, formatDateTime, getTierRank } from "@/lib/utils";

export interface EventItem {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: string;
  eventDate: string;
  durationMinutes: number;
  locationName: string;
  city: string;
  address: string;
  mapUrl: string | null;
  hostName: string;
  capacity: number;
  bookedSeats: number;
  imageUrl: string;
  requiredTier: string;
  isRegistered: boolean;
}

interface Props {
  initialEvents: EventItem[];
  isLoggedIn: boolean;
  userTier: string;
}

const CATEGORIES = [
  { key: "all", label: "All Activities" },
  { key: "WALKING_CLUB", label: "Walking Clubs" },
  { key: "WEEKEND_WORKOUT", label: "Weekend Workouts" },
  { key: "GROUP_FITNESS", label: "Group Fitness" },
  { key: "NUTRITION_SESSION", label: "Nutrition Sessions" },
];

export function CommunityHub({ initialEvents, isLoggedIn, userTier }: Props) {
  const [events, setEvents] = useState(initialEvents);
  const [tab, setTab] = useState<"upcoming" | "registered">("upcoming");
  const [category, setCategory] = useState("all");
  const [city, setCity] = useState("all");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const cities = useMemo(() => {
    return Array.from(new Set(events.map((e) => e.city))).sort();
  }, [events]);

  const displayed = useMemo(() => {
    return events.filter((ev) => {
      if (tab === "registered" && !ev.isRegistered) return false;
      if (category !== "all" && ev.category !== category) return false;
      if (city !== "all" && ev.city !== city) return false;
      return true;
    });
  }, [events, tab, category, city]);

  const registeredCount = events.filter((e) => e.isRegistered).length;

  async function handleRegister(eventId: string) {
    if (!isLoggedIn) {
      window.location.href = "/login?redirect=/community";
      return;
    }
    setBusyId(eventId);
    setToast(null);
    try {
      const res = await fetch(`/api/community/events/${eventId}/register`, {
        method: "POST",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setToast({ type: "err", text: data.error || "Unable to register." });
        return;
      }
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === eventId
            ? { ...ev, isRegistered: true, bookedSeats: ev.bookedSeats + 1 }
            : ev
        )
      );
      setToast({ type: "ok", text: "Seat confirmed. Added to My Registered Events." });
    } catch {
      setToast({ type: "err", text: "Network error." });
    } finally {
      setBusyId(null);
    }
  }

  async function handleCancel(eventId: string) {
    setBusyId(eventId);
    setToast(null);
    try {
      const res = await fetch(`/api/community/events/${eventId}/register`, {
        method: "DELETE",
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setToast({ type: "err", text: data.error || "Unable to cancel registration." });
        return;
      }
      setEvents((prev) =>
        prev.map((ev) =>
          ev.id === eventId
            ? {
                ...ev,
                isRegistered: false,
                bookedSeats: Math.max(0, ev.bookedSeats - 1),
              }
            : ev
        )
      );
      setToast({ type: "ok", text: "Registration cancelled and seat released." });
    } catch {
      setToast({ type: "err", text: "Network error." });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-6 pb-20 md:pb-0">
      {/* Top Tabs & City Filter */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-[#DDE5DF] bg-white p-1">
          <button
            type="button"
            onClick={() => setTab("upcoming")}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm",
              tab === "upcoming"
                ? "bg-[#123D2C] text-white"
                : "text-[#4E5C54] hover:text-[#123D2C]"
            )}
          >
            Upcoming Events ({events.length})
          </button>
          <button
            type="button"
            onClick={() => setTab("registered")}
            className={cn(
              "rounded-full px-4 py-2 text-xs font-semibold transition-colors sm:text-sm",
              tab === "registered"
                ? "bg-[#123D2C] text-white"
                : "text-[#4E5C54] hover:text-[#123D2C]"
            )}
          >
            My Registered ({registeredCount})
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setCity("all")}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-semibold",
              city === "all"
                ? "bg-[#123D2C] text-white"
                : "border border-[#DDE5DF] bg-white text-[#4E5C54]"
            )}
          >
            All Cities
          </button>
          {cities.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCity(c)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold",
                city === c
                  ? "bg-[#123D2C] text-white"
                  : "border border-[#DDE5DF] bg-white text-[#4E5C54]"
              )}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Category Chips */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.key}
            type="button"
            onClick={() => setCategory(cat.key)}
            className={cn(
              "shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors",
              category === cat.key
                ? "bg-[#B7F36B] text-[#123D2C]"
                : "border border-[#DDE5DF] bg-white text-[#38463E] hover:bg-[#E6EFE9]"
            )}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {toast ? (
        <div
          className={cn(
            "rounded-2xl border px-4 py-3 text-sm font-medium",
            toast.type === "ok"
              ? "border-[#B7F36B] bg-[#F2F7F4] text-[#123D2C]"
              : "border-red-200 bg-red-50 text-red-800"
          )}
        >
          {toast.text}
        </div>
      ) : null}

      {displayed.length === 0 ? (
        <Card className="rounded-3xl p-12 text-center">
          <p className="font-display text-lg font-bold text-[#123D2C]">
            {tab === "registered" ? "No registered events yet" : "No events match your filters"}
          </p>
          {tab === "registered" ? (
            <Button
              type="button"
              variant="secondary"
              className="mt-4"
              onClick={() => setTab("upcoming")}
            >
              Browse Upcoming Events
            </Button>
          ) : null}
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {displayed.map((ev) => {
            const seatsLeft = Math.max(0, ev.capacity - ev.bookedSeats);
            const isFull = seatsLeft === 0;
            const tierLocked =
              ev.requiredTier !== "FREE" &&
              (!isLoggedIn || getTierRank(userTier) < getTierRank(ev.requiredTier));

            return (
              <Card
                key={ev.id}
                className="fitroot-card-interactive flex flex-col overflow-hidden rounded-3xl p-2.5"
              >
                <ImageFrame
                  src={ev.imageUrl}
                  alt={ev.title}
                  aspectClassName="aspect-[16/9]"
                  sizes="(max-width: 768px) 100vw, 50vw"
                  className="rounded-2xl"
                >
                  <div className="absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
                    <Badge variant="forest">{ev.category.replace(/_/g, " ")}</Badge>
                    {ev.requiredTier !== "FREE" ? (
                      <Badge variant="lime">{ev.requiredTier}</Badge>
                    ) : null}
                  </div>
                  <div className="absolute right-3 top-3 z-10">
                    <Badge variant={isFull ? "danger" : "lime"}>
                      {isFull ? "Full" : `${seatsLeft} / ${ev.capacity} seats left`}
                    </Badge>
                  </div>
                </ImageFrame>

                <div className="flex flex-1 flex-col px-3 pb-3 pt-5">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-display text-xl font-bold text-[#17211B]">
                      {ev.title}
                    </h2>
                    {ev.isRegistered ? (
                      <Badge variant="soft" className="shrink-0">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Booked
                      </Badge>
                    ) : null}
                  </div>

                  <p className="mt-2 text-sm leading-relaxed text-[#4E5C54]">
                    {ev.description}
                  </p>

                  <div className="mt-4 space-y-2 rounded-2xl bg-[#F7F9F5] p-4 text-xs font-medium text-[#38463E]">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 shrink-0 text-[#123D2C]" />
                      <span>{formatDateTime(ev.eventDate)}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 shrink-0 text-[#123D2C]" />
                      <span>
                        {ev.durationMinutes} mins • Host: {ev.hostName}
                      </span>
                    </div>
                    <div className="flex items-start gap-2">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#123D2C]" />
                      <span>
                        {ev.locationName} — {ev.address}
                      </span>
                    </div>
                    <div className="flex items-center justify-between pt-1">
                      <span className="inline-flex items-center gap-1.5 text-[#123D2C]">
                        <Users className="h-4 w-4" />
                        {ev.bookedSeats} registered
                      </span>
                      {ev.mapUrl ? (
                        <a
                          href={ev.mapUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[#123D2C] hover:underline"
                        >
                          Open Map
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      ) : null}
                    </div>
                  </div>

                  <div className="mt-5 flex items-center gap-3">
                    {ev.isRegistered ? (
                      <Button
                        type="button"
                        variant="outline"
                        loading={busyId === ev.id}
                        onClick={() => handleCancel(ev.id)}
                        className="w-full rounded-full"
                      >
                        Cancel Registration
                      </Button>
                    ) : tierLocked ? (
                      <Link
                        href={`/membership?plan=${ev.requiredTier}`}
                        className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#E6EFE9] text-sm font-semibold text-[#123D2C] hover:bg-[#D7E6DC]"
                      >
                        <Lock className="h-4 w-4" />
                        Requires {ev.requiredTier} Membership
                      </Link>
                    ) : (
                      <Button
                        type="button"
                        disabled={isFull}
                        loading={busyId === ev.id}
                        onClick={() => handleRegister(ev.id)}
                        className="w-full rounded-full"
                      >
                        {isFull ? "Event Full" : "Reserve Seat"}
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
