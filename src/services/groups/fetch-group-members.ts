import type { GroupMemberOption } from "@/types/group";

type GroupMembersResponse = {
  members?: GroupMemberOption[];
  error?: string;
};

export async function fetchGroupMembers(groupId: string) {
  const response = await fetch(`/api/groups/${groupId}/members`);
  const result = (await response.json()) as GroupMembersResponse;

  if (!response.ok) {
    throw new Error(result.error ?? "Could not load members");
  }

  return result.members ?? [];
}
