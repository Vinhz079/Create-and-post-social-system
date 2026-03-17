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

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ postId: string }> },
) {
  try {
    const userId = await getSessionUserId();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { postId } = await params;
    if (!postId) return NextResponse.json({ error: "Missing postId" }, { status: 400 });

    const post = await prisma.post.findFirst({
      where: { id: postId, userId },
      select: {
        id: true,
        originalContent: true,
        createdAt: true,
        updatedAt: true,
        mediaItems: {
          where: { postPlatformId: null },
          select: { type: true, url: true, order: true },
          orderBy: { order: "asc" },
        },
        platforms: {
          where: { status: "ACTIVE" },
          select: {
            id: true,
            platform: true,
            platformContent: true,
            status: true,
            mediaItems: {
              select: { type: true, url: true, order: true },
              orderBy: { order: "asc" },
            },
          },
          orderBy: { updatedAt: "desc" },
        },
      },
    });

    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    return NextResponse.json({ post });
  } catch (error) {
    console.error("Error fetching draft post detail:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch draft post detail" },
      { status: 500 },
    );
  }
}

