export type DraftMediaItem = { type: "image" | "video"; url: string };

export type DraftPlatformInput = {
  platform: string; // instagram|facebook|threads|twitter|x|tiktok|youtube|linkedin
  platformContent?: string;
  mediaItems?: DraftMediaItem[];
};

export type DraftPostDetail = {
  id: string;
  originalContent: string;
  createdAt: string;
  updatedAt: string;
  mediaItems: Array<{ type: string; url: string; order: number }>;
  platforms: Array<{
    id: string;
    platform: string;
    platformContent: string;
    status: string;
    mediaItems: Array<{ type: string; url: string; order: number }>;
  }>;
};

export async function createDraftPost(input: {
  originalContent: string;
  mediaItems?: DraftMediaItem[];
  platforms?: DraftPlatformInput[];
}): Promise<{ postId: string }> {
  const res = await fetch("/api/posts/draft", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to create draft post");
  }

  return res.json();
}

export async function fetchDraftPostDetail(postId: string): Promise<{ post: DraftPostDetail }> {
  const res = await fetch(`/api/posts/draft/${encodeURIComponent(postId)}`, {
    method: "GET",
    headers: { "Content-Type": "application/json" },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to fetch draft post detail");
  }

  return res.json();
}

export async function updateDraftPost(input: {
  postId: string;
  originalContent?: string;
  mediaItems?: DraftMediaItem[];
  platforms?: DraftPlatformInput[];
}): Promise<{ ok: true; postId: string }> {
  const res = await fetch("/api/posts/draft", {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Failed to update draft post");
  }

  return res.json();
}

