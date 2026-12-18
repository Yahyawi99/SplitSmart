"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  useSidebar,
} from "@/components/ui/sidebar";
import { fetchGroups } from "@/services/groups/fetch-groups";
import type { GroupListItem } from "@/types/group";
import { UserGroup, ArrowRight, Check, Inbox, Trash2 } from "lucide-react";
import { formatCurrency } from "@/utils/currency";
import { DeleteGroupDialog } from "@/components/dialogs";

export default function Groups() {
  const { open } = useSidebar();
  const pathname = usePathname();
  const router = useRouter();
  const [groups, setGroups] = useState<GroupListItem[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [groupToDelete, setGroupToDelete] = useState<GroupListItem | null>(null);

  function handleGroupDeleted() {
    if (!groupToDelete) return;
    setGroups((current) => current.filter((group) => group.id !== groupToDelete.id));
    if (pathname === `/groups/${groupToDelete.id}`) router.push("/groups");
    setGroupToDelete(null);
  }

  useEffect(() => {
    async function loadGroups() {
      try {
        const { groups: fetchedGroups, hasMore: moreGroups } =
          await fetchGroups(1);
        setGroups(fetchedGroups);
        setHasMore(moreGroups);
      } catch (fetchError) {
        console.error("Failed to fetch groups:", fetchError);
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    void loadGroups();
  }, []);

  async function loadMore() {
    if (loading) return;

    setLoading(true);
    setError(false);
    try {
      const nextPage = page + 1;
      const result = await fetchGroups(nextPage);
      setGroups((currentGroups) => [...currentGroups, ...result.groups]);
      setPage(nextPage);
      setHasMore(result.hasMore);
    } catch (fetchError) {
      console.error("Failed to fetch more groups:", fetchError);
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  return (
    <SidebarGroup>
      <SidebarGroupLabel
        className={`overflow-hidden transition-all duration-300 ease-in-out ${
          open ? "h-auto opacity-100 mb-2" : "first:mt-0 h-0 opacity-0"
        }`}
      >
        GROUPS
      </SidebarGroupLabel>

      <SidebarGroupContent>
        {groups.map((group) => (
          <div
            key={group.id}
            className={`relative mb-1 flex items-center rounded-md bg-(--accent-btn)/25 transition-all duration-300 ease-in-out ${open ? "p-3.5" : "h-10 w-full px-2"}`}
          >
            <Link
              href={`/groups/${group.id}`}
              className={`flex min-w-0 flex-1 items-center ${open ? "justify-between pr-7" : "justify-center pr-5"}`}
              title={group.name}
            >
              <div className="flex min-w-0 items-center gap-2">
                <UserGroup className="h-4 w-4 shrink-0" />
                <h2 className={`overflow-hidden text-ellipsis whitespace-nowrap ${!open && "hidden"}`}>
                  {group.name}
                </h2>
              </div>
              {open && (group.balanceCents === 0 ? (
                <div className="flex h-6 items-center gap-1 rounded-full bg-(--text-muted)/20 px-2 py-0.5 text-xs font-semibold text-(--text-muted)">
                  <Check className="h-3 w-3" /><span>Settled</span>
                </div>
              ) : group.balanceCents > 0 ? (
                <div className="flex h-6 items-center gap-1 rounded-md border border-(--accent-btn)/30 bg-(--accent-btn)/20 px-2 py-0.5 text-xs font-semibold text-(--accent-btn)">
                  <ArrowRight className="h-3 w-3" />
                  <span>{formatCurrency(group.balanceCents, group.currency)}</span>
                </div>
              ) : (
                <div className="flex h-6 items-center gap-1 rounded-md border border-(--accent-red)/30 bg-(--accent-red)/20 px-2 py-0.5 text-xs font-semibold text-(--accent-red)">
                  <ArrowRight className="h-3 w-3" />
                  <span>{formatCurrency(Math.abs(group.balanceCents), group.currency)}</span>
                </div>
              ))}
            </Link>

            <button
              type="button"
              aria-label={group.canDelete ? `Delete ${group.name}` : `You must be an owner to delete ${group.name}`}
              title={group.canDelete ? `Delete ${group.name}` : "Only group owners can delete groups"}
              disabled={!group.canDelete}
              onClick={() => setGroupToDelete(group)}
              className={`absolute right-1.5 top-1/2 flex size-6 -translate-y-1/2 items-center justify-center rounded-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--accent-red) ${group.canDelete ? "cursor-pointer text-(--text-muted) hover:bg-(--accent-red)/15 hover:text-(--accent-red)" : "cursor-not-allowed text-(--text-muted)/40"}`}
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        ))}

        {open && loading && (
          <p className="px-3 py-2 text-sm text-(--text-muted)">Loading groups...</p>
        )}

        {open && error && (
          <p className="px-3 py-2 text-sm text-(--accent-red)">Could not load groups.</p>
        )}

        {open && !loading && !error && groups.length === 0 && (
          <div className="flex flex-col items-center justify-center py-6 px-3 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-(--text-muted)/10 text-(--text-muted) mb-2">
              <Inbox className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium text-(--text-secondary)">No groups yet.</p>
            <p className="text-xs text-(--text-muted)">Create your first group to start splitting expenses.</p>
          </div>
        )}

        {open && hasMore && (
          <button
            type="button"
            onClick={loadMore}
            disabled={loading}
            className="w-full px-3 py-2 text-left text-sm hover:bg-(--accent-btn)/25 disabled:opacity-50"
          >
            {loading ? "Loading..." : "Load more"}
          </button>
        )}
        
      </SidebarGroupContent>

      <DeleteGroupDialog
        groupId={groupToDelete?.id ?? ""}
        groupName={groupToDelete?.name ?? ""}
        open={groupToDelete !== null}
        onOpenChange={(isOpen) => { if (!isOpen) setGroupToDelete(null); }}
        onDeleted={handleGroupDeleted}
      />
    </SidebarGroup>
  );
}
