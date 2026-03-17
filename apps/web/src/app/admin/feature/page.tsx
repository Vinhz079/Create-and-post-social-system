import React from "react";
import prisma from "@Create-and-manager-content-system/db";
import type { AdminFeatureRow } from "./feature-table";
import { FeatureClientSection } from "./feature-client-section";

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

export default async function AdminFeaturePage() {
  const rawFeatures = await prisma.feature.findMany({
    orderBy: { createdAt: "asc" },
  });

  const features: AdminFeatureRow[] = rawFeatures.map((feature) => ({
    id: feature.id,
    code: feature.code,
    name: feature.name,
    description: feature.description ?? "",
    unit: feature.unit ?? "",
    isMetered: feature.isMetered,
    isActive: feature.isActive,
    createdAt: formatDate(feature.createdAt),
  }));

  return <FeatureClientSection features={features} />;
}
