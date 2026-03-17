import { env } from "@Create-and-manager-content-system/env/server";
import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../prisma/generated/client";

const adapter = new PrismaPg({ connectionString: env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// Tự động tạo Late profile + ProviderAccount khi user được tạo lần đầu (nếu client hỗ trợ middleware)
const prismaAny = prisma as any;

if (typeof prismaAny.$use === "function") {
  prismaAny.$use(async (params: any, next: any) => {
  const result = await next(params);

  try {
    // Chỉ xử lý sau khi tạo mới User
    if (params.model === "User" && params.action === "create") {
      const user = result as { id: string; name?: string | null; email?: string | null };

      if (!env.LATE_API_KEY) {
        console.error("[Late] Missing LATE_API_KEY, skip creating profile");
        return result;
      }

      const profileName = user.name || user.email || "Late Profile";

      const fetchFn = (globalThis as any).fetch as
        | ((
            input: any,
            init?: any,
          ) => Promise<{ ok: boolean; status: number; statusText: string; json(): Promise<unknown> }>)
        | undefined;

      if (!fetchFn) {
        console.error("[Late] global fetch is not available, skip creating profile");
        return result;
      }

      const response = await fetchFn("https://getlate.dev/api/v1/profiles", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${env.LATE_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: profileName,
          description: `Profile cho user ${user.email ?? user.id}`,
        }),
      });

      if (!response.ok) {
        console.error("[Late] Failed to create profile:", response.status, response.statusText);
        return result;
      }

      const data: any = await response.json();
      const profileId = data?._id;

      if (!profileId) {
        console.error("[Late] Profile response missing _id, skip creating ProviderAccount");
        return result;
      }

      // Tạo ProviderAccount gắn với user, dùng providerUserId = Late profile _id
      await prismaAny.providerAccount.create({
        data: {
          userId: user.id,
          providerUserId: profileId,
          // provider sẽ dùng default LATE trong schema
        },
      });
    }
  } catch (error) {
    console.error("[Late] Error during profile/ProviderAccount creation:", error);
  }

    return result;
  });
}

export default prisma;
