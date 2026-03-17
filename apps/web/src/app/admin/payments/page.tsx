import React from "react";
import prisma from "@Create-and-manager-content-system/db";

export default async function AdminPaymentsPage() {
  const payments = await prisma.payment.findMany({
    orderBy: { createdAt: "desc" },
    take: 50,
    include: {
      user: {
        select: { email: true },
      },
      subscription: {
        select: { id: true },
      },
    },
  });

  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-lg md:text-xl font-semibold text-[#111827]">
            Thanh toán (Payments)
          </h2>
          <p className="text-sm text-[#6b7280]">
            Lấy dữ liệu từ bảng <code>payments</code>, kèm user và subscription.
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
                  Gói đăng ký
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Số tiền
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Đơn vị tiền
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Cổng thanh toán
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Mã giao dịch
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Trạng thái thanh toán
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap">
                  Ngày thanh toán
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e7eb]">
              {payments.map((p) => (
                <tr key={p.id} className="hover:bg-[#f9fafb]">
                  <td className="px-4 py-2 text-[#111827] whitespace-nowrap">
                    {p.user?.email ?? p.userId}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {p.subscription?.id ?? p.subscriptionId ?? "—"}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {p.amount}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {p.currency}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {p.provider}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {p.providerRef}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {p.status}
                  </td>
                  <td className="px-4 py-2 text-[#4b5563] whitespace-nowrap">
                    {p.createdAt.toLocaleString("vi-VN")}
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

