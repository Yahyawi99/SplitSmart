import { headers } from "next/headers";
import { GroupRole } from "@/generated/prisma/enums";
import { auth } from "@/lib/auth";
import prisma from "@/database/prisma";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ groupId: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { groupId } = await params;
  try {
    const membership = await prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId, userId: session.user.id } },
      select: { active: true, role: true },
    });

    if (!membership?.active || membership.role !== GroupRole.OWNER) {
      return Response.json({ error: "Group not found or access denied" }, { status: 404 });
    }

    await prisma.group.delete({ where: { id: groupId } });
    return Response.json({ success: true });
  } catch (error) {
    console.error("Group deletion failed:", error);
    return Response.json({ error: "Unable to delete group" }, { status: 500 });
  }
}
