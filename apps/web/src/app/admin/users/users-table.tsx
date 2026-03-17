"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import {
  Ban,
  Crown,
  Trash2,
  Unlock,
  User,
  UserCheck,
  UserX,
  Mail,
  ShieldCheck,
  CalendarClock,
  Search,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type UserRole = "USER" | "ADMIN" | "SUPER_ADMIN";
type UserStatus = "ACTIVE" | "PENDING_VERIFICATION" | "SUSPENDED" | "BANNED" | "DELETED";

export interface AdminUserRow {
  id: string;
  name: string | null;
  email: string;
  role: UserRole;
  status: UserStatus;
  // Đã được format sẵn ở server (vi-VN), luôn là string
  createdAt: string;
}

interface UsersTableProps {
  users: AdminUserRow[];
  currentUserId?: string | null;
}

export function UsersTable({ users, currentUserId }: UsersTableProps) {
  const router = useRouter();
  const [loadingUserId, setLoadingUserId] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState("");
  const [roleFilter, setRoleFilter] = React.useState<"ALL" | UserRole>("ALL");
  const [statusFilter, setStatusFilter] = React.useState<"ALL" | UserStatus>("ALL");

  const getRoleBadge = (role: UserRole) => {
    switch (role) {
      case "USER":
        return {
          icon: User,
          label: "User",
          className: "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200",
        };
      case "ADMIN":
        return {
          icon: ShieldCheck,
          label: "Admin",
          className: "bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200",
        };
      case "SUPER_ADMIN":
        return {
          icon: Crown,
          label: "Super Admin",
          className: "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200",
        };
    }
  };

  const isSelf = (userId: string) => !!currentUserId && userId === currentUserId;

  const normalizedSearch = search.trim().toLowerCase();

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      !normalizedSearch ||
      (user.name ?? "")
        .toString()
        .toLowerCase()
        .includes(normalizedSearch) ||
      user.email.toLowerCase().includes(normalizedSearch);

    const matchesRole = roleFilter === "ALL" || user.role === roleFilter;
    const matchesStatus = statusFilter === "ALL" || user.status === statusFilter;

    return matchesSearch && matchesRole && matchesStatus;
  });

  const callAction = async (
    id: string,
    action: "toggleRole" | "suspend" | "ban" | "unban",
  ) => {
    try {
      setLoadingUserId(id);

      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ action }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || "Không thể cập nhật người dùng");
      }

      toast.success(data.message || "Cập nhật người dùng thành công");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Đã xảy ra lỗi khi cập nhật người dùng";
      toast.error(message);
    } finally {
      setLoadingUserId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (
      !confirm(
        "Bạn có chắc chắn muốn xóa người dùng này? Hành động này không thể hoàn tác.",
      )
    ) {
      return;
    }

    try {
      setLoadingUserId(id);

      const res = await fetch(`/api/admin/users/${id}`, {
        method: "DELETE",
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || "Không thể xóa người dùng");
      }

      toast.success(data.message || "Đã xóa người dùng");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Đã xảy ra lỗi khi xóa người dùng";
      toast.error(message);
    } finally {
      setLoadingUserId(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="border-b border-[#e5e7eb] bg-[#f9fafb] px-4 py-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex flex-1 flex-col gap-2 md:flex-row md:items-center">
            <div className="w-full md:w-72">
              <label className="mb-1 block text-xs md:text-sm font-medium uppercase tracking-wide text-[#6b7280]">
                Tìm kiếm
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9ca3af]" />
                <Input
                  placeholder="Tên hoặc email người dùng..."
                  value={search}
                  onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                    setSearch(event.target.value)
                  }
                  className="pl-7 text-sm"
                />
              </div>
            </div>

            <div className="flex flex-1 flex-wrap gap-3 md:pl-4">
              <div className="min-w-[150px]">
                <label className="mb-1 block text-xs md:text-sm font-medium uppercase tracking-wide text-[#6b7280]">
                  Vai trò
                </label>
                <select
                  className="h-9 w-full rounded-md border border-[#e5e7eb] bg-white px-2 text-sm text-[#111827] shadow-sm"
                  value={roleFilter}
                  onChange={(event) =>
                    setRoleFilter(event.target.value as "ALL" | UserRole)
                  }
                >
                  <option value="ALL">Tất cả vai trò</option>
                  <option value="USER">USER</option>
                  <option value="ADMIN">ADMIN</option>
                  <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                </select>
              </div>

              <div className="min-w-[180px]">
                <label className="mb-1 block text-xs md:text-sm font-medium uppercase tracking-wide text-[#6b7280]">
                  Trạng thái
                </label>
                <select
                  className="h-9 w-full rounded-md border border-[#e5e7eb] bg-white px-2 text-sm text-[#111827] shadow-sm"
                  value={statusFilter}
                  onChange={(event) =>
                    setStatusFilter(event.target.value as "ALL" | UserStatus)
                  }
                >
                  <option value="ALL">Tất cả trạng thái</option>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="PENDING_VERIFICATION">PENDING_VERIFICATION</option>
                  <option value="SUSPENDED">SUSPENDED</option>
                  <option value="BANNED">BANNED</option>
                  <option value="DELETED">DELETED</option>
                </select>
              </div>
            </div>
          </div>

          <div className="mt-1 flex items-center justify-between gap-2 md:mt-6 md:justify-end">
            <span className="inline-flex items-center rounded-full bg-white px-3 py-1.5 text-xs md:text-sm font-medium text-[#4b5563] shadow-sm ring-1 ring-[#e5e7eb]">
              <span className="mr-1 h-1.5 w-1.5 rounded-full bg-[#10b981]" />
              {filteredUsers.length} / {users.length} người dùng
            </span>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-[13px] md:text-sm">
          <thead className="bg-gradient-to-r from-[#7c3aed] to-[#8b5cf6] text-white">
            <tr>
              <th className="px-4 py-2 text-left font-semibold text-base">Tên</th>
              <th className="px-4 py-2 text-left font-semibold text-base">Email</th>
              <th className="px-4 py-2 text-left font-semibold text-base">Vai trò</th>
              <th className="px-4 py-2 text-left font-semibold text-base">Trạng thái</th>
              <th className="px-4 py-2 text-left font-semibold text-base">Ngày tạo</th>
              <th className="px-4 py-2 text-left font-semibold text-base">Hành động</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e5e7eb]">
            {filteredUsers.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-8 text-center text-[13px] text-[#6b7280]"
                >
                  Không tìm thấy người dùng nào phù hợp với bộ lọc hiện tại.
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => {
                const isLoading = loadingUserId === user.id;
                const isCurrent = isSelf(user.id);

                return (
                  <tr key={user.id} className="hover:bg-[#f9fafb]">
                    <td className="px-4 py-2 text-[#111827] font-semibold">
                      {user.name || "—"}
                    </td>
                    <td className="px-4 py-2 text-[#4b5563]">
                      <span className="inline-flex items-center gap-1">
                        <Mail className="w-3 h-3 text-[#9ca3af]" />
                        {user.email}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      {(() => {
                        const badge = getRoleBadge(user.role);
                        const Icon = badge.icon;
                        return (
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ${badge.className}`}
                          >
                            <Icon className="h-3.5 w-3.5 shrink-0" />
                            {badge.label}
                          </span>
                        );
                      })()}
                    </td>
                    <td className="px-4 py-2">
                      <span
                        className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium ${
                          user.status === "ACTIVE"
                            ? "bg-[#dcfce7] text-[#166534]"
                            : user.status === "SUSPENDED"
                              ? "bg-[#fef3c7] text-[#92400e]"
                              : user.status === "BANNED"
                                ? "bg-[#fee2e2] text-[#b91c1c]"
                                : "bg-[#e5e7eb] text-[#374151]"
                        }`}
                      >
                        {user.status}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-[#4b5563]">
                      <span className="inline-flex items-center gap-1">
                        <CalendarClock className="w-3 h-3 text-[#9ca3af]" />
                        {user.createdAt}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex items-center justify-start gap-1.5">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => callAction(user.id, "toggleRole")}
                          disabled={isLoading || isCurrent || user.role === "SUPER_ADMIN"}
                          title={
                            isCurrent
                              ? "Bạn không thể thay đổi vai trò của chính mình"
                              : user.role === "ADMIN"
                                ? "Gỡ quyền admin"
                                : "Cấp quyền admin"
                          }
                        >
                          {user.role === "ADMIN" ? (
                            <UserX className="h-4 w-4" />
                          ) : (
                            <UserCheck className="h-4 w-4" />
                          )}
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            callAction(
                              user.id,
                              user.status === "BANNED" ? "unban" : "ban",
                            )
                          }
                          disabled={isLoading || isCurrent}
                          title={
                            isCurrent
                              ? "Bạn không thể khóa chính mình"
                              : user.status === "BANNED"
                                ? "Mở khóa tài khoản"
                                : "Khóa tài khoản"
                          }
                        >
                          {user.status === "BANNED" ? (
                            <Unlock className="h-4 w-4" />
                          ) : (
                            <Ban className="h-4 w-4" />
                          )}
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => callAction(user.id, "suspend")}
                          disabled={isLoading || isCurrent}
                          title={
                            isCurrent
                              ? "Bạn không thể tạm khóa chính mình"
                              : "Tạm khóa tài khoản (Suspend)"
                          }
                        >
                          S
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDelete(user.id)}
                          disabled={isLoading || isCurrent}
                          title={
                            isCurrent
                              ? "Bạn không thể xóa chính mình"
                              : "Xóa người dùng"
                          }
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

