import { protectedProcedure, publicProcedure, router } from "../index";
import prisma from "@Create-and-manager-content-system/db";

type MeResponse = {
  id: string;
  name: string | null;
  email: string | null;
  language: string | null;
  timezone: string | null;
  role: string | null;
};

export const appRouter = router({
  healthCheck: publicProcedure.query(() => {
    return "OK";
  }),
  privateData: protectedProcedure.query(({ ctx }) => {
    return {
      message: "This is private",
      user: ctx.session.user,
    };
  }),
  me: protectedProcedure.query(
    async ({ ctx }): Promise<MeResponse | null> => {
      const userId = ctx.session.user.id;

      const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
          id: true,
          name: true,
          email: true,
          language: true,
          timezone: true,
          role: true,
        },
      });

      if (!user) {
        return null;
      }

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        language: user.language,
        timezone: user.timezone,
        role: user.role,
      };
    },
  ),
});
export type AppRouter = typeof appRouter;
