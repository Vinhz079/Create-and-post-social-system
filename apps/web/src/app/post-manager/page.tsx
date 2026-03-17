"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { MainSidebar } from "@/components/layout/main-sidebar";
import { Button } from "@/components/ui/button";
import {
  AtSign,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Filter,
  Instagram,
  Linkedin,
  List,
  Plus,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  Youtube,
  AlertTriangle,
} from "lucide-react";
import { FacebookIcon } from "@/components/icons/facebook-icon";
import { XIcon } from "@/components/icons/x-icon";
import { TikTokIcon } from "@/components/icons/tiktok-icon";
import { PostManagerCalendar } from "@/components/post-manager/calendar-view";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";

type PublishedMediaItem = {
  type: string;
  url: string;
  order: number;
};

type PublishedPostRecord = {
  id: string;
  postId: string;
  platform: string;
  status: string;
  postMethod: string;
  providerName: string;
  platformUserName: string | null;
  platformUserId: string | null;
  platformPostUrl: string | null;
  platformPublishedAt: string | null;
  platformPublishedContent?: string;
  providerReturnedContent?: string | null;
  timezone: string | null;
  createdAt: string;
  updatedAt: string;
  post: {
    originalContent: string;
    createdAt: string;
    mediaItems: PublishedMediaItem[];
  } | null;
};

type PublishedPostApiResponse = {
  items: PublishedPostRecord[];
  hasMore: boolean;
  nextCursor: string | null;
};

type GroupStatus = "fully_published" | "partially_published" | "processing" | "failed";

type PublishedPostGroup = {
  postId: string;
  createdAt: string;
  originalContent: string;
  media: PublishedMediaItem | null;
  records: PublishedPostRecord[];
  status: GroupStatus;
};

function getPlatformIcon(platform: string): React.ReactNode {
  const key = (platform || "").toUpperCase();
  switch (key) {
    case "INSTAGRAM":
      return (
        <div className="size-6 rounded bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 flex items-center justify-center text-white">
          <Instagram size={14} className="text-white" />
        </div>
      );
    case "FACEBOOK":
      return (
        <div className="size-6 rounded bg-blue-600 flex items-center justify-center text-white">
          <FacebookIcon size={14} className="text-white" />
        </div>
      );
    case "THREADS":
      return (
        <div className="size-6 rounded bg-black dark:bg-white dark:text-black flex items-center justify-center text-white">
          <AtSign size={14} className="text-current" />
        </div>
      );
    case "TIKTOK":
      return (
        <div className="size-6 rounded bg-slate-900 flex items-center justify-center text-white">
          <TikTokIcon size={14} className="text-white" />
        </div>
      );
    case "TWITTER":
      return (
        <div className="size-6 rounded bg-black dark:bg-white dark:text-black flex items-center justify-center text-white">
          <XIcon size={14} className="text-current" />
        </div>
      );
    case "YOUTUBE":
      return (
        <div className="size-6 rounded bg-red-600 flex items-center justify-center text-white">
          <Youtube size={14} className="text-white" />
        </div>
      );
    case "LINKEDIN":
      return (
        <div className="size-6 rounded bg-blue-700 flex items-center justify-center text-white">
          <Linkedin size={14} className="text-white" />
        </div>
      );
    default:
      return (
        <div className="size-6 rounded bg-slate-600 flex items-center justify-center text-white text-[10px] font-bold uppercase">
          {(platform || "?")[0]}
        </div>
      );
  }
}

function getPlatformLabel(platform: string): string {
  switch (platform) {
    case "INSTAGRAM":
      return "Instagram";
    case "FACEBOOK":
      return "Facebook";
    case "THREADS":
      return "Threads";
    case "TIKTOK":
      return "TikTok";
    case "TWITTER":
      return "X (Twitter)";
    case "YOUTUBE":
      return "YouTube";
    case "LINKEDIN":
      return "LinkedIn";
    default:
      return platform;
  }
}

function getGroupStatus(records: PublishedPostRecord[]): GroupStatus {
  if (!records.length) return "processing";

  const statuses = records.map((r) => (r.status || "").toLowerCase());
  const hasFailed = statuses.some((s) => s === "failed" || s === "error");
  const allPublished = statuses.length > 0 && statuses.every((s) => s === "published");
  const somePublished = statuses.some((s) => s === "published");

  if (allPublished) return "fully_published";
  if (somePublished) return "partially_published";
  if (hasFailed) return "failed";
  return "processing";
}

function formatDateTime(value: string | null): string {
  if (!value) return "";
  try {
    return new Date(value).toLocaleString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return value;
  }
}

function buildPreviewTitle(originalContent: string | undefined | null, postId: string): string {
  if (!originalContent) return `Chiến dịch #${postId.slice(-6)}`;

  const plain = originalContent.replace(/<[^>]+>/g, "").trim();
  if (!plain) return `Chiến dịch #${postId.slice(-6)}`;

  const firstLine = plain.split(/\r?\n/)[0] || plain;
  if (firstLine.length <= 80) return firstLine;
  return `${firstLine.slice(0, 77)}…`;
}

function buildPreviewDescription(originalContent: string | undefined | null): string {
  if (!originalContent) return "";
  const plain = originalContent.replace(/<[^>]+>/g, "").trim();
  if (!plain) return "";
  if (plain.length <= 160) return plain;
  return `${plain.slice(0, 157)}…`;
}

export default function PostManagerPage() {
  const [items, setItems] = useState<PublishedPostRecord[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"all" | "grouped" | "single">("grouped");
  const [displayMode, setDisplayMode] = useState<"list" | "calendar">("list");

  // Filter states
  const [filterPlatforms, setFilterPlatforms] = useState<string[]>([]);
  const [filterDateRange, setFilterDateRange] = useState<"all" | "7d" | "30d" | "custom">("all");
  const [filterDateCustom, setFilterDateCustom] = useState<{ from: string; to: string }>({ from: "", to: "" });
  const [filterStatus, setFilterStatus] = useState<GroupStatus | "all">("all");

  const [openPlatform, setOpenPlatform] = useState(false);
  const [openDateRange, setOpenDateRange] = useState(false);
  const [openStatus, setOpenStatus] = useState(false);
  const platformRef = useRef<HTMLDivElement>(null);
  const dateRangeRef = useRef<HTMLDivElement>(null);
  const statusRef = useRef<HTMLDivElement>(null);
  const [deletingPostId, setDeletingPostId] = useState<string | null>(null);
  const [confirmDeletePostId, setConfirmDeletePostId] = useState<string | null>(null);

  const PLATFORMS = ["INSTAGRAM", "FACEBOOK", "THREADS", "TIKTOK", "TWITTER", "YOUTUBE", "LINKEDIN"] as const;
  const STATUS_OPTIONS: { value: GroupStatus | "all"; label: string }[] = [
    { value: "all", label: "Tất cả trạng thái" },
    { value: "fully_published", label: "Đã đăng" },
    { value: "partially_published", label: "Đã đăng một phần" },
    { value: "processing", label: "Đang xử lý" },
    { value: "failed", label: "Có lỗi khi đăng" },
  ];

  const fetchRecords = async (mode: "refresh" | "more" = "refresh") => {
    if (mode === "more") {
      if (!hasMore || !nextCursor) return;
      setLoadingMore(true);
    } else {
      setLoading(true);
      setError(null);
    }

    try {
      const params = new URLSearchParams();
      params.set("limit", "30");
      if (mode === "more" && nextCursor) {
        params.set("cursor", nextCursor);
      }

      const res = await fetch(`/api/posts/published?${params.toString()}`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data?.error || "Không thể tải danh sách bài đã đăng");
      }

      const data = (await res.json()) as PublishedPostApiResponse;

      setHasMore(!!data.hasMore);
      setNextCursor(data.nextCursor);

      setItems((prev) => {
        if (mode === "more") {
          const existing = new Set(prev.map((p) => p.id));
          const next = data.items.filter((p) => !existing.has(p.id));
          return [...prev, ...next];
        }
        return data.items;
      });
    } catch (err) {
      console.error("Failed to fetch published posts:", err);
      setError(err instanceof Error ? err.message : "Không thể tải danh sách bài đã đăng");
    } finally {
      if (mode === "more") setLoadingMore(false);
      else setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords("refresh");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Click outside to close dropdowns
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (platformRef.current && !platformRef.current.contains(target)) setOpenPlatform(false);
      if (dateRangeRef.current && !dateRangeRef.current.contains(target)) setOpenDateRange(false);
      if (statusRef.current && !statusRef.current.contains(target)) setOpenStatus(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const groups = useMemo<PublishedPostGroup[]>(() => {
    const byPostId = new Map<string, PublishedPostGroup>();

    for (const record of items) {
      const key = record.postId;
      const existing = byPostId.get(key);
      const media = record.post?.mediaItems?.[0] ?? null;
      const createdAt = record.post?.createdAt || record.createdAt;
      const originalContent = record.post?.originalContent || "";

      if (!existing) {
        const status = getGroupStatus([record]);
        byPostId.set(key, {
          postId: key,
          createdAt,
          originalContent,
          media,
          records: [record],
          status,
        });
      } else {
        const nextRecords = [...existing.records, record];
        byPostId.set(key, {
          ...existing,
          records: nextRecords,
          status: getGroupStatus(nextRecords),
        });
      }
    }

    let result = Array.from(byPostId.values());

    if (search.trim()) {
      const q = search.trim().toLowerCase();
      result = result.filter((group) => {
        const text = `${group.originalContent} ${group.postId} ${group.records
          .map((r) => `${r.platform} ${r.platformUserName ?? ""}`)
          .join(" ")}`.toLowerCase();
        return text.includes(q);
      });
    }

    // Filter by platforms
    if (filterPlatforms.length > 0) {
      result = result.filter((group) =>
        group.records.some((r) => filterPlatforms.includes((r.platform || "").toUpperCase()))
      );
    }

    // Filter by date range
    if (filterDateRange !== "all") {
      const now = new Date();
      const toDate = now.getTime();
      let fromDate: number;
      let toDateFilter: number = toDate;

      if (filterDateRange === "7d") {
        fromDate = now.getTime() - 7 * 24 * 60 * 60 * 1000;
      } else if (filterDateRange === "30d") {
        fromDate = now.getTime() - 30 * 24 * 60 * 60 * 1000;
      } else {
        fromDate = filterDateCustom.from ? new Date(filterDateCustom.from).getTime() : 0;
        toDateFilter = filterDateCustom.to ? new Date(filterDateCustom.to).getTime() + 86400000 : Infinity;
      }

      result = result.filter((g) => {
        const t = new Date(g.createdAt).getTime();
        return t >= fromDate && t <= toDateFilter;
      });
    }

    // Filter by status
    if (filterStatus !== "all") {
      result = result.filter((group) => group.status === filterStatus);
    }

    result.sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));
    return result;
  }, [
    items,
    search,
    filterPlatforms,
    filterDateRange,
    filterDateCustom,
    filterStatus,
  ]);

  return (
    <div
      className="fixed inset-0 z-[90] flex overflow-hidden bg-white font-sans text-[#111827]"
      suppressHydrationWarning
    >
      <MainSidebar activeItem="Data" />

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto bg-slate-50/50 dark:bg-slate-900/50">
        <div className="max-w-6xl mx-auto p-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div>
              <h2 className="text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Bài viết đã đăng
              </h2>
              <p className="text-slate-500 dark:text-slate-400 mt-1">
                Quản lý và theo dõi lịch sử của bài viết đã đăng trên các nền tảng.
              </p>
            </div>
            <div className="flex flex-col items-stretch md:items-end gap-2">
              <Link href="/post-manual">
                <Button
                  className="bg-[#8b3dff] rounded-md text-white hover:bg-[#8b3dff]/90 flex items-center gap-2 px-4 py-4 shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                  Thêm bài viết mới
                </Button>
              </Link>
              <div className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-1 py-1 shadow-sm">
                <Button
                  type="button"
                  size="icon"
                  variant={displayMode === "list" ? "default" : "ghost"}
                  className={
                    displayMode === "list"
                      ? "h-8 w-8 rounded-full bg-[#8b3dff] text-white hover:bg-[#8b3dff]/90"
                      : "h-8 w-8 rounded-full text-slate-500 hover:text-slate-900"
                  }
                  onClick={() => setDisplayMode("list")}
                >
                  <List className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  size="icon"
                  variant={displayMode === "calendar" ? "default" : "ghost"}
                  className={
                    displayMode === "calendar"
                      ? "h-8 w-8 rounded-full bg-[#8b3dff] text-white hover:bg-[#8b3dff]/90"
                      : "h-8 w-8 rounded-full text-slate-500 hover:text-slate-900"
                  }
                  onClick={() => setDisplayMode("calendar")}
                >
                  <CalendarCheck className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* Filters & Search */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 mb-6 flex flex-col lg:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-800 border-none rounded-lg text-sm focus:ring-2 focus:ring-[#8b3dff]/20 focus:outline-none text-slate-900 dark:text-white"
                placeholder="Search posts by keyword..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {/* Platform filter */}
              <div ref={platformRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setOpenPlatform((v) => !v);
                    setOpenDateRange(false);
                    setOpenStatus(false);
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    filterPlatforms.length > 0
                      ? "bg-[#8b3dff]/10 border-[#8b3dff]/30 text-[#8b3dff]"
                      : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {filterPlatforms.length === 0
                    ? "Tất cả nền tảng"
                    : filterPlatforms.length === 1
                      ? getPlatformLabel(filterPlatforms[0])
                      : `${filterPlatforms.length} nền tảng`}
                  <ChevronDown className="h-4 w-4" />
                </button>
                {openPlatform && (
                  <div className="absolute top-full left-0 mt-1 w-56 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg z-50 py-1 max-h-64 overflow-y-auto">
                    <button
                      type="button"
                      onClick={() => {
                        setFilterPlatforms([]);
                        setOpenPlatform(false);
                      }}
                      className="w-full px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Tất cả nền tảng
                    </button>
                    {PLATFORMS.map((p) => (
                      <label
                        key={p}
                        className="flex items-center gap-2 px-3 py-2 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={filterPlatforms.includes(p)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFilterPlatforms((prev) => [...prev, p]);
                            } else {
                              setFilterPlatforms((prev) => prev.filter((x) => x !== p));
                            }
                          }}
                          className="rounded border-slate-300"
                        />
                        <span className="text-sm">{getPlatformLabel(p)}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>

              {/* Date range filter */}
              <div ref={dateRangeRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setOpenDateRange((v) => !v);
                    setOpenPlatform(false);
                    setOpenStatus(false);
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    filterDateRange !== "all"
                      ? "bg-[#8b3dff]/10 border-[#8b3dff]/30 text-[#8b3dff]"
                      : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {filterDateRange === "all"
                    ? "Thời gian"
                    : filterDateRange === "7d"
                      ? "7 ngày qua"
                      : filterDateRange === "30d"
                        ? "30 ngày qua"
                        : "Tùy chọn"}
                  <Calendar className="h-4 w-4" />
                  <ChevronDown className="h-4 w-4" />
                </button>
                {openDateRange && (
                  <div className="absolute top-full left-0 mt-1 w-78 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg z-50 p-3 space-y-3">
                    <div className="space-y-2">
                      {(["all", "7d", "30d"] as const).map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setFilterDateRange(opt);
                            setOpenDateRange(false);
                          }}
                          className={`w-full px-3 py-2 text-left text-sm rounded hover:bg-slate-100 dark:hover:bg-slate-800 ${
                            filterDateRange === opt ? "bg-[#8b3dff]/10 text-[#8b3dff]" : ""
                          }`}
                        >
                          {opt === "all"
                            ? "Tất cả thời gian"
                            : opt === "7d"
                              ? "7 ngày qua"
                              : "30 ngày qua"}
                        </button>
                      ))}
                    </div>
                    <div className="border-t border-slate-200 dark:border-slate-700 pt-2 space-y-2">
                      <span className="text-xs font-semibold text-slate-500">Tùy chọn</span>
                      <div className="flex gap-2">
                        <input
                          type="date"
                          value={filterDateCustom.from}
                          onChange={(e) => setFilterDateCustom((prev) => ({ ...prev, from: e.target.value }))}
                          className="flex-1 px-2 py-1.5 text-sm bg-slate-50 dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700"
                        />
                        <input
                          type="date"
                          value={filterDateCustom.to}
                          onChange={(e) => setFilterDateCustom((prev) => ({ ...prev, to: e.target.value }))}
                          className="flex-1 px-2 py-1.5 text-sm bg-slate-50 dark:bg-slate-800 rounded border border-slate-200 dark:border-slate-700"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setFilterDateRange("custom");
                          setOpenDateRange(false);
                        }}
                        className="w-full px-3 py-2 text-sm rounded bg-[#8b3dff]/10 text-[#8b3dff] hover:bg-[#8b3dff]/20"
                      >
                        Áp dụng
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Status filter */}
              <div ref={statusRef} className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setOpenStatus((v) => !v);
                    setOpenPlatform(false);
                    setOpenDateRange(false);
                  }}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                    filterStatus !== "all"
                      ? "bg-[#8b3dff]/10 border-[#8b3dff]/30 text-[#8b3dff]"
                      : "bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700"
                  }`}
                >
                  {STATUS_OPTIONS.find((o) => o.value === filterStatus)?.label ?? "Trạng thái"}
                  <Filter className="h-4 w-4" />
                  <ChevronDown className="h-4 w-4" />
                </button>
                {openStatus && (
                  <div className="absolute top-full left-0 mt-1 w-52 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg shadow-lg z-50 py-1">
                    {STATUS_OPTIONS.map((opt) => (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setFilterStatus(opt.value);
                          setOpenStatus(false);
                        }}
                        className={`w-full px-3 py-2 text-left text-sm hover:bg-slate-100 dark:hover:bg-slate-800 ${
                          filterStatus === opt.value ? "bg-[#8b3dff]/10 text-[#8b3dff]" : ""
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Tabs */}
            {/* <div className="flex items-center gap-8 border-b border-slate-200 dark:border-slate-800 mb-8">
              <button
                type="button"
                onClick={() => setViewMode("all")}
                className={`pb-4 text-sm font-bold transition-colors ${
                  viewMode === "all"
                    ? "text-[#8b3dff] border-b-2 border-[#8b3dff]"
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >
                All Posts
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grouped")}
                className={`pb-4 text-sm font-bold transition-colors ${
                  viewMode === "grouped"
                    ? "text-[#8b3dff] border-b-2 border-[#8b3dff]"
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >
                Multi-Platform Grouping
              </button>
              <button
                type="button"
                onClick={() => setViewMode("single")}
                className={`pb-4 text-sm font-bold transition-colors ${
                  viewMode === "single"
                    ? "text-[#8b3dff] border-b-2 border-[#8b3dff]"
                    : "text-slate-400 hover:text-slate-600"
                }`}
              >
                Single Platform
              </button>
            </div> */}

            {/* Intro Section */}
            {/* <div className="mb-8">
              <h3 className="text-2xl font-black text-slate-900 dark:text-white">
                Grouped Campaigns
              </h3>
              <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                View and manage your cross-platform content strategy in one place.
              </p>
            </div> */}

            {error && (
              <div className="mb-4 flex items-center gap-2 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                <AlertTriangle className="h-4 w-4" />
                <span>{error}</span>
              </div>
            )}

            {loading && items.length === 0 ? (
              <div className="flex items-center justify-center py-20 text-sm text-[#5e6670] gap-2">
                <RefreshCw className="h-4 w-4 animate-spin" />
                <span>Đang tải danh sách bài đã đăng...</span>
              </div>
            ) : groups.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-24 text-center">
                <CheckCircle2 className="h-10 w-10 text-[#c8cad0] mb-3" />
                <p className="text-sm text-[#5e6670] max-w-sm">
                  Chưa có bài viết nào được xuất bản. Hãy tạo và đăng bài từ màn hình soạn thảo để
                  xem lịch sử tại đây.
                </p>
              </div>
            ) : displayMode === "calendar" ? (
              <PostManagerCalendar groups={groups} />
            ) : (
              <div className="space-y-5">
              {groups.map((group) => {
                const title = buildPreviewTitle(group.originalContent, group.postId);
                const description = buildPreviewDescription(group.originalContent);
                const createdAtLabel = formatDateTime(group.createdAt);

                let statusLabel = "";
                let statusClass =
                  "bg-gray-100 text-gray-700 border border-gray-200 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded";

                if (group.status === "fully_published") {
                  statusLabel = "Đã đăng đầy đủ";
                  statusClass =
                    "bg-emerald-100 text-emerald-700 border border-emerald-200 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded";
                } else if (group.status === "partially_published") {
                  statusLabel = "Đã đăng một phần";
                  statusClass =
                    "bg-amber-100 text-amber-700 border border-amber-200 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded";
                } else if (group.status === "failed") {
                  statusLabel = "Có lỗi khi đăng";
                  statusClass =
                    "bg-red-100 text-red-700 border border-red-200 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded";
                } else {
                  statusLabel = "Đang xử lý";
                  statusClass =
                    "bg-blue-100 text-blue-700 border border-blue-200 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded";
                }

                return (
                  <div
                    key={group.postId}
                    className="bg-white rounded-xl border border-[#e2e4e7] shadow-sm overflow-hidden"
                  >
                    <div className="p-6 flex flex-col md:flex-row gap-6">
                      <div className="w-full md:w-1/3 flex-shrink-0">
                        <div className="aspect-video rounded-lg overflow-hidden bg-[#f4f5f7] border border-[#e2e4e7] mb-4">
                          {group.media?.url ? (
                            <img
                              src={group.media.url}
                              alt={title}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs text-[#9ca3af]">
                              Không có ảnh xem trước
                            </div>
                          )}
                        </div>
                        <h2 className="text-base font-bold leading-tight mb-1">{title}</h2>
                        {description && (
                          <p className="text-xs text-[#4b5563] leading-relaxed line-clamp-3 mb-3">
                            {description}
                          </p>
                        )}
                        <div className="flex items-center gap-2 text-[11px] text-[#6b7280]">
                          <Clock className="h-3 w-3" />
                          <span>Đã tạo: {createdAtLabel}</span>
                        </div>
                      </div>

                      <div className="flex-1 flex flex-col gap-4">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#9ca3af] uppercase tracking-[0.16em]">
                            Nền tảng đã đăng
                          </span>
                          <span className={statusClass}>{statusLabel}</span>
                        </div>

                        <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">
                          {group.records.map((record) => {
                            const platformLabel = getPlatformLabel(record.platform);
                            const platformStatus = (record.status || "").toLowerCase();
                            const publishedAtLabel = formatDateTime(record.platformPublishedAt);

                            let badgeText = "Đang xử lý";
                            let badgeClass =
                              "text-[10px] px-1.5 py-0.5 rounded font-semibold border border-[#e5e7eb] bg-gray-100 text-gray-600";

                            if (platformStatus === "published") {
                              badgeText = "Đã đăng";
                              badgeClass =
                                "text-[10px] px-1.5 py-0.5 rounded font-semibold border border-emerald-200 bg-emerald-50 text-emerald-700";
                            } else if (platformStatus === "failed" || platformStatus === "error") {
                              badgeText = "Lỗi";
                              badgeClass =
                                "text-[10px] px-1.5 py-0.5 rounded font-semibold border border-red-200 bg-red-50 text-red-700";
                            }

                            return (
                              <div
                                key={record.id}
                                className="p-4 rounded-xl border border-[#e5e7eb] bg-[#f9fafb]"
                              >
                                <div className="flex items-center gap-2 mb-2">
                                  {getPlatformIcon(record.platform)}
                                  <span className="text-xs font-semibold">{platformLabel}</span>
                                  <span className={`ml-auto ${badgeClass}`}>{badgeText}</span>
                                </div>
                                <div className="space-y-1 text-[11px] text-[#4b5563]">
                                  {(() => {
                                    const platContent = (record.providerReturnedContent?.trim() || record.platformPublishedContent?.trim() || record.post?.originalContent || group.originalContent) ?? "";
                                    const plain = platContent ? platContent.replace(/<[^>]+>/g, "").trim() : "";
                                    const platDesc = plain ? plain.slice(0, 120) + (plain.length > 120 ? "…" : "") : null;
                                    return platDesc ? (
                                      <p className="line-clamp-2 text-[#4b5563] mb-1.5">{platDesc}</p>
                                    ) : null;
                                  })()}
                                  {record.platformUserName && (
                                    <div>
                                      <span className="text-[#9ca3af] mr-1">Tài khoản:</span>
                                      <span className="font-medium">
                                        {record.platformUserName}
                                      </span>
                                    </div>
                                  )}
                                  {publishedAtLabel && (
                                    <div>
                                      <span className="text-[#9ca3af] mr-1">Thời gian đăng bài:</span>
                                      <span className="font-medium">{publishedAtLabel}</span>
                                    </div>
                                  )}
                                  {record.platformPostUrl && (
                                    <a
                                      href={record.platformPostUrl}
                                      target="_blank"
                                      rel="noreferrer"
                                      className="inline-flex items-center gap-1 text-[11px] text-[#8b3dff] hover:underline"
                                    >
                                      Xem trên nền tảng
                                      <ExternalLink className="h-3 w-3" />
                                    </a>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="mt-auto pt-3 flex items-center justify-between border-t border-[#e5e7eb]">
                          <div className="flex items-center gap-2 text-[11px] text-[#6b7280]">
                            <span>
                              {group.records.length} nền tảng • Phương thức:{" "}
                              {group.records[0]?.postMethod === "SCHEDULE"
                                ? "Hẹn giờ"
                                : group.records[0]?.postMethod === "QUEUE"
                                  ? "Hàng đợi"
                                  : "Đăng ngay"}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Link href={`/post-manual?postId=${group.postId}`}>
                              <Button variant="outline" size="sm" className="h-8 text-xs">
                                <Pencil className="h-3 w-3 mr-1" />
                                Chỉnh sửa chi tiết
                              </Button>
                            </Link>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="h-8 text-xs border-[#fee2e2] bg-white text-[#b91c1c] hover:bg-[#fef2f2]"
                              disabled={deletingPostId === group.postId}
                              onClick={() => {
                                setConfirmDeletePostId(group.postId);
                              }}
                              title="Xóa bài viết này khỏi danh sách"
                            >
                              <Trash2 className="h-3 w-3 mr-1" />
                              Xóa
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {hasMore && (
                <div className="flex justify-center pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchRecords("more")}
                    disabled={loadingMore}
                  >
                    {loadingMore && <RefreshCw className="h-4 w-4 mr-2 animate-spin" />}
                    Tải thêm
                  </Button>
                </div>
              )}
              </div>
            )}
          </div>
      </main>

      <ConfirmDialog
        open={!!confirmDeletePostId}
        title="Xác nhận xóa bài viết khỏi Post Manager"
        description={
          <>
            Bài viết sẽ không còn hiển thị trong danh sách Post Manager. Bạn vẫn có thể khôi phục từ
            màn hình quản trị admin.
          </>
        }
        confirmLabel="Xác nhận xóa"
        cancelLabel="Hủy"
        variant="danger"
        loading={deletingPostId !== null}
        onCancel={() => {
          if (deletingPostId !== null) return;
          setConfirmDeletePostId(null);
        }}
        onConfirm={async () => {
          if (!confirmDeletePostId || deletingPostId !== null) return;
          try {
            setDeletingPostId(confirmDeletePostId);
            const res = await fetch("/api/posts/delete", {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ postId: confirmDeletePostId }),
            });
            if (!res.ok) {
              const data = await res.json().catch(() => ({}));
              throw new Error(data?.error || "Không thể xóa bài viết");
            }
            await fetchRecords("refresh");
            setConfirmDeletePostId(null);
          } catch (err) {
            console.error("Failed to soft delete post from post-manager:", err);
          } finally {
            setDeletingPostId(null);
          }
        }}
      />
    </div>
  );
}

