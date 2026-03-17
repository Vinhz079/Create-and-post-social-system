"use client";

import React from "react";
import { ShieldCheck, UserCog } from "lucide-react";

export default function AdminSettingsPage() {
  return (
    <div className="space-y-4">
      <header className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-semibold text-[#111827]">
            Cấu hình & quyền truy cập
          </h2>
          <p className="text-xs text-[#6b7280]">
            Mô tả cách dùng `UserRole` (USER / ADMIN / SUPER_ADMIN) và
            `UserStatus` để bảo vệ route admin.
          </p>
        </div>
      </header>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-[#e2e4e7] bg-white p-4 space-y-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-[#22c55e]" />
            <h3 className="text-sm font-semibold text-[#111827]">
              Gợi ý bảo vệ route
            </h3>
          </div>
          <p className="text-xs text-[#4b5563]">
            Ở mức tối thiểu, bạn nên kiểm tra session và chỉ cho phép truy cập
            khi `user.role` là `ADMIN` hoặc `SUPER_ADMIN`. Thực hiện kiểm tra
            này trong middleware hoặc ở server component cho layout `/admin`.
          </p>
        </div>

        <div className="rounded-xl border border-[#e2e4e7] bg-white p-4 space-y-2">
          <div className="flex items-center gap-2">
            <UserCog className="w-5 h-5 text-[#8b3dff]" />
            <h3 className="text-sm font-semibold text-[#111827]">
              Hướng phát triển tiếp theo
            </h3>
          </div>
          <ul className="list-disc list-inside text-xs text-[#4b5563] space-y-1">
            <li>Thêm filter, phân trang cho bảng người dùng và bài viết.</li>
            <li>Thêm modal chỉnh sửa nhanh (vai trò, trạng thái tài khoản).</li>
            <li>Ghi log thao tác admin vào bảng riêng để audit.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

