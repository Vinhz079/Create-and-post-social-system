import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";

import prisma from "@Create-and-manager-content-system/db";
import { auth } from "@Create-and-manager-content-system/auth";

type DraftMediaItem = {
  type: "image" | "video" | string;
  url: string;
};

type DraftPlatformInput = {
  platform: string; // instagram|facebook|threads|twitter|x|tiktok|youtube|linkedin (case-insensitive)
  platformContent?: string;
  mediaItems?: DraftMediaItem[];
};

function toSocialPlatformEnum(platform: string): string {
  const raw = (platform || "").trim().toUpperCase();
  if (!raw) throw new Error("Missing platform");
  if (raw === "X") return "TWITTER";
  if (raw === "TWITTER") return "TWITTER";
  if (raw === "INSTAGRAM") return "INSTAGRAM";
  if (raw === "FACEBOOK") return "FACEBOOK";
  if (raw === "THREADS") return "THREADS";
  if (raw === "TIKTOK") return "TIKTOK";
  if (raw === "YOUTUBE") return "YOUTUBE";
  if (raw === "LINKEDIN") return "LINKEDIN";
  throw new Error(`Unsupported platform: ${platform}`);
}

function normalizeUrl(url: unknown): string {
  if (typeof url !== "string") return "";
  const trimmed = url.trim();
  // Avoid saving enormous base64 data URLs into DB.
  // Wait until publish time to save the actual http/https URL.
  if (trimmed.startsWith("data:") || trimmed.startsWith("blob:")) return "";

  const MAX = 4000;
  if (trimmed.length <= MAX) return trimmed;
  return `${trimmed.slice(0, MAX)}…`;
}

function normalizeMediaItems(items: unknown): Array<{ type: string; url: string; order: number }> {
  if (!Array.isArray(items)) return [];
  return items
    .map((it: any, order: number) => ({
      type: typeof it?.type === "string" ? it.type : "unknown",
      url: normalizeUrl(it?.url),
      order,
    }))
    .filter((it) => !!it.url);
}

async function getSessionUserId() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  const userId = session?.user?.id;
  if (!userId) return null;
  return userId;
}

export async function POST(request: NextRequest) {
  try {
    const userId = await getSessionUserId();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await request.json().catch(() => ({}));
    const originalContent =
      typeof payload?.originalContent === "string" ? payload.originalContent : "";
    const mediaItems = normalizeMediaItems(payload?.mediaItems);
    const platforms: DraftPlatformInput[] = Array.isArray(payload?.platforms) ? payload.platforms : [];

    const rawMediaItems = Array.isArray(payload?.mediaItems) ? payload.mediaItems : [];
    const hasPlatformData = platforms.some(
      (p) => p.platformContent?.trim() || (Array.isArray(p.mediaItems) && p.mediaItems.length > 0)
    );

    if (!originalContent.trim() && rawMediaItems.length === 0 && !hasPlatformData) {
      return NextResponse.json(
        { error: "No content or media to create draft" },
        { status: 400 },
      );
    }

    const created = await prisma.post.create({
      data: {
        userId,
        originalContent,
        mediaItems: mediaItems.length
          ? {
            createMany: {
              data: mediaItems.map((m) => ({
                type: m.type,
                url: m.url,
                order: m.order,
              })),
            },
          }
          : undefined,
      },
      select: { id: true },
    });

    if (platforms.length > 0) {
      await prisma.$transaction(async (tx) => {
        for (const p of platforms) {
          const platformEnum = toSocialPlatformEnum(p.platform);
          const platformContent = typeof p.platformContent === "string" ? p.platformContent : "";
          const hasMediaItemsField = Object.prototype.hasOwnProperty.call(p as any, "mediaItems");
          const platformMedia = hasMediaItemsField ? normalizeMediaItems((p as any).mediaItems) : null;

          const postPlatform = await tx.postPlatform.upsert({
            where: {
              postId_platform: {
                postId: created.id,
                platform: platformEnum as any,
              },
            },
            create: {
              userId,
              postId: created.id,
              platform: platformEnum as any,
              platformContent,
              status: "ACTIVE",
            },
            update: {
              platformContent,
              status: "ACTIVE",
            },
          });

          // Only touch per-platform mediaItems if the client explicitly sent `mediaItems`.
          // This prevents view/load flows from wiping/creating platform media unintentionally.
          if (hasMediaItemsField) {
            await tx.mediaItem.deleteMany({ where: { postPlatformId: postPlatform.id } });
            if (platformMedia && platformMedia.length) {
              await tx.mediaItem.createMany({
                data: platformMedia.map((m) => ({
                  postId: created.id,
                  postPlatformId: postPlatform.id,
                  type: m.type,
                  url: m.url,
                  order: m.order,
                })),
              });
            }
          }
        }
      });
    }

    return NextResponse.json({ postId: created.id });
  } catch (error) {
    console.error("Error creating draft post:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create draft post" },
      { status: 500 },
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const userId = await getSessionUserId();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const payload = await request.json().catch(() => ({}));
    const postId = typeof payload?.postId === "string" ? payload.postId : "";
    if (!postId) return NextResponse.json({ error: "Missing postId" }, { status: 400 });

    const originalContent =
      typeof payload?.originalContent === "string" ? payload.originalContent : undefined;
    const mediaItems = payload?.mediaItems !== undefined ? normalizeMediaItems(payload.mediaItems) : undefined;
    const platforms: DraftPlatformInput[] | undefined =
      payload?.platforms !== undefined
        ? (Array.isArray(payload.platforms) ? payload.platforms : [])
        : undefined;

    const existing = await prisma.post.findFirst({
      where: { id: postId, userId },
      select: { id: true },
    });
    if (!existing) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    await prisma.$transaction(async (tx) => {
      if (originalContent !== undefined) {
        await tx.post.update({
          where: { id: postId },
          data: { originalContent },
        });
      }

      // NOTE: According to the new requirement, we must NOT add/update/delete
      // any records in the mediaItems table when updating an existing post.
      // The `mediaItems` payload is intentionally ignored here to avoid
      // touching the mediaItems table outside of initial post creation.

      if (platforms !== undefined) {
        const selectedPlatformsEnum = platforms.map((p) => toSocialPlatformEnum(p.platform));

        await tx.postPlatform.updateMany({
          where: {
            postId,
            platform: {
              notIn: selectedPlatformsEnum as any,
            },
          },
          data: {
            status: "REMOVED",
          },
        });

        for (const p of platforms) {
          const platformEnum = toSocialPlatformEnum(p.platform);
          const platformContent = typeof p.platformContent === "string" ? p.platformContent : "";
          const hasMediaItemsField = Object.prototype.hasOwnProperty.call(p as any, "mediaItems");
          const platformMedia = hasMediaItemsField ? normalizeMediaItems((p as any).mediaItems) : null;

          await tx.postPlatform.upsert({
            where: {
              postId_platform: {
                postId,
                platform: platformEnum as any,
              },
            },
            create: {
              userId,
              postId,
              platform: platformEnum as any,
              platformContent,
              status: "ACTIVE",
            },
            update: {
              platformContent,
              status: "ACTIVE",
            },
          });

          // As above, we no longer touch per-platform mediaItems on PATCH.
          // Any platform-level mediaItems should only be created at the time
          // of initial post creation, not during subsequent updates.
        }
      }
    });

    return NextResponse.json({ ok: true, postId });
  } catch (error) {
    console.error("Error updating draft post:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to update draft post" },
      { status: 500 },
    );
  }
}


export async function GET(request: NextRequest) {
  try {
    const userId = await getSessionUserId();
    if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 50);
    const cursor = searchParams.get("cursor") || undefined;

    const posts = await prisma.post.findMany({
      where: { userId, deletedAt: null },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        originalContent: true,
        createdAt: true,
        updatedAt: true,
        mediaItems: {
          where: { postPlatformId: null },
          select: { type: true, url: true, order: true },
          orderBy: { order: "asc" },
          take: 1,
        },
        platforms: {
          where: { status: "ACTIVE" },
          select: { platform: true },
        },
      },
    });

    const hasMore = posts.length > limit;
    const items = hasMore ? posts.slice(0, limit) : posts;
    const nextCursor = hasMore ? items[items.length - 1].id : null;

    return NextResponse.json({ items, hasMore, nextCursor });
  } catch (error) {
    console.error("Error fetching draft posts:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to fetch draft posts" },
      { status: 500 },
    );
  }
}