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

export async function GET(request: NextRequest) {
  try {
    const userId = await getSessionUserId();
    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get("limit") || "20", 10), 50);
    const cursor = searchParams.get("cursor") || undefined;

    const records = await prisma.postPublished.findMany({
      where: {
        userId,
        post: {
          deletedAt: null,
        },
      },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        postId: true,
        platform: true,
        status: true,
        postMethod: true,
        providerName: true,
        platformUserName: true,
        platformUserId: true,
        platformPostUrl: true,
        platformPublishedAt: true,
        platformPublishedContent: true,
        providerReturnedContent: true,
        timezone: true,
        createdAt: true,
        updatedAt: true,
        post: {
          select: {
            originalContent: true,
            createdAt: true,
            mediaItems: {
              where: { postPlatformId: null },
              select: { type: true, url: true, order: true },
              orderBy: { order: "asc" },
              take: 1,
            },
          },
        },
      },
    });

    const hasMore = records.length > limit;
    const items = hasMore ? records.slice(0, limit) : records;
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    return NextResponse.json({ items, hasMore, nextCursor });
  } catch (error) {
    console.error("Error fetching published posts:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch published posts" },
      { status: 500 },
    );
  }
}

