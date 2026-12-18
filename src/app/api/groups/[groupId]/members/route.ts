import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import prisma from "@/database/prisma";

export async function GET(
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
       select: { active: true },
     });

     if (!membership?.active) {
       return Response.json({ error: "Group not found" }, { status: 404 });
     }

     const members = await prisma.groupMember.findMany({
       where: { groupId, active: true },
       select: {
         user: { select: { id: true, name: true, image: true } },
       },
       orderBy: { joinedAt: "asc" },
     });

     return Response.json({ members: members.map(({ user }) => user) });
  } catch (error) {
    console.error("Group member lookup failed:", error);
    return Response.json({ error: "Unable to fetch members" }, { status: 500 });
  }
 
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ groupId: string }> },
) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user)
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { groupId } = await params;
  const body = (await request.json().catch(() => null)) as {
    name?: unknown;
    email?: unknown;
  } | null;
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  const email =
    typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!name || name.length > 80)
    return Response.json(
      { error: "Enter a name up to 80 characters" },
      { status: 400 },
    );
  if (
    email.length > 254 ||
    (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
  )
    return Response.json(
      { error: "Enter a valid email address" },
      { status: 400 },
    );

  try {
    const owner = await prisma.groupMember.findUnique({
      where: { groupId_userId: { groupId, userId: session.user.id } },
      select: { active: true, role: true },
    });

    if (!owner?.active || owner.role !== "OWNER")
      return Response.json(
        { error: "Only an active group owner can add members" },
        { status: 403 },
      );
    const user = await prisma.$transaction(async (tx) => {
      const existing = email
        ? await tx.user.findUnique({ where: { email } })
        : null;
      const member =
        existing ??
        (await tx.user.create({
          data: {
            id: crypto.randomUUID(),
            name,
            email:
              email || `guest-${crypto.randomUUID()}@guest.splitsmart.local`,
            emailVerified: false,
            isAnonymous: true,
          },
        }));
      const prior = await tx.groupMember.findUnique({
        where: { groupId_userId: { groupId, userId: member.id } },
      });
      if (prior?.active)
        throw new Error("This person is already a group member");
      if (prior)
        await tx.groupMember.update({
          where: { id: prior.id },
          data: { active: true },
        });
      else
        await tx.groupMember.create({ data: { groupId, userId: member.id } });
      return member;
    });
    return Response.json(
      { member: { id: user.id, name: user.name, image: user.image } },
      { status: 201 },
    );
  } catch (error) {
    const alreadyMember = error instanceof Error && error.message === "This person is already a group member";
    if (!alreadyMember) console.error("Group member creation failed:", error);
    return Response.json(
      {
        error: alreadyMember ? "This person is already a group member" : "Unable to add member",
      },
      { status: alreadyMember ? 409 : 500 },
    );
  }
}
