import { NextResponse } from "next/server";
import { headers } from "next/headers";

import { auth } from "@Create-and-manager-content-system/auth";
import prisma from "@Create-and-manager-content-system/db";

type RouteParams = {
  params: Promise<{
    id: string;
  }>;
};

async function getAdminSession() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return { session: null, error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const userId =
    (session.user as any).id ??
    (session.user as any).userId ??
    (session.user as any).user_id;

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

export async function PATCH(req: Request, { params }: RouteParams) {
  try {
    const { session, error } = await getAdminSession();
    if (!session) return error!;

    const { id } = await params;

    const body = (await req.json().catch(() => ({}))) as {
      code?: string;
      name?: string;
      description?: string | null;
      price?: number;
      billingCycle?: "MONTHLY" | "YEARLY";
      trialDays?: number;
      isActive?: boolean;
      planFeatures?: {
        featureId: string;
        limitValue: number | null;
        limitInterval: "DAY" | "MONTH" | "YEAR" | "TOTAL" | null;
        isVisible: boolean;
        sortOrder: number;
      }[];
    };

    const data: {
      code?: string;
      name?: string;
      description?: string | null;
      price?: number;
      billingCycle?: "MONTHLY" | "YEARLY";
      trialDays?: number;
      isActive?: boolean;
    } = {};

    if (typeof body.code === "string") data.code = body.code.trim();
    if (typeof body.name === "string") data.name = body.name.trim();
    if (typeof body.description === "string" || body.description === null) {
      data.description = body.description?.trim() || null;
    }
    if (typeof body.price === "number") data.price = body.price;
    if (body.billingCycle === "MONTHLY" || body.billingCycle === "YEARLY") {
      data.billingCycle = body.billingCycle;
    }
    if (typeof body.trialDays === "number") data.trialDays = body.trialDays;
    if (typeof body.isActive === "boolean") data.isActive = body.isActive;

    const planFeatures = Array.isArray(body.planFeatures) ? body.planFeatures : undefined;

    const hasPlanFieldUpdates = Object.keys(data).length > 0;
    const hasPlanFeatureUpdates = planFeatures !== undefined;

    if (!hasPlanFieldUpdates && !hasPlanFeatureUpdates) {
      return NextResponse.json(
        { error: "No fields to update" },
        { status: 400 },
      );
    }

    let cleanedPlanFeatures:
      | {
          featureId: string;
          limitValue: number | null;
          limitInterval: "DAY" | "MONTH" | "YEAR" | "TOTAL" | null;
          isVisible: boolean;
          sortOrder: number;
        }[]
      | undefined;

    if (hasPlanFeatureUpdates) {
      cleanedPlanFeatures = (planFeatures ?? [])
        .filter((pf) => typeof pf.featureId === "string" && pf.featureId.trim())
        .map((pf) => {
          const limitValue =
            typeof pf.limitValue === "number" &&
            Number.isFinite(pf.limitValue) &&
            pf.limitValue >= 0
              ? pf.limitValue
              : null;

          const limitInterval =
            pf.limitInterval === "DAY" ||
            pf.limitInterval === "MONTH" ||
            pf.limitInterval === "YEAR" ||
            pf.limitInterval === "TOTAL"
              ? pf.limitInterval
              : null;

          return {
            featureId: pf.featureId.trim(),
            limitValue,
            limitInterval,
            isVisible: Boolean(pf.isVisible),
            sortOrder: typeof pf.sortOrder === "number" ? pf.sortOrder : 0,
          };
        });
    }

    try {
      const plan = await prisma.plan.update({
        where: { id },
        data: {
          ...data,
          ...(hasPlanFeatureUpdates
            ? {
                planFeatures: {
                  deleteMany: {},
                  ...(cleanedPlanFeatures && cleanedPlanFeatures.length > 0
                    ? {
                        create: cleanedPlanFeatures,
                      }
                    : {}),
                },
              }
            : {}),
        },
        include: {
          planFeatures: true,
        },
      });

      return NextResponse.json(
        {
          message: "Đã cập nhật gói thành công",
          plan,
        },
        { status: 200 },
      );
    } catch (err: any) {
      if (err?.code === "P2002") {
        return NextResponse.json(
          { error: "Mã gói đã tồn tại. Vui lòng chọn mã khác." },
          { status: 409 },
        );
      }
      throw err;
    }
  } catch (error) {
    console.error("Error in PATCH /api/admin/plans/[id]:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

