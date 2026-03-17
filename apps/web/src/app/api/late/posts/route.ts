import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { headers } from "next/headers";
import sharp from "sharp";

import prisma from "@Create-and-manager-content-system/db";
import { auth } from "@Create-and-manager-content-system/auth";

const LATE_API_BASE = process.env.NEXT_PUBLIC_LATE_API_BASE || "https://getlate.dev";
const LATE_API_KEY = process.env.LATE_API_KEY;

const INSTAGRAM_MIN_RATIO = 4 / 5; // 0.8 (4:5 portrait)
const INSTAGRAM_MAX_RATIO = 1.91; // ~1.91:1 landscape

async function savePostResponse(data: any) {
  try {
    const saveDir = join(process.cwd(), "public", "save");
    await mkdir(saveDir, { recursive: true });

    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    const postId = data._id || data.id || data.post?._id || "unknown";
    const filename = `post_${postId}_${timestamp}.json`;
    const filepath = join(saveDir, filename);

    // Save full response with all metadata
    const saveData = {
      postId,
      timestamp: new Date().toISOString(),
      fullResponse: data, // Save complete response from Late API
      // Include all fields from response
      posts: data.posts || (Array.isArray(data) ? data : [data]),
    };

    await writeFile(filepath, JSON.stringify(saveData, null, 2), "utf-8");
    console.log("Saved post response to:", filepath);
    return filepath;
  } catch (error) {
    console.error("Error saving post response:", error);
    // Don't throw, just log - we don't want to fail the request if saving fails
    return null;
  }
}

function normalizePlatformKey(platform: string): string {
  return (platform || "").trim().toLowerCase();
}

function isInstagramPlatform(platform: string): boolean {
  const key = normalizePlatformKey(platform);
  // Be tolerant: some providers may return variants like "instagram_business"
  return key === "instagram" || key === "ig" || key.startsWith("instagram");
}

function looksLikeImageUrl(url: string): boolean {
  const u = (url || "").trim().toLowerCase();
  if (!u) return false;
  if (u.startsWith("data:image/")) return true;
  // ignore query string when checking extension
  const q = u.split("?")[0];
  return q.endsWith(".jpg") || q.endsWith(".jpeg") || q.endsWith(".png") || q.endsWith(".webp") || q.endsWith(".gif");
}

function isImageMediaItem(
  item: { type?: string; url?: string } | null | undefined,
): item is { type?: string; url: string } {
  if (!item || !item.url) return false;
  const type = (item.type || "").toString().trim().toLowerCase();
  if (type === "video" || type.includes("video")) return false;
  if (type === "image" || type.includes("image") || type === "photo") return true;
  // If type is missing/unknown, infer from url
  return looksLikeImageUrl(item.url);
}

async function presignLateMedia(
  apiKey: string,
  payload: { filename: string; contentType: string; size?: number },
): Promise<{ uploadUrl: string; publicUrl: string }> {
  const response = await fetch(`${LATE_API_BASE}/api/v1/media/presign`, {
    method: "POST",
    headers: {
      "Authorization": `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Late presign failed: ${error}`);
  }

  const data = await response.json();
  if (!data?.uploadUrl || !data?.publicUrl) {
    throw new Error("Late presign returned invalid response");
  }

  return { uploadUrl: data.uploadUrl, publicUrl: data.publicUrl };
}

async function uploadBytesToLate(
  apiKey: string,
  bytes: Buffer,
  opts: { filename: string; contentType: string },
): Promise<string> {
  const { uploadUrl, publicUrl } = await presignLateMedia(apiKey, {
    filename: opts.filename,
    contentType: opts.contentType,
    size: bytes.byteLength,
  });

  const putRes = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Type": opts.contentType,
      "Content-Length": String(bytes.byteLength),
    },
    // `fetch` typing in Next/DOM libs doesn't accept Node.js `Buffer` directly.
    body: new Uint8Array(bytes),
  });

  if (!putRes.ok) {
    const errText = await putRes.text().catch(() => "");
    throw new Error(`Late upload failed: ${putRes.status} ${putRes.statusText} ${errText}`);
  }

  return publicUrl;
}

async function readImageBytesFromUrl(url: string): Promise<Buffer> {
  const trimmed = (url || "").trim();
  if (!trimmed) throw new Error("Empty image URL");

  // Support data URLs (some client flows keep base64 until publish time)
  if (trimmed.startsWith("data:")) {
    const match = trimmed.match(/^data:([^;]+);base64,(.*)$/);
    if (!match) {
      throw new Error("Invalid data URL format (expected base64)");
    }
    return Buffer.from(match[2], "base64");
  }

  const res = await fetch(trimmed);
  if (!res.ok) {
    throw new Error(`Failed to fetch image: ${res.status} ${res.statusText}`);
  }
  const ab = await res.arrayBuffer();
  return Buffer.from(ab);
}

async function ensureInstagramImageAspectAndUpload(
  apiKey: string,
  imageUrl: string,
  logLabel: string,
): Promise<string> {
  const inputBytes = await readImageBytesFromUrl(imageUrl);

  // rotate() applies EXIF orientation so dimensions match what IG will display.
  const rotated = sharp(inputBytes, { failOn: "none" }).rotate();
  const meta = await rotated.metadata();
  const width = meta.width;
  const height = meta.height;

  if (!width || !height) {
    throw new Error("Cannot read image dimensions");
  }

  const ratio = width / height;
  if (ratio >= INSTAGRAM_MIN_RATIO && ratio <= INSTAGRAM_MAX_RATIO) {
    return imageUrl;
  }

  let extractLeft = 0;
  let extractTop = 0;
  let extractWidth = width;
  let extractHeight = height;

  if (ratio < INSTAGRAM_MIN_RATIO) {
    // Too tall: crop top/bottom to reach 4:5
    extractHeight = Math.floor(width / INSTAGRAM_MIN_RATIO);
    extractTop = Math.max(0, Math.floor((height - extractHeight) / 2));
  } else if (ratio > INSTAGRAM_MAX_RATIO) {
    // Too wide: crop left/right to reach 1.91:1
    extractWidth = Math.floor(height * INSTAGRAM_MAX_RATIO);
    extractLeft = Math.max(0, Math.floor((width - extractWidth) / 2));
  }

  extractWidth = Math.max(1, Math.min(extractWidth, width - extractLeft));
  extractHeight = Math.max(1, Math.min(extractHeight, height - extractTop));

  console.log(
    `[IG] ${logLabel}: cropping ${width}x${height} (ratio ${ratio.toFixed(3)}) -> ` +
      `${extractWidth}x${extractHeight} (target ratio ${(extractWidth / extractHeight).toFixed(3)})`,
  );

  const outputBytes = await rotated
    .extract({ left: extractLeft, top: extractTop, width: extractWidth, height: extractHeight })
    .jpeg({ quality: 92, mozjpeg: true })
    .toBuffer();

  const publicUrl = await uploadBytesToLate(apiKey, outputBytes, {
    filename: `instagram-${Date.now()}-${Math.random().toString(16).slice(2)}.jpg`,
    contentType: "image/jpeg",
  });

  return publicUrl;
}

async function ensureInstagramMediaItems(
  apiKey: string,
  mediaItems: Array<{ type?: string; url?: string }>,
  logPrefix: string,
): Promise<Array<{ type?: string; url?: string }>> {
  return await Promise.all(
    mediaItems.map(async (item, idx) => {
      if (!isImageMediaItem(item)) return item;
      try {
        const url = await ensureInstagramImageAspectAndUpload(apiKey, item.url, `${logPrefix} image#${idx + 1}`);
        return { ...item, url };
      } catch (err) {
        console.warn(`[IG] ${logPrefix} image#${idx + 1}: failed to ensure aspect ratio`, err);
        throw new Error(
          `Instagram Image ${idx + 1}: không thể tự động crop/resize để đúng tỉ lệ. ` +
            `Vui lòng crop ảnh về 4:5 hoặc 1:1 trước khi đăng (ảnh dạng Story 9:16 thường sẽ lỗi).`,
        );
      }
    }),
  );
}

function toSocialPlatformEnum(platform: string): string {
  const raw = (platform || "").trim().toUpperCase();
  if (!raw) return "";
  if (raw === "X") return "TWITTER";
  if (raw === "TWITTER") return "TWITTER";
  if (raw === "INSTAGRAM") return "INSTAGRAM";
  if (raw === "FACEBOOK") return "FACEBOOK";
  if (raw === "THREADS") return "THREADS";
  if (raw === "TIKTOK") return "TIKTOK";
  if (raw === "YOUTUBE") return "YOUTUBE";
  if (raw === "LINKEDIN") return "LINKEDIN";
  return raw;
}

function normalizeUrlForDb(url: unknown): string {
  if (typeof url !== "string") return "";
  const trimmed = url.trim();
  if (!trimmed) return "";
  // Do not persist ephemeral client URLs.
  if (trimmed.startsWith("blob:")) return "";
  // Allow data URLs only if you truly want huge DB rows; we avoid persisting them.
  if (trimmed.startsWith("data:")) return "";
  return trimmed;
}

function normalizeDbMediaItems(
  items: unknown,
): Array<{ type: string; url: string; order: number }> {
  if (!Array.isArray(items)) return [];
  return items
    .map((it: any, order: number) => ({
      type: typeof it?.type === "string" ? it.type : "unknown",
      url: normalizeUrlForDb(it?.url),
      order,
    }))
    .filter((it) => !!it.url);
}

function mediaListsEqual(
  a: Array<{ type: string; url: string }>,
  b: Array<{ type: string; url: string }>,
): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if ((a[i]?.type || "unknown") !== (b[i]?.type || "unknown")) return false;
    if ((a[i]?.url || "") !== (b[i]?.url || "")) return false;
  }
  return true;
}

async function persistMediaItemsForPublish(opts: {
  localPostId: string;
  userId: string;
  topLevelMediaItems: unknown;
  platforms: unknown;
}) {
  const defaultMedia = normalizeDbMediaItems(opts.topLevelMediaItems);

  // Dedupe by platform (the payload may contain multiple accounts per platform)
  const perPlatform = new Map<string, any>();
  if (Array.isArray(opts.platforms)) {
    for (const p of opts.platforms as any[]) {
      const platformEnum = toSocialPlatformEnum(p?.platform);
      if (!platformEnum) continue;
      if (!perPlatform.has(platformEnum)) perPlatform.set(platformEnum, p);
    }
  }

  await prisma.$transaction(async (tx) => {
    const post = await tx.post.findFirst({
      where: { id: opts.localPostId, userId: opts.userId },
      select: { id: true },
    });
    if (!post) return;

    // Always persist default media (post-level, postPlatformId = null)
    await tx.mediaItem.deleteMany({
      where: { postId: post.id, postPlatformId: null },
    });
    if (defaultMedia.length > 0) {
      await tx.mediaItem.createMany({
        data: defaultMedia.map((m) => ({
          postId: post.id,
          postPlatformId: null,
          type: m.type,
          url: m.url,
          order: m.order,
        })),
      });
    }

    for (const [platformEnum, p] of perPlatform.entries()) {
      // Late API uses customMedia for platform-specific media override
      const platformMediaRaw = (p && (Object.prototype.hasOwnProperty.call(p, "customMedia") || Object.prototype.hasOwnProperty.call(p, "mediaItems")))
        ? ((p as any).customMedia ?? (p as any).mediaItems)
        : undefined;

      const isInstagram = platformEnum === "INSTAGRAM";
      const platformMedia = (isInstagram && platformMediaRaw === undefined)
        ? defaultMedia
        : normalizeDbMediaItems(platformMediaRaw);
      const isCustom =
        platformMediaRaw !== undefined &&
        !mediaListsEqual(
          platformMedia.map((x) => ({ type: x.type, url: x.url })),
          defaultMedia.map((x) => ({ type: x.type, url: x.url })),
        );

      // Rule:
      // - Always save Instagram media (even if equals default)
      // - Other platforms: save only when custom/edited (client explicitly sent mediaItems and differs from default)
      if (!isInstagram && !isCustom) continue;

      const postPlatform = await tx.postPlatform.upsert({
        where: {
          postId_platform: {
            postId: post.id,
            platform: platformEnum as any,
          },
        },
        create: {
          userId: opts.userId,
          postId: post.id,
          platform: platformEnum as any,
          platformContent: typeof (p?.customContent ?? p?.content) === "string" ? (p.customContent ?? p.content) : "",
          status: "ACTIVE",
        },
        update: {
          platformContent: typeof (p?.customContent ?? p?.content) === "string" ? (p.customContent ?? p.content) : undefined,
          status: "ACTIVE",
        },
      });

      await tx.mediaItem.deleteMany({ where: { postPlatformId: postPlatform.id } });
      if (platformMedia.length > 0) {
        await tx.mediaItem.createMany({
          data: platformMedia.map((m) => ({
            postId: post.id,
            postPlatformId: postPlatform.id,
            type: m.type,
            url: m.url,
            order: m.order,
          })),
        });
      }
    }
  });
}

type InitialPostPublishedRecord = {
  id: string;
  platform: string;
};

async function createInitialPostPublishedRecords(opts: {
  localPostId?: string;
  userId: string;
  payload: any;
  postMethod: "NOW" | "SCHEDULE" | "QUEUE";
}): Promise<InitialPostPublishedRecord[]> {
  const results: InitialPostPublishedRecord[] = [];

  if (!opts.localPostId) return results;

  const platforms = Array.isArray(opts.payload?.platforms) ? opts.payload.platforms : [];

  for (const p of platforms as any[]) {
    const platformEnum = toSocialPlatformEnum(p?.platform);
    if (!platformEnum) continue;

    const snapshotContent =
      typeof (p?.customContent ?? p?.content) === "string"
        ? (p.customContent ?? p.content)
        : typeof opts.payload?.content === "string"
          ? opts.payload.content
          : "";

    const created = await prisma.postPublished.create({
      data: {
        userId: opts.userId,
        postId: opts.localPostId,
        providerName: "LATE",
        platform: platformEnum as any,
        platformPublishedContent: snapshotContent,
        postMethod: opts.postMethod,
        status: "processing",
        providerPublishAttempts: 0,
      },
      select: {
        id: true,
        platform: true,
      },
    });

    results.push({ id: created.id, platform: created.platform as any });
  }

  return results;
}

async function savePostPublishedRecords(
  localPostId: string,
  userId: string,
  data: any,
  postMethod: "NOW" | "SCHEDULE" | "QUEUE",
  initialRecords: InitialPostPublishedRecord[] = [],
) {
  try {
    const initialByPlatform = new Map<string, string[]>();
    for (const r of initialRecords) {
      const key = (r.platform || "").toString();
      const arr = initialByPlatform.get(key) ?? [];
      arr.push(r.id);
      initialByPlatform.set(key, arr);
    }

    const posts = data.posts || (data.post ? [data] : []);

    for (const postWrapper of posts) {
      const latePost = postWrapper.post || postWrapper;
      if (!latePost || !latePost.platforms) continue;

      const providerPostId = latePost._id?.toString() || "";
      for (const platform of latePost.platforms) {
        const platformEnum = toSocialPlatformEnum(platform.platform);
        if (!platformEnum) continue;

        // Determine scheduling per-platform (fall back to post-level if needed)
        const platformScheduledForStr = platform.scheduledFor || latePost.scheduledFor || null;
        const platformScheduledForDate = platformScheduledForStr ? new Date(platformScheduledForStr) : null;

        const platformUserName = platform.accountId?.username || platform.accountId?.displayName || platform.platformSpecificData?.tiktokUsername || null;
        const platformUserId = platform.platformSpecificData?.__platformUserIdSnapshot || null;

        const idsForPlatform = initialByPlatform.get(platformEnum) ?? [];
        const existingId = idsForPlatform.shift();
        if (idsForPlatform.length === 0) {
          initialByPlatform.delete(platformEnum);
        } else {
          initialByPlatform.set(platformEnum, idsForPlatform);
        }

        // Content from API response → providerReturnedContent (content thực tế provider trả về)
        const apiContent =
          typeof (platform.customContent ?? platform.content) === "string"
            ? (platform.customContent ?? platform.content)
            : typeof latePost.content === "string"
              ? latePost.content
              : "";

        const commonData = {
          providerPostId,
          platformUserName,
          platformUserId,
          timezone: latePost.timezone || null,
          postMethod,
          scheduledFor: platformScheduledForDate,
          platformPublishedAt: platform.publishedAt ? new Date(platform.publishedAt) : null,
          status: platform.status || "created",
          providerPublishAttempts: platform.publishAttempts || 0,
          platformPostUrl: platform.platformPostUrl || null,
          providerReturnedContent: apiContent || undefined,
        };

        if (existingId) {
          // Update: giữ nguyên platformPublishedContent (content gốc khi đăng), chỉ cập nhật providerReturnedContent từ API
          await prisma.postPublished.update({
            where: { id: existingId },
            data: commonData,
          });
        } else {
          // Create mới: không có initial record (ví dụ post từ nguồn khác), dùng content từ API cho cả hai
          await prisma.postPublished.create({
            data: {
              userId,
              postId: localPostId,
              providerName: "LATE",
              platform: platformEnum as any,
              platformPublishedContent: apiContent,
              ...commonData,
            },
          });
        }
      }
    }
  } catch (error) {
    console.error("Error saving PostPublished records:", error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    const apiKey = LATE_API_KEY;

    if (!apiKey) {
      return NextResponse.json(
        { error: "LATE_API_KEY must be set in environment variables" },
        { status: 500 },
      );
    }

    const providerAccount = await prisma.providerAccount.findFirst({
      where: {
        userId,
        provider: "LATE",
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const profileId = providerAccount?.providerUserId;

    if (!profileId) {
      return NextResponse.json(
        { error: "Late profile not found for current user" },
        { status: 400 },
      );
    }

    const payload = await request.json();

    // Determine postMethod based on user choice (publish now vs schedule)
    let postMethod: "NOW" | "SCHEDULE" | "QUEUE" = "NOW";
    if (payload && typeof payload === "object") {
      if (payload.publishNow === true) {
        postMethod = "NOW";
      } else if (payload.scheduledFor) {
        postMethod = "SCHEDULE";
      }
    }

    // Debug logs
    console.log("=== POST /api/late/posts ===");
    console.log("Profile ID used:", profileId);
    console.log("Full payload:", JSON.stringify(payload, null, 2));
    console.log("Platforms sent:", JSON.stringify(payload.platforms, null, 2));

    // Validate and log account info (but don't block - let Late API validate)
    if (payload.platforms && Array.isArray(payload.platforms)) {
      for (const platform of payload.platforms) {
        const accountId = typeof platform.accountId === 'string'
          ? platform.accountId
          : (platform.accountId?._id || platform.accountId?.id || platform.accountId);
        const account = platform.account || platform.accountId;

        if (account) {
          const accountProfileId = typeof account.profileId === 'object' && account.profileId !== null
            ? account.profileId._id
            : account.profileId;

          console.log("Account validation:", {
            accountId,
            accountIdType: typeof accountId,
            platform: platform.platform,
            accountProfileId,
            expectedProfileId: profileId,
            match: accountProfileId === profileId,
            hasAccountObject: !!account,
          });
        }
      }
    }

    const { localPostId, ...restPayload } = payload;

    // Transform to Late API format: single POST, platform-specific overrides via customContent/customMedia
    // See docs/note.md - Late expects customContent (text override) and customMedia (media override) per platform
    const cleanedPayload = {
      ...restPayload,
      platforms: restPayload.platforms?.map((p: any) => {
        let accountId = p.accountId;
        if (!accountId && p.account) {
          accountId = p.account;
        }

        // Strip internal client flags and map to Late API format
        const { account, _isCustomMedia, _isInstagram, content: platformContent, mediaItems: platformMedia, ...rest } = p;

        const platformObj: Record<string, any> = {
          ...rest,
          platform: p.platform,
          accountId: accountId,
        };

        // Late API: customContent overrides top-level content for this platform
        if (typeof platformContent === "string" && platformContent.trim()) {
          platformObj.customContent = platformContent.trim();
        }

        // Late API: customMedia overrides top-level mediaItems for this platform
        if (Array.isArray(platformMedia) && platformMedia.length > 0) {
          platformObj.customMedia = platformMedia;
        }

        return platformObj;
      }),
    };

    console.log("Cleaned payload:", JSON.stringify(cleanedPayload, null, 2));

    // Server-side safety net:
    // Ensure any Instagram-bound image meets IG aspect ratio before calling Late API.
    // This covers cases where client-side crop is skipped (URL media, stale File map, other UI flows).
    const hasInstagram = Array.isArray(cleanedPayload.platforms) && cleanedPayload.platforms.some((p: any) => isInstagramPlatform(p?.platform));
    if (hasInstagram) {
      // Some Late payloads use top-level `mediaItems` as the canonical list.
      // If Instagram is included, we must ensure the canonical list is IG-safe too.
      if (Array.isArray((cleanedPayload as any).mediaItems) && (cleanedPayload as any).mediaItems.length > 0) {
        (cleanedPayload as any).mediaItems = await ensureInstagramMediaItems(
          apiKey,
          (cleanedPayload as any).mediaItems,
          "topLevel(mediaItems)",
        );
      }

      cleanedPayload.platforms = await Promise.all(
        cleanedPayload.platforms.map(async (p: any, platformIndex: number) => {
          if (!isInstagramPlatform(p?.platform)) return p;

          const mediaToUse: Array<{ type?: string; url?: string }> =
            Array.isArray(p?.customMedia) ? p.customMedia : (Array.isArray((cleanedPayload as any).mediaItems) ? (cleanedPayload as any).mediaItems : []);

          if (!mediaToUse.length) return p;

          const ensured = await ensureInstagramMediaItems(
            apiKey,
            mediaToUse,
            `platform[${platformIndex}](${String(p?.platform || "instagram")})`,
          );

          return {
            ...p,
            customMedia: ensured,
          };
        }),
      );
    }

    // Persist media URLs into DB for the linked draft post.
    // Rule: always save default media + Instagram; other platforms only if edited/custom.
    if (localPostId) {
      try {
        await persistMediaItemsForPublish({
          localPostId,
          userId,
          topLevelMediaItems: (cleanedPayload as any).mediaItems,
          platforms: cleanedPayload.platforms,
        });
      } catch (e) {
        console.error("Failed to persist media items for publish:", e);
        // Don't block publishing if persistence fails; Late API call should still proceed.
      }
    }

    let initialPostPublishedRecords: InitialPostPublishedRecord[] = [];
    if (localPostId) {
      try {
        initialPostPublishedRecords = await createInitialPostPublishedRecords({
          localPostId,
          userId,
          payload: cleanedPayload,
          postMethod,
        });
      } catch (e) {
        console.error("Failed to create initial PostPublished records:", e);
      }
    }

    const url = `${LATE_API_BASE}/api/v1/posts`;
    console.log("Creating post at:", url);

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(cleanedPayload),
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Failed to create post: ${error}`);
    }

    const data = await response.json();

    // Log full response for debugging
    console.log("=== Full Post Response ===");
    console.log(JSON.stringify(data, null, 2));

    // Save response to file (includes full response)
    await savePostResponse(data);

    if (localPostId) {
      await savePostPublishedRecords(localPostId, userId, data, postMethod, initialPostPublishedRecords);
    }

    return NextResponse.json(data);
  } catch (error) {
    console.error("Error creating post:", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Failed to create post" },
      { status: 500 }
    );
  }
}

