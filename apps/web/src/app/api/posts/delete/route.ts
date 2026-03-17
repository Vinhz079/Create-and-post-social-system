import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import prisma from "@Create-and-manager-content-system/db";
import { auth } from "@Create-and-manager-content-system/auth";

async function getSessionUserId() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const userId = session?.user?.id;
  if (!userId) return null;
  return userId;
}

export async function PATCH(request: NextRequest) {
  try {
    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const payload = await request.json().catch(() => ({}));
    const postId = typeof (payload as any)?.postId === "string" ? (payload as any).postId : "";

    if (!postId) {
      return NextResponse.json({ error: "Missing postId" }, { status: 400 });
    }

    const existing = await prisma.post.findFirst({
      where: { id: postId, userId },
      select: { id: true, deletedAt: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Post not found" }, { status: 404 });
    }

    const updated = await prisma.post.update({
      where: { id: existing.id },
      data: {
        deletedAt: existing.deletedAt ? null : new Date(),
      },
      select: { id: true, deletedAt: true },
    });

    return NextResponse.json({
      ok: true,
      postId: updated.id,
      deletedAt: updated.deletedAt,
    });
  } catch (error) {
    console.error("Error toggling deletedAt for post:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to toggle deletedAt" },
      { status: 500 },
    );
  }
}

