"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, Textarea } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface ContentBlock {
  id: string;
  key: string;
  section: string;
  title: string;
  content: unknown;
  isActive: boolean;
}

export function AdminContentManager({ initial }: { initial: ContentBlock[] }) {
  const [blocks, setBlocks] = useState(
    initial.map((b) => ({
      ...b,
      jsonText: JSON.stringify(b.content, null, 2),
    }))
  );
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  async function saveBlock(block: (typeof blocks)[number]) {
    setSavingKey(block.key);
    setStatus(null);
    try {
      const parsed = JSON.parse(block.jsonText);
      const res = await fetch("/api/admin/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: block.key,
          section: block.section,
          title: block.title,
          content: parsed,
          isActive: block.isActive,
        }),
      });
      if (res.ok) {
        setStatus(`Saved ${block.title}.`);
      } else {
        setStatus("Failed to save content.");
      }
    } catch {
      setStatus("Invalid JSON format.");
    } finally {
      setSavingKey(null);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-display text-2xl font-bold text-[#123D2C]">
          Website Content Management
        </h1>
        {status ? <Badge variant="lime">{status}</Badge> : null}
      </div>

      <div className="space-y-5">
        {blocks.map((block, idx) => (
          <Card key={block.id} className="p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <Badge variant="soft">{block.section}</Badge>
                <h2 className="mt-1.5 font-display text-lg font-bold text-[#17211B]">
                  {block.title}
                </h2>
              </div>
              <Button
                type="button"
                size="sm"
                loading={savingKey === block.key}
                onClick={() => saveBlock(block)}
              >
                Save Changes
              </Button>
            </div>
            <Textarea
              rows={8}
              className="mt-4 font-mono text-xs"
              value={block.jsonText}
              onChange={(e) => {
                const val = e.target.value;
                setBlocks((prev) =>
                  prev.map((b, i) => (i === idx ? { ...b, jsonText: val } : b))
                );
              }}
            />
          </Card>
        ))}
      </div>
    </div>
  );
}
