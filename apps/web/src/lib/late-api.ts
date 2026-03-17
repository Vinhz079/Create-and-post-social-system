// Client-side utility functions for Late API calls (via Next.js API routes)

export async function fetchAccounts(): Promise<{ accounts: any[] }> {
  try {
    const response = await fetch("/api/late/accounts", {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      let errorMessage = "Failed to fetch accounts";
      try {
        const errorData = await response.json();
        errorMessage = errorData.error || errorMessage;
      } catch {
        // If response is not JSON, try to get text
        const errorText = await response.text();
        errorMessage = errorText || errorMessage;
      }
      throw new Error(errorMessage);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    // Handle network errors
    if (error instanceof TypeError && error.message.includes("fetch")) {
      throw new Error("Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng.");
    }
    throw error;
  }
}

export async function connectPlatform(platform: string, redirectUrl: string): Promise<{ authUrl: string }> {
  const response = await fetch(
    `/api/late/connect/${platform}?redirect_url=${encodeURIComponent(redirectUrl)}`
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to connect platform");
  }

  return response.json();
}

export async function createPost(payload: {
  content: string;
  title?: string;
  mediaItems?: Array<{ type: string; url: string }>;
  platforms: any[];
  scheduledFor?: string;
  publishNow?: boolean;
  timezone?: string;
}): Promise<any> {
  const response = await fetch("/api/late/posts", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to create post");
  }

  return response.json();
}

export async function ensureLateProfileForCurrentUser(): Promise<{
  profileId: string;
  providerAccountId: string;
  created: boolean;
}> {
  const response = await fetch("/api/late/profile/ensure", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(error.error || "Failed to ensure Late profile");
  }

  return response.json();
}

/**
 * Upload media file to Late storage using presigned URL
 * @param file - File object from input or Blob
 * @returns publicUrl - The hosted URL to use in mediaItems
 */
export async function uploadMediaToLate(file: File | Blob): Promise<string> {
  try {
    // Bước 1: Lấy presigned URL từ API route
    const filename = file instanceof File ? file.name : `media_${Date.now()}`;
    const contentType = file.type || "application/octet-stream";
    const size = file.size;

    const presignRes = await fetch("/api/late/media/presign", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        filename,
        contentType,
        size,
      }),
    });

    if (!presignRes.ok) {
      const error = await presignRes.json();
      throw new Error(error.error || "Presign failed");
    }

    const { uploadUrl, publicUrl } = await presignRes.json();

    if (!uploadUrl || !publicUrl) {
      throw new Error("Invalid presigned URL response");
    }

    // Bước 2: Upload file trực tiếp lên uploadUrl (PUT)
    const uploadRes = await fetch(uploadUrl, {
      method: "PUT",
      body: file,
      headers: {
        "Content-Type": contentType,
      },
    });

    if (!uploadRes.ok) {
      const errorText = await uploadRes.text();
      throw new Error(`Upload failed: ${uploadRes.status} ${uploadRes.statusText} - ${errorText}`);
    }

    // Trả về publicUrl để dùng trong mediaItems
    return publicUrl;
  } catch (error) {
    // Handle network errors
    if (error instanceof TypeError && error.message.includes("fetch")) {
      throw new Error("Không thể kết nối đến server. Vui lòng kiểm tra kết nối mạng.");
    }
    throw error;
  }
}

export async function disconnectAccount(accountId: string): Promise<any> {
    const response = await fetch(`/api/late/accounts/${accountId}`, {
        method: "DELETE",
        headers: {
            "Content-Type": "application/json",
        },
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || "Failed to disconnect account");
    }

    return response.json();
}

