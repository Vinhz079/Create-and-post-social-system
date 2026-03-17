import React from "react";
import prisma from "@Create-and-manager-content-system/db";
import type { AdminPlanRow } from "./plans-table";
import { PlansClientSection } from "./plans-client-section";

function formatDate(d: Date): string {
  return d.toLocaleString("vi-VN", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
}

export default async function AdminPlansPage() {
  const rawPlans = await prisma.plan.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      planFeatures: true,
    },
  });

  const rawFeatures = await prisma.feature.findMany({
    where: { isActive: true },
    orderBy: { createdAt: "asc" },
  });

  const plans: AdminPlanRow[] = rawPlans.map((plan) => ({
    id: plan.id,
    code: plan.code,
    name: plan.name,
    price: plan.price,
    isActive: plan.isActive,
    trialDays: plan.trialDays,
    note: plan.description ?? "",
    createdAt: formatDate(plan.createdAt),
  }));

  const planFeaturesByPlanId: Record<
    string,
    {
      featureId: string;
      limitValue: number | null;
      limitInterval: "DAY" | "MONTH" | "YEAR" | "TOTAL" | null;
      isVisible: boolean;
      sortOrder: number;
    }[]
  > = {};

  for (const plan of rawPlans) {
    planFeaturesByPlanId[plan.id] = plan.planFeatures
      .map((pf) => ({
        featureId: pf.featureId,
        limitValue: pf.limitValue,
        limitInterval: pf.limitInterval,
        isVisible: pf.isVisible,
        sortOrder: pf.sortOrder,
      }))
      .sort((a, b) => a.sortOrder - b.sortOrder);
  }

  const featuresForPlan = rawFeatures.map((f) => ({
    id: f.id,
    code: f.code,
    name: f.name,
    isMetered: f.isMetered,
    unit: f.unit ?? "",
  }));

  return (
    <PlansClientSection
      plans={plans}
      features={featuresForPlan}
      planFeaturesByPlanId={planFeaturesByPlanId}
    />
  );
}

