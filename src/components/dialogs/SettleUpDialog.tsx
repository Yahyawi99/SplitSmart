"use client";

import { useEffect, useState } from "react";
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
import { ConfirmDialog } from "./ConfirmDialog";
import { fetchGroups } from "@/services/groups/fetch-groups";
import { fetchGroupMembers } from "@/services/groups/fetch-group-members";
import { createSettlementRequest } from "@/services/settlements/create-settlement";
import { getApiErrorMessage } from "@/utils/api-error";
import { getLocalDateInputValue } from "@/utils/date";
import type { GroupListItem, GroupMemberOption } from "@/types/group";
import { Loader2 } from "lucide-react";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { formatCurrency } from "@/utils/currency";

interface SettleUpDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved?: () => void;
  initialGroupId?: string;
  currentUserId?: string;
  suggestions?: Array<{ fromUserId: string; fromUserName: string; toUserId: string; toUserName: string; amountCents: number }>;
}

export function SettleUpDialog({
  open,
  onOpenChange,
  onSaved,
  initialGroupId,
  currentUserId,
  suggestions = [],
}: SettleUpDialogProps) {
  const [groups, setGroups] = useState<GroupListItem[]>([]);
  const [members, setMembers] = useState<GroupMemberOption[]>([]);
  const [groupId, setGroupId] = useState("");
  const [fromUserId, setFromUserId] = useState("");
  const [toUserId, setToUserId] = useState("");
  const [amount, setAmount] = useState("");
  const [note, setNote] = useState("");
  const [date, setDate] = useState(getLocalDateInputValue);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (!open) { setShowForm(false); return; }
    let active = true;
    fetchGroups(1)
      .then(({ groups: result }) => {
        if (!active) return;
        setGroups(result);
        setGroupId((current) =>
          initialGroupId && result.some(({ id }) => id === initialGroupId)
            ? initialGroupId
            : current || result[0]?.id || "",
        );
      })
      .catch((loadError: unknown) => {
        if (active)
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load groups",
          );
      });
    return () => {
      active = false;
    };
  }, [initialGroupId, open]);

  useEffect(() => {
    if (!open || !groupId) return;
    let active = true;
    fetchGroupMembers(groupId)
      .then((result) => {
        if (!active) return;
        setMembers(result);
        setFromUserId(result[0]?.id ?? "");
        setToUserId(result[1]?.id ?? "");
      })
      .catch((loadError: unknown) => {
        if (active)
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load members",
          );
      });
    return () => {
      active = false;
    };
  }, [groupId, open]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setConfirmOpen(true);
  }

  async function confirmSettlement() {
    setLoading(true);
    try {
      await createSettlementRequest({
        groupId,
        fromUserId,
        toUserId,
        amount: Number(amount),
        note,
        date: new Date(`${date}T12:00:00`).toISOString(),
      });
      onOpenChange(false);
      setConfirmOpen(false);
      onSaved?.();
      setAmount("");
      setNote("");
    } catch (submitError: unknown) {
      setError(getApiErrorMessage(submitError, "Could not record settlement"));
    } finally {
      setLoading(false);
    }
  }

  const currency = groups.find(({ id }) => id === groupId)?.currency;
  const visibleSuggestions = currentUserId
    ? suggestions.filter(({ fromUserId, toUserId }) => fromUserId === currentUserId || toUserId === currentUserId)
    : suggestions;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto rounded-xl border border-(--text-dim)/50 bg-(--bg-sidebar) p-6 text-(--text-primary) ring-0 sm:max-w-lg">
        {!showForm ? <>
        <DialogHeader><DialogTitle>Settle up</DialogTitle><DialogDescription>Suggested payments to settle balances in this group.</DialogDescription></DialogHeader>
        <div className="space-y-3">
          {visibleSuggestions.length ? visibleSuggestions.map((item) => { const owesCurrentUser = item.toUserId === currentUserId; return <div key={`${item.fromUserId}-${item.toUserId}`} className={`rounded-lg p-4 ${owesCurrentUser ? "bg-emerald-950/50" : "bg-rose-950/50"}`}>
            <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2 text-sm"><ArrowUpRight className={`h-4 w-4 ${owesCurrentUser ? "text-emerald-400" : "text-rose-400"}`} />{item.fromUserName} pays {item.toUserName}</div><span className={`font-mono text-xl font-semibold ${owesCurrentUser ? "text-emerald-400" : "text-rose-400"}`}>{formatCurrency(item.amountCents, currency ?? "USD")}</span></div>
            <Button type="button" variant="outline" className={`mt-3 h-8 w-full bg-transparent ${owesCurrentUser ? "border-emerald-400/70 text-emerald-300" : "border-rose-400/70 text-rose-300"}`} onClick={() => { setFromUserId(item.fromUserId); setToUserId(item.toUserId); setAmount((item.amountCents / 100).toFixed(2)); setShowForm(true); }}>Settle up</Button>
          </div>; }) : <p className="rounded-lg bg-(--bg-active) p-5 text-center text-sm text-(--text-secondary)">Everyone is settled up.</p>}
        </div>
        </> : <>
        <DialogHeader>
          <DialogTitle>Settle up</DialogTitle>
          <DialogDescription>
            Record a payment between group members.
          </DialogDescription>
        </DialogHeader>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="settlement-group" className="flex items-center gap-1">
              Group
              <span className="text-(--accent-red) font-bold">*</span>
            </Label>
            <select
              id="settlement-group"
              className="h-10 w-full rounded-md border border-(--text-dim)/50 bg-(--bg-base) px-3 text-sm text-(--text-primary) placeholder:text-(--text-muted) focus-visible:border-(--accent-btn) focus-visible:ring-0"
              value={groupId}
              onChange={(event) => setGroupId(event.target.value)}
              required
            >
              {groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="settlement-from" className="flex items-center gap-1">
                Paid by
                <span className="text-(--accent-red) font-bold">*</span>
              </Label>
              <select
                id="settlement-from"
                className="h-10 w-full rounded-md border border-(--text-dim)/50 bg-(--bg-base) px-3 text-sm text-(--text-primary) placeholder:text-(--text-muted) focus-visible:border-(--accent-btn) focus-visible:ring-0"
                value={fromUserId}
                onChange={(event) => setFromUserId(event.target.value)}
                required
              >
                {members.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="settlement-to" className="flex items-center gap-1">
                Paid to
                <span className="text-(--accent-red) font-bold">*</span>
              </Label>
              <select
                id="settlement-to"
                className="h-10 w-full rounded-md border border-(--text-dim)/50 bg-(--bg-base) px-3 text-sm text-(--text-primary) placeholder:text-(--text-muted) focus-visible:border-(--accent-btn) focus-visible:ring-0"
                value={toUserId}
                onChange={(event) => setToUserId(event.target.value)}
                required
              >
                {members
                  .filter(({ id }) => id !== fromUserId)
                  .map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name}
                    </option>
                  ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label htmlFor="settlement-amount" className="flex items-center gap-1">
                Amount {currency}
                <span className="text-(--accent-red) font-bold">*</span>
              </Label>
              <Input
                id="settlement-amount"
                className="h-10 w-full rounded-md border border-(--text-dim)/50 bg-(--bg-base) px-3 text-sm text-(--text-primary) placeholder:text-(--text-muted) focus-visible:border-(--accent-btn) focus-visible:ring-0"
                type="number"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="settlement-date" className="flex items-center gap-1">
                Date
                <span className="text-(--accent-red) font-bold">*</span>
              </Label>
              <Input
                id="settlement-date"
                className="h-10 w-full rounded-md border border-(--text-dim)/50 bg-(--bg-base) px-3 text-sm text-(--text-primary) placeholder:text-(--text-muted) focus-visible:border-(--accent-btn) focus-visible:ring-0"
                type="date"
                value={date}
                onChange={(event) => setDate(event.target.value)}
                required
              />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="settlement-note">Note</Label>
            <Input
              id="settlement-note"
              className="h-10 w-full rounded-md border border-(--text-dim)/50 bg-(--bg-base) px-3 text-sm text-(--text-primary) placeholder:text-(--text-muted) focus-visible:border-(--accent-btn) focus-visible:ring-0"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              maxLength={160}
            />
          </div>
          {error && (
            <p role="alert" className="rounded-md border border-(--accent-red)/30 bg-(--accent-red)/10 p-3 text-sm text-(--accent-red-hover)">
              {error}
            </p>
          )}
          <Button
            type="submit"
            className="h-10 w-full rounded-lg bg-(--accent-btn) text-(--text-primary) hover:bg-(--accent-btn-hover)/80"
            disabled={
              loading ||
              groups.length === 0 ||
              members.length < 2 ||
              !fromUserId ||
              !toUserId ||
              fromUserId === toUserId
            }
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Saving...
              </>
            ) : (
              "Record settlement"
            )}
          </Button>
        </form>
        <Button variant="ghost" type="button" onClick={() => setShowForm(false)}>Back to settlements</Button>
        </>}
      </DialogContent>
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Confirm settlement"
        description={`${members.find(({ id }) => id === fromUserId)?.name ?? "The payer"} will pay ${members.find(({ id }) => id === toUserId)?.name ?? "the recipient"} ${amount || "0"} ${currency ?? ""}.`}
        confirmLabel={loading ? "Recording..." : "Confirm payment"}
        loading={loading}
        onConfirm={confirmSettlement}
      />
    </Dialog>
  );
}
