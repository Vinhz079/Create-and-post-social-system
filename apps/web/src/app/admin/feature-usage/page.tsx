import React from "react";
import prisma from "@Create-and-manager-content-system/db";

export default async function AdminFeatureUsagePage() {
  const usages = await prisma.featureUsage.findMany({
    orderBy: { lastUpdatedAt: "desc" },
    take: 50,
    include: {
      user: { select: { email: true } },
      feature: { select: { name: true, code: true } },
    },
  });

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-lg md:text-xl font-semibold text-[#111827]">
            Thống kê sử dụng tính năng
          </h2>
          <p className="text-sm text-[#6b7280]">
            Dữ liệu từ bảng <code>feature_usages</code>, hiển thị những trường quan trọng nhất.
          </p>
        </div>
      </header>

      <div className="rounded-xl border border-[#e2e4e7] bg-white overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full text-sm">
            <thead className="bg-gradient-to-r from-[#7c3aed] to-[#8b5cf6] text-white">
              <tr>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Người dùng
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Tính năng
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Số lần đã dùng
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Chu kỳ giới hạn
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Bắt đầu chu kỳ
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Kết thúc chu kỳ
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Cập nhật lần cuối
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e7eb]">
              {usages.map((u) => (
                <tr key={u.id} className="hover:bg-[#f9fafb]">
                  <td className="px-4 py-2 text-[#111827] whitespace-nowrap">
                    {u.user?.email ?? u.userId}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    <span className="inline-flex items-center gap-1">
                      <span>{u.feature?.name ?? u.featureId}</span>
                      {u.feature?.code && (
                        <span className="inline-flex rounded-full bg-[#eef2ff] px-1.5 py-0.5 text-[10px] text-[#4f46e5]">
                          {u.feature.code}
                        </span>
                      )}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {u.usageCount}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {u.periodType}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {u.periodStart.toLocaleString("vi-VN")}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {u.periodEnd.toLocaleString("vi-VN")}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {u.lastUpdatedAt.toLocaleString("vi-VN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

