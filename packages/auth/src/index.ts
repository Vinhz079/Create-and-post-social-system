import prisma from "@Create-and-manager-content-system/db";
import { env } from "@Create-and-manager-content-system/env/server";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),

  trustedOrigins: [env.CORS_ORIGIN],
  emailAndPassword: {
    enabled: true,
  },
  plugins: [nextCookies()],
  callbacks: {
    // Đảm bảo các field tuỳ chỉnh như role, status, language, timezone có trên session.user
    session: ({ session, user }: { session: any, user: any }) => {
      return {
        ...session,
        user: {
          ...session.user,
          // Prisma User.role / User.status từ schema auth.prisma
          role: (user as any).role,
          status: (user as any).status,
          language: (user as any).language,
          timezone: (user as any).timezone,
        },
      };
    },
  },
});
