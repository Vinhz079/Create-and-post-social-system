import React from "react";
import { AdminSidebar } from "@/components/layout/admin-sidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex h-svh bg-[#f4f5f7]">
      <AdminSidebar />
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="border-b border-[#e2e4e7] bg-gradient-to-r from-[#7c3aed] to-[#8b5cf6] px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-semibold text-white">
              Bảng điều khiển Admin
            </h1>
            <p className="text-sm text-[#e5e7eb]">
              Quản lý người dùng, bài viết và cấu hình hệ thống.
            </p>
          </div>
        </header>
        <section className="flex-1 overflow-y-auto custom-scrollbar px-6 py-6">
          {children}
        </section>
      </main>
    </div>
  );
}

