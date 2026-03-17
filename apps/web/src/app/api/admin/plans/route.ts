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

export async function POST(req: Request) {
  try {
    const { session, error } = await getAdminSession();
    if (!session) return error!;

    const body = (await req.json().catch(() => ({}))) as {
      code?: string;
      name?: string;
      description?: string | null;
      price?: number;
      billingCycle?: "MONTHLY" | "YEARLY";
      trialDays?: number;
      planFeatures?: {
        featureId: string;
        limitValue: number | null;
        limitInterval: "DAY" | "MONTH" | "YEAR" | "TOTAL" | null;
        isVisible: boolean;
        sortOrder: number;
      }[];
    };

    const code = body.code?.trim();
    const name = body.name?.trim();
    const description = body.description?.trim() || null;
    const price = typeof body.price === "number" ? body.price : Number.NaN;
    const billingCycle = body.billingCycle ?? "MONTHLY";
    const trialDays = typeof body.trialDays === "number" ? body.trialDays : 0;
    const planFeatures = Array.isArray(body.planFeatures) ? body.planFeatures : [];

    if (!code || !name) {
      return NextResponse.json(
        { error: "Mã gói và tên gói là bắt buộc" },
        { status: 400 },
      );
    }

    if (!Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        { error: "Giá gói không hợp lệ" },
        { status: 400 },
      );
    }

    if (billingCycle !== "MONTHLY" && billingCycle !== "YEARLY") {
      return NextResponse.json(
        { error: "Chu kỳ thanh toán không hợp lệ" },
        { status: 400 },
      );
    }

    if (!Number.isFinite(trialDays) || trialDays < 0) {
      return NextResponse.json(
        { error: "Số ngày dùng thử không hợp lệ" },
        { status: 400 },
      );
    }

    const cleanedPlanFeatures = planFeatures
      .filter((pf) => typeof pf.featureId === "string" && pf.featureId.trim())
      .map((pf) => {
        const limitValue =
          typeof pf.limitValue === "number" && Number.isFinite(pf.limitValue) && pf.limitValue >= 0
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

    try {
      const plan = await prisma.plan.create({
        data: {
          code,
          name,
          description,
          price,
          billingCycle,
          trialDays,
          planFeatures:
            cleanedPlanFeatures.length > 0
              ? {
                  create: cleanedPlanFeatures,
                }
              : undefined,
        },
        include: {
          planFeatures: true,
        },
      });

      return NextResponse.json(
        {
          message: "Đã tạo gói mới thành công",
          plan,
        },
        { status: 201 },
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
    console.error("Error in POST /api/admin/plans:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}

