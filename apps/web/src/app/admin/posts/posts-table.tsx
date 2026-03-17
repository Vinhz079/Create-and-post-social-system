"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FileText,
  Clock,
  Send,
  Eye,
  EyeOff,
  Trash2,
  RotateCcw,
  Instagram,
  Linkedin,
  Youtube,
  AtSign,
  Search,
} from "lucide-react";
import { FacebookIcon } from "@/components/icons/facebook-icon";
import { XIcon } from "@/components/icons/x-icon";
import { TikTokIcon } from "@/components/icons/tiktok-icon";
import { PostViewModal } from "@/components/admin/post-view-modal";
import { Input } from "@/components/ui/input";

function formatDate(d: Date | string): string {
  const date = typeof d === "string" ? new Date(d) : d;
  return date.toLocaleString("vi-VN", {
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

function getPlatformIcon(platform: string): React.ReactNode {
  const key = (platform || "").toUpperCase();
  switch (key) {
    case "INSTAGRAM":
      return (
        <div
          className="size-5 rounded bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 flex items-center justify-center text-white shrink-0"
          title="Instagram"
        >
          <Instagram size={12} className="text-white" />
        </div>
      );
    case "FACEBOOK":
      return (
        <div
          className="size-5 rounded bg-blue-600 flex items-center justify-center text-white shrink-0"
          title="Facebook"
        >
          <FacebookIcon size={12} className="text-white" />
        </div>
      );
    case "THREADS":
      return (
        <div
          className="size-5 rounded bg-black flex items-center justify-center text-white shrink-0"
          title="Threads"
        >
          <AtSign size={12} className="text-current" />
        </div>
      );
    case "TIKTOK":
      return (
        <div
          className="size-5 rounded bg-slate-900 flex items-center justify-center text-white shrink-0"
          title="TikTok"
        >
          <TikTokIcon size={12} className="text-white" />
        </div>
      );
    case "TWITTER":
    case "X":
      return (
        <div
          className="size-5 rounded bg-black flex items-center justify-center text-white shrink-0"
          title="X / Twitter"
        >
          <XIcon size={12} className="text-current" />
        </div>
      );
    case "YOUTUBE":
      return (
        <div
          className="size-5 rounded bg-red-600 flex items-center justify-center text-white shrink-0"
          title="YouTube"
        >
          <Youtube size={12} className="text-white" />
        </div>
      );
    case "LINKEDIN":
      return (
        <div
          className="size-5 rounded bg-blue-700 flex items-center justify-center text-white shrink-0"
          title="LinkedIn"
        >
          <Linkedin size={12} className="text-white" />
        </div>
      );
    default:
      return (
        <div
          className="size-5 rounded bg-slate-600 flex items-center justify-center text-white text-[10px] font-bold uppercase shrink-0"
          title={platform || "?"}
        >
          {(platform || "?")[0]}
        </div>
      );
  }
}

export type PostRow = {
  id: string;
  status: string;
  deletedAt: Date | string | null;
  user: { name: string | null; email?: string | null } | null;
  originalContent: string;
  createdAt: Date | string;
  platforms: { platform: string; status: string }[];
};

type PostsTableProps = {
  posts: PostRow[];
};

export function PostsTable({ posts }: PostsTableProps) {
  const [viewPostId, setViewPostId] = useState<string | null>(null);
  const router = useRouter();
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "ACTIVE" | "PUBLISHED" | "FAILED" | "DELETED" | "DRAFT"
  >("ALL");
  const [platformFilter, setPlatformFilter] = useState<
    "ALL" | "INSTAGRAM" | "FACEBOOK" | "THREADS" | "TIKTOK" | "TWITTER" | "YOUTUBE" | "LINKEDIN"
  >("ALL");

  const normalizedSearch = search.trim().toLowerCase();

  const filteredPosts = posts.filter((post) => {
    const fullTitle = post.originalContent || `(ID: ${post.id})`;
    const isDeleted = !!post.deletedAt;
    const status = isDeleted ? "DELETED" : post.status;
    const platforms = post.platforms.map((p) => (p.platform || "").toUpperCase());
    const userEmail = post.user?.email ?? "";

    const matchesSearch =
      !normalizedSearch ||
      fullTitle.toLowerCase().includes(normalizedSearch) ||
      (post.user?.name ?? "")
        .toString()
        .toLowerCase()
        .includes(normalizedSearch) ||
      userEmail.toLowerCase().includes(normalizedSearch);

    const matchesStatus = statusFilter === "ALL" || status === statusFilter;

    const matchesPlatform =
      platformFilter === "ALL" || platforms.some((p) => p === platformFilter);

    return matchesSearch && matchesStatus && matchesPlatform;
  });

  return (
    <>
      <div className="rounded-xl border border-[#e2e4e7] bg-white dark:border-slate-700 dark:bg-slate-900 overflow-hidden">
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
                    placeholder="Nội dung hoặc người dùng..."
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
                    Trạng thái
                  </label>
                  <select
                    className="h-9 w-full rounded-md border border-[#e5e7eb] bg-white px-2 text-sm text-[#111827] shadow-sm"
                    value={statusFilter}
                    onChange={(event) =>
                      setStatusFilter(
                        event.target.value as
                          | "ALL"
                          | "ACTIVE"
                          | "PUBLISHED"
                          | "FAILED"
                          | "DELETED"
                          | "DRAFT",
                      )
                    }
                  >
                    <option value="ALL">Tất cả trạng thái</option>
                    <option value="ACTIVE">ACTIVE</option>
                    <option value="PUBLISHED">PUBLISHED</option>
                    <option value="FAILED">FAILED</option>
                    <option value="DELETED">DELETED</option>
                    <option value="DRAFT">DRAFT</option>
                  </select>
                </div>

                <div className="min-w-[180px]">
                  <label className="mb-1 block text-xs md:text-sm font-medium uppercase tracking-wide text-[#6b7280]">
                    Nền tảng
                  </label>
                  <select
                    className="h-9 w-full rounded-md border border-[#e5e7eb] bg-white px-2 text-sm text-[#111827] shadow-sm"
                    value={platformFilter}
                    onChange={(event) =>
                      setPlatformFilter(
                        event.target.value as
                          | "ALL"
                          | "INSTAGRAM"
                          | "FACEBOOK"
                          | "THREADS"
                          | "TIKTOK"
                          | "TWITTER"
                          | "YOUTUBE"
                          | "LINKEDIN",
                      )
                    }
                  >
                    <option value="ALL">Tất cả nền tảng</option>
                    <option value="INSTAGRAM">Instagram</option>
                    <option value="FACEBOOK">Facebook</option>
                    <option value="THREADS">Threads</option>
                    <option value="TIKTOK">TikTok</option>
                    <option value="TWITTER">X / Twitter</option>
                    <option value="YOUTUBE">YouTube</option>
                    <option value="LINKEDIN">LinkedIn</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-1 flex items-center justify-between gap-2 md:mt-6 md:justify-end">
              <span className="inline-flex items-center rounded-full bg-white px-3 py-1.5 text-xs md:text-sm font-medium text-[#4b5563] shadow-sm ring-1 ring-[#e5e7eb]">
                <span className="mr-1 h-1.5 w-1.5 rounded-full bg-[#10b981]" />
                {filteredPosts.length} / {posts.length} bài viết
              </span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-sm table-fixed">
            <thead className="bg-gradient-to-r from-[#7c3aed] to-[#8b5cf6] text-white">
              <tr>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap w-[25%] min-w-[180px]">
                  Tiêu đề
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap w-[15%] min-w-[100px]">
                  Người dùng
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap w-[12%] min-w-[90px]">
                  Trạng thái
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap w-[18%] min-w-[120px]">
                  Nền tảng
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap w-[18%] min-w-[160px]">
                  Thời gian tạo
                </th>
                <th className="px-4 py-2 text-left font-semibold text-base whitespace-nowrap w-[12%] min-w-[100px]">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e5e7eb] dark:divide-slate-700">
              {filteredPosts.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-8 text-center text-[13px] text-[#6b7280] dark:text-slate-300"
                  >
                    Không tìm thấy bài viết nào phù hợp với bộ lọc hiện tại.
                  </td>
                </tr>
              ) : (
                filteredPosts.map((post) => {
                const fullTitle =
                  post.originalContent || `(ID: ${post.id})`;
                const isDeleted = !!post.deletedAt;
                const status = isDeleted ? "DELETED" : post.status;
                const platforms = post.platforms.map((p) => p.platform);

                const statusConfig =
                  status === "DELETED"
                    ? {
                        label: "DELETED",
                        className:
                          "bg-[#e5e7eb] text-[#374151] dark:bg-slate-800/70 dark:text-slate-300 border border-dashed border-[#9ca3af]/60",
                      }
                    : status === "PUBLISHED"
                      ? {
                          label: "PUBLISHED",
                          className:
                            "bg-[#dcfce7] text-[#166534] dark:bg-emerald-900/30 dark:text-emerald-400",
                        }
                      : status === "ACTIVE"
                        ? {
                            label: "ACTIVE",
                            className:
                              "bg-[#e0f2fe] text-[#075985] dark:bg-blue-900/30 dark:text-blue-400",
                          }
                        : status === "FAILED"
                          ? {
                              label: "FAILED",
                              className:
                                "bg-[#fee2e2] text-[#b91c1c] dark:bg-red-900/30 dark:text-red-400",
                            }
                          : {
                              label: "DRAFT",
                              className:
                                "bg-[#fef3c7] text-[#92400e] dark:bg-amber-900/30 dark:text-amber-400",
                            };

                return (
                  <tr
                    key={post.id}
                    className="hover:bg-[#f9fafb] dark:hover:bg-slate-800/50"
                  >
                    <td className="px-4 py-2 text-[#111827] dark:text-slate-100 font-semibold max-w-0">
                      <div
                        className="flex items-center gap-1 min-w-0 overflow-hidden"
                        title={fullTitle}
                      >
                        <FileText className="w-3 h-3 flex-shrink-0 text-[#9ca3af]" />
                        <span className="min-w-0 truncate">{fullTitle}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2 text-[#4b5563] dark:text-slate-300">
                      <div className="flex flex-col">
                        <span className="font-medium">
                          {post.user?.name ?? "—"}
                        </span>
                        {post.user?.email && (
                          <span className="text-xs text-[#6b7280] dark:text-slate-400">
                            {post.user.email}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-2">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium ${statusConfig.className}`}
                      >
                        {isDeleted ? (
                          <Trash2 className="w-3 h-3" />
                        ) : (
                          <Send className="w-3 h-3" />
                        )}
                        {statusConfig.label}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex flex-nowrap items-center gap-1">
                        {platforms.map((p, i) => (
                          <span key={`${p}-${i}`}>{getPlatformIcon(p)}</span>
                        ))}
                      </div>
                    </td>
                    <td className="px-4 py-2 text-[#4b5563] dark:text-slate-400">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3 h-3 text-[#9ca3af]" />
                        {formatDate(post.createdAt)}
                      </span>
                    </td>
                    <td className="px-4 py-2">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewPostId(post.id)}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#e5e7eb] dark:border-slate-600 bg-white dark:bg-slate-800 text-[#4b5563] dark:text-slate-300 hover:bg-[#f3f4f6] dark:hover:bg-slate-700"
                          title="Xem chi tiết bài viết"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              setTogglingId(post.id);
                              await fetch(`/api/admin/posts/${post.id}`, {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  post: {
                                    deletedAt: isDeleted ? null : new Date().toISOString(),
                                  },
                                }),
                              });
                              router.refresh();
                            } catch (err) {
                              console.error("Failed to toggle deletedAt for post", post.id, err);
                            } finally {
                              setTogglingId((current) => (current === post.id ? null : current));
                            }
                          }}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#fee2e2] dark:border-red-900/50 bg-white dark:bg-slate-800 text-[#b91c1c] dark:text-red-400 hover:bg-[#fef2f2] dark:hover:bg-red-900/20 disabled:cursor-not-allowed disabled:opacity-50"
                          title={isDeleted ? "Khôi phục bài viết" : "Xóa (ẩn) bài viết"}
                          disabled={togglingId === post.id}
                        >
                          {isDeleted ? (
                            <RotateCcw className="h-4 w-4" />
                          ) : (
                            <Trash2 className="h-4 w-4" />
                          )}
                        </button>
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

      <PostViewModal
        postId={viewPostId}
        onClose={() => setViewPostId(null)}
        onSaved={() => router.refresh()}
      />
    </>
  );
}
