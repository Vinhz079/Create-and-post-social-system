import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@Create-and-manager-content-system/auth";
import prisma from "@Create-and-manager-content-system/db";

async function getAdminSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { session: null, error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const userId =
    (session.user as { id?: string }).id ??
    (session.user as { userId?: string }).userId ??
    (session.user as { user_id?: string }).user_id;

  if (!userId || typeof userId !== "string") {
    return {
      session: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true },
  });

  const role = dbUser?.role;

  if (role !== "ADMIN" && role !== "SUPER_ADMIN") {
    return {
      session: null,
      error: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
    };
  }

  return { session, error: null as NextResponse | null };
}

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ postId: string }> },
) {
  try {
    const { session, error } = await getAdminSession();
    if (!session) return error!;

    const { postId } = await params;
    if (!postId) return NextResponse.json({ error: "Missing postId" }, { status: 400 });

    const post = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        user: {
          select: { id: true, name: true, email: true },
        },
        mediaItems: {
          where: { postPlatformId: null },
          select: { id: true, type: true, url: true, order: true },
          orderBy: { order: "asc" },
        },
        platforms: {
          include: {
            mediaItems: {
              select: { id: true, type: true, url: true, order: true },
              orderBy: { order: "asc" },
            },
          },
          orderBy: { platform: "asc" },
        },
        publishedPosts: {
          orderBy: { createdAt: "desc" },
        },
      },
    });

    if (!post) return NextResponse.json({ error: "Post not found" }, { status: 404 });

    return NextResponse.json({ post });
  } catch (err) {
    console.error("Error fetching post for admin:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to fetch post" },
      { status: 500 },
    );
  }
}

export async function PATCH(req: Request, { params }: { params: Promise<{ postId: string }> }) {
  try {
    const { session, error } = await getAdminSession();
    if (!session) return error!;

    const { postId } = await params;
    if (!postId) return NextResponse.json({ error: "Missing postId" }, { status: 400 });

    const body = (await req.json()) as {
      post?: { originalContent?: string; status?: string; deletedAt?: string | null };
      platforms?: { id: string; platformContent: string; status?: string }[];
      publishedPosts?: { id: string; platformPublishedContent?: string }[];
    };

    const updates: Promise<unknown>[] = [];

    if (body.post) {
      const postData: {
        originalContent?: string;
        status?: "DRAFT" | "ACTIVE" | "PUBLISHED" | "FAILED";
        deletedAt?: Date | null;
      } = {};
      if (typeof body.post.originalContent === "string") postData.originalContent = body.post.originalContent;
      if (["DRAFT", "ACTIVE", "PUBLISHED", "FAILED"].includes(body.post.status ?? "")) {
        postData.status = body.post.status as "DRAFT" | "ACTIVE" | "PUBLISHED" | "FAILED";
      }
      if (Object.prototype.hasOwnProperty.call(body.post, "deletedAt")) {
        const value = body.post.deletedAt;
        postData.deletedAt = value ? new Date(value) : null;
      }
      if (Object.keys(postData).length > 0) {
        updates.push(
          prisma.post.update({
            where: { id: postId },
            data: postData,
          }),
        );
      }
    }

    if (Array.isArray(body.platforms)) {
      for (const p of body.platforms) {
        if (!p.id || typeof p.platformContent !== "string") continue;
        const platData: { platformContent?: string; status?: "ACTIVE" | "REMOVED" } = {
          platformContent: p.platformContent,
        };
        if (["ACTIVE", "REMOVED"].includes(p.status ?? "")) {
          platData.status = p.status as "ACTIVE" | "REMOVED";
        }
        updates.push(
          prisma.postPlatform.update({
            where: { id: p.id },
            data: platData,
          }),
        );
      }
    }

    if (Array.isArray(body.publishedPosts)) {
      for (const pp of body.publishedPosts) {
        if (!pp.id || typeof pp.platformPublishedContent !== "string") continue;
        updates.push(
          prisma.postPublished.update({
            where: { id: pp.id },
            data: { platformPublishedContent: pp.platformPublishedContent },
          }),
        );
      }
    }

    await Promise.all(updates);

    const updated = await prisma.post.findUnique({
      where: { id: postId },
      include: {
        user: { select: { id: true, name: true, email: true } },
        mediaItems: {
          where: { postPlatformId: null },
          select: { id: true, type: true, url: true, order: true },
          orderBy: { order: "asc" },
        },
        platforms: {
          include: {
            mediaItems: {
              select: { id: true, type: true, url: true, order: true },
              orderBy: { order: "asc" },
            },
          },
          orderBy: { platform: "asc" },
        },
        publishedPosts: { orderBy: { createdAt: "desc" } },
      },
    });

    return NextResponse.json({ post: updated });
  } catch (err) {
    console.error("Error updating post for admin:", err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to update post" },
      { status: 500 },
    );
  }
}
