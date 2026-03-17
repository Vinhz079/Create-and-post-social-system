"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Globe2, Pencil, X, Check, Search } from "lucide-react";
import { toast } from "sonner";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

type ProviderAccountRow = {
  id: string;
  provider: string;
  providerUserId: string;
  createdAt: string | Date;
  user: {
    name: string | null;
    email: string | null;
  } | null;
};

interface ProviderAccountsTableProps {
  accounts: ProviderAccountRow[];
}

export function ProviderAccountsTable({ accounts }: ProviderAccountsTableProps) {
  const router = useRouter();
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [value, setValue] = React.useState("");
  const [loadingId, setLoadingId] = React.useState<string | null>(null);
  const [search, setSearch] = React.useState("");

  const normalizedSearch = search.trim().toLowerCase();

  const filteredAccounts = React.useMemo(
    () =>
      accounts.filter((acc) => {
        if (!normalizedSearch) return true;

        const name = acc.user?.name ?? "";
        const email = acc.user?.email ?? "";
        const providerUserId = acc.providerUserId ?? "";

        return (
          name.toString().toLowerCase().includes(normalizedSearch) ||
          email.toLowerCase().includes(normalizedSearch) ||
          providerUserId.toLowerCase().includes(normalizedSearch)
        );
      }),
    [accounts, normalizedSearch],
  );

  const startEdit = (account: ProviderAccountRow) => {
    setEditingId(account.id);
    setValue(account.providerUserId);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setValue("");
  };

  const saveEdit = async (account: ProviderAccountRow) => {
    const trimmed = value.trim();
    if (!trimmed) {
      toast.error("Provider User ID không được để trống");
      return;
    }

    try {
      setLoadingId(account.id);

      const res = await fetch(`/api/admin/provider-accounts/${account.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ providerUserId: trimmed }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || "Không thể cập nhật Provider User ID");
      }

      toast.success(data.message || "Cập nhật Provider User ID thành công");
      setEditingId(null);
      setValue("");
      router.refresh();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Đã xảy ra lỗi khi cập nhật Provider User ID";
      toast.error(message);
    } finally {
      setLoadingId(null);
    }
  };

  const formatDate = (d: string | Date) => {
    const date = typeof d === "string" ? new Date(d) : d;
    return date.toLocaleString("vi-VN", {
      timeZone: "Asia/Ho_Chi_Minh",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="space-y-3">
      <div className="border-b border-[#e5e7eb] bg-[#f9fafb] px-4 py-3">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="w-full md:w-80">
            <label className="mb-1 block text-xs md:text-sm font-medium uppercase tracking-wide text-[#6b7280]">
              Tìm kiếm
            </label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#9ca3af]" />
              <Input
                placeholder="Tên, email hoặc Provider User ID..."
                value={search}
                onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                  setSearch(event.target.value)
                }
                className="pl-7 text-sm"
              />
            </div>
          </div>

          <div className="mt-1 flex items-center justify-between gap-2 md:mt-6 md:justify-end">
            <span className="inline-flex items-center rounded-full bg-white px-3 py-1.5 text-xs md:text-sm font-medium text-[#4b5563] shadow-sm ring-1 ring-[#e5e7eb]">
              <span className="mr-1 h-1.5 w-1.5 rounded-full bg-[#10b981]" />
              {filteredAccounts.length} / {accounts.length} tài khoản
            </span>
          </div>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead className="bg-gradient-to-r from-[#7c3aed] to-[#8b5cf6] text-white">
            <tr>
              <th className="px-4 py-2 text-left font-semibold text-base">Tên người dùng</th>
              <th className="px-4 py-2 text-left font-semibold text-base">Email</th>
              <th className="px-4 py-2 text-left font-semibold text-base">Nhà cung cấp API</th>
              <th className="px-4 py-2 text-left font-semibold text-base">ID người dùng nhà cung cấp</th>
              <th className="px-4 py-2 text-left font-semibold text-base">Ngày tạo</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#e5e7eb]">
          {filteredAccounts.length === 0 ? (
            <tr>
              <td
                colSpan={5}
                className="px-4 py-8 text-center text-[13px] text-[#6b7280]"
              >
                Không tìm thấy tài khoản nào phù hợp với bộ lọc hiện tại.
              </td>
            </tr>
          ) : (
          filteredAccounts.map((acc) => {
            const isEditing = editingId === acc.id;
            const isLoading = loadingId === acc.id;

            return (
              <tr key={acc.id} className="hover:bg-[#f9fafb]">
                <td className="px-4 py-2 text-[#111827] font-semibold">
                  {acc.user?.name ?? "—"}
                </td>
                <td className="px-4 py-2 text-[#4b5563]">{acc.user?.email ?? "—"}</td>
                <td className="px-4 py-2 text-[#111827]">
                  <span className="inline-flex items-center gap-1">
                    <Globe2 className="w-3 h-3 text-[#9ca3af]" />
                    {acc.provider}
                  </span>
                </td>
                <td className="px-4 py-2 text-[#4b5563]">
                  {isEditing ? (
                    <div className="flex items-center gap-2">
                      <Input
                        value={value}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                          setValue(e.target.value)
                        }
                        className="h-8 max-w-xs"
                        disabled={isLoading}
                      />
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8"
                        onClick={() => saveEdit(acc)}
                        disabled={isLoading}
                        title="Lưu"
                      >
                        <Check className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="outline"
                        className="h-8 w-8"
                        onClick={cancelEdit}
                        disabled={isLoading}
                        title="Hủy"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <span>{acc.providerUserId}</span>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 text-[#6b7280]"
                        onClick={() => startEdit(acc)}
                        title="Chỉnh sửa Provider User ID"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </td>
                <td className="px-4 py-2 text-[#4b5563]">{formatDate(acc.createdAt)}</td>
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

