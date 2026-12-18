"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { MEMBER_AVATAR_COLORS } from "@/constants/expense";

export function AddMemberDialog({
  open,
  onOpenChange,
  groupId,
  onSaved,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groupId: string;
  onSaved?: () => void;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [color, setColor] = useState(MEMBER_AVATAR_COLORS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/groups/${groupId}/members`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email: email || undefined, color }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Could not add member");
      setName("");
      setEmail("");
      onOpenChange(false);
      onSaved?.();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not add member");
    } finally {
      setLoading(false);
    }
  }

  const fieldLabel = "flex items-center gap-1 text-sm font-medium";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rounded-xl border border-(--text-dim)/50 bg-(--bg-sidebar) p-6 text-(--text-primary) ring-0 sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add member</DialogTitle>
          <DialogDescription>
            Add someone by name. They don&apos;t need an account to be included
            in splits and balances.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="member-name">
              Name <span className="text-(--accent-red)">*</span>
            </Label>
            <Input
              id="member-name"
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Jamie Lee"
              required
              maxLength={80}
              disabled={loading}
              className="h-10 w-full rounded-md border border-(--text-dim)/50 bg-(--bg-base) px-3 text-sm text-(--text-primary) placeholder:text-(--text-muted) focus-visible:border-(--accent-btn) focus-visible:ring-0"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="member-email">
              Email <span className="text-(--text-muted)">(optional)</span>
            </Label>
            <Input
              id="member-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="jamie@example.com"
              maxLength={254}
              disabled={loading}
              className="h-10 w-full rounded-md border border-(--text-dim)/50 bg-(--bg-base) px-3 text-sm text-(--text-primary) placeholder:text-(--text-muted) focus-visible:border-(--accent-btn) focus-visible:ring-0"
            />
          </div>
          <fieldset className="space-y-2">
            <legend className="text-sm font-medium">Avatar color</legend>
            <div className="flex flex-wrap gap-2">
              {MEMBER_AVATAR_COLORS.map((option) => (
                <button
                  key={option}
                  type="button"
                  aria-label={`Choose ${option} avatar color`}
                  aria-pressed={color === option}
                  onClick={() => setColor(option)}
                  className={`h-7 w-7 rounded-full border-2 ${color === option ? "border-white ring-2 ring-[#fb923c]" : "border-transparent"}`}
                  style={{ backgroundColor: option }}
                />
              ))}
            </div>
          </fieldset>
          {error && (
            <p role="alert" className="text-sm text-(--accent-red)">
              {error}
            </p>
          )}
          <div className="flex justify-end border-t border-(--text-dim)/25 pt-4">
            <Button
              type="submit"
              disabled={loading || !name.trim()}
              className="bg-[#fb923c] text-[#1a1208] hover:bg-[#fdab68]"
            >
              {loading ? "Adding..." : "Add member"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
