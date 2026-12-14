"use client";

import { useState } from "react";
import { Plus, Trash2, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, Input, Select, Textarea } from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";

interface EventRow {
  id: string;
  title: string;
  category: string;
  eventDate: string;
  locationName: string;
  city: string;
  capacity: number;
  bookedSeats: number;
  requiredTier: string;
  isPublished: boolean;
  registrations: { id: string; user: { name: string; email: string } }[];
}

export function AdminEventManager({ initialEvents }: { initialEvents: EventRow[] }) {
  const [events, setEvents] = useState(initialEvents);
  const [showForm, setShowForm] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<"WALKING_CLUB" | "WEEKEND_WORKOUT" | "GROUP_FITNESS" | "NUTRITION_SESSION">("WALKING_CLUB");
  const [eventDate, setEventDate] = useState(() => {
    const d = new Date(Date.now() + 7 * 86400_000);
    return d.toISOString().slice(0, 16);
  });
  const [locationName, setLocationName] = useState("");
  const [city, setCity] = useState("Bengaluru");
  const [address, setAddress] = useState("");
  const [hostName, setHostName] = useState("Rohan Kulkarni");
  const [capacity, setCapacity] = useState(30);
  const [requiredTier, setRequiredTier] = useState<"FREE" | "DIGITAL" | "HYBRID">("FREE");

  async function createEvent(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          category,
          eventDate: new Date(eventDate).toISOString(),
          locationName,
          city,
          address,
          hostName,
          capacity: Number(capacity),
          imageUrl: "/images/community-walk.jpg",
          requiredTier,
          isPublished: true,
        }),
      });
      const data = (await res.json()) as { error?: string; event?: EventRow };
      if (!res.ok || !data.event) {
        setError(data.error || "Failed to create event");
        return;
      }
      setEvents((prev) => [{ ...data.event!, registrations: [] }, ...prev]);
      setShowForm(false);
      setTitle("");
      setDescription("");
      setLocationName("");
      setAddress("");
    } finally {
      setSaving(false);
    }
  }

  async function deleteEvent(id: string) {
    const res = await fetch(`/api/admin/events/${id}`, { method: "DELETE" });
    if (res.ok) {
      setEvents((prev) => prev.filter((e) => e.id !== id));
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-display text-2xl font-bold text-[#123D2C]">
          Community Events & Registrations
        </h1>
        <Button type="button" onClick={() => setShowForm((v) => !v)}>
          <Plus className="h-4 w-4" />
          New Event
        </Button>
      </div>

      {showForm ? (
        <Card className="p-6">
          <h2 className="font-display text-lg font-bold text-[#123D2C]">Create Event</h2>
          {error ? (
            <div className="mt-3 rounded-xl bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
              {error}
            </div>
          ) : null}
          <form onSubmit={createEvent} className="mt-4 grid gap-4 sm:grid-cols-2">
            <Input
              required
              placeholder="Event title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <Select value={category} onChange={(e) => setCategory(e.target.value as typeof category)}>
              <option value="WALKING_CLUB">Walking Club</option>
              <option value="WEEKEND_WORKOUT">Weekend Workout</option>
              <option value="GROUP_FITNESS">Group Fitness</option>
              <option value="NUTRITION_SESSION">Nutrition Session</option>
            </Select>
            <div className="sm:col-span-2">
              <Textarea
                required
                rows={2}
                placeholder="Event description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <Input
              required
              type="datetime-local"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
            />
            <Input
              required
              type="number"
              min={1}
              max={500}
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
              placeholder="Capacity"
            />
            <Input
              required
              placeholder="Location name"
              value={locationName}
              onChange={(e) => setLocationName(e.target.value)}
            />
            <Input
              required
              placeholder="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
            <Input
              required
              placeholder="Full address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
            />
            <Input
              required
              placeholder="Host name"
              value={hostName}
              onChange={(e) => setHostName(e.target.value)}
            />
            <Select
              value={requiredTier}
              onChange={(e) => setRequiredTier(e.target.value as typeof requiredTier)}
            >
              <option value="FREE">Open to All (Free+)</option>
              <option value="DIGITAL">Digital+</option>
              <option value="HYBRID">Hybrid Only</option>
            </Select>
            <div className="flex items-center gap-2">
              <Button type="submit" loading={saving}>
                Publish Event
              </Button>
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      ) : null}

      <div className="space-y-4">
        {events.map((ev) => (
          <Card key={ev.id} className="p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="soft">{ev.category.replace(/_/g, " ")}</Badge>
                  <Badge variant="lime">
                    {ev.bookedSeats} / {ev.capacity} seats
                  </Badge>
                  <Badge variant="neutral">{ev.requiredTier}</Badge>
                </div>
                <h2 className="mt-2 font-display text-lg font-bold text-[#17211B]">
                  {ev.title}
                </h2>
                <p className="mt-1 text-xs text-[#5A675F]">
                  {formatDateTime(ev.eventDate)} • {ev.locationName}, {ev.city}
                </p>
              </div>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setExpandedId(expandedId === ev.id ? null : ev.id)}
                >
                  <Users className="h-4 w-4" />
                  Attendees ({ev.registrations.length})
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => deleteEvent(ev.id)}
                >
                  <Trash2 className="h-4 w-4 text-red-600" />
                </Button>
              </div>
            </div>

            {expandedId === ev.id ? (
              <div className="mt-4 border-t border-[#ECEFE9] pt-4">
                {ev.registrations.length === 0 ? (
                  <p className="text-xs text-[#5A675F]">No active registrations yet.</p>
                ) : (
                  <div className="grid gap-2 sm:grid-cols-2">
                    {ev.registrations.map((r) => (
                      <div
                        key={r.id}
                        className="rounded-xl bg-[#F7F9F5] px-3.5 py-2 text-xs"
                      >
                        <p className="font-semibold text-[#17211B]">{r.user.name}</p>
                        <p className="text-[#5A675F]">{r.user.email}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </Card>
        ))}
      </div>
    </div>
  );
}
