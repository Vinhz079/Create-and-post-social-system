"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  X,
  FileText,
  Clock,
  Send,
  Loader2,
  Save,
  Instagram,
  Linkedin,
  Youtube,
  AtSign,
  ExternalLink,
} from "lucide-react";
import { FacebookIcon } from "@/components/icons/facebook-icon";
import { XIcon } from "@/components/icons/x-icon";
import { TikTokIcon } from "@/components/icons/tiktok-icon";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export type PostDetail = {
  id: string;
  originalContent: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  user: { id: string; name: string | null; email: string | null };
  mediaItems: { id: string; type: string; url: string; order: number }[];
  platforms: {
    id: string;
    platform: string;
    platformContent: string;
    status: string;
    mediaItems: { id: string; type: string; url: string; order: number }[];
  }[];
  publishedPosts: {
    id: string;
    platform: string;
    platformPublishedContent: string;
    platformPostUrl: string | null;
    status: string;
    platformPublishedAt: string | null;
    createdAt: string;
  }[];
};

type PostViewModalProps = {
  postId: string | null;
  onClose: () => void;
  onSaved?: () => void;
};

function getPlatformIcon(platform: string): React.ReactNode {
  const key = (platform || "").toUpperCase();
  switch (key) {
    case "INSTAGRAM":
      return (
        <div
          className="size-6 rounded bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 flex items-center justify-center text-white shrink-0"
          title="Instagram"
        >
          <Instagram size={14} className="text-white" />
        </div>
      );
    case "FACEBOOK":
      return (
        <div className="size-6 rounded bg-blue-600 flex items-center justify-center text-white shrink-0" title="Facebook">
          <FacebookIcon size={14} className="text-white" />
        </div>
      );
    case "THREADS":
      return (
        <div className="size-6 rounded bg-black flex items-center justify-center text-white shrink-0" title="Threads">
          <AtSign size={14} className="text-current" />
        </div>
      );
    case "TIKTOK":
      return (
        <div className="size-6 rounded bg-slate-900 flex items-center justify-center text-white shrink-0" title="TikTok">
          <TikTokIcon size={14} className="text-white" />
        </div>
      );
    case "TWITTER":
    case "X":
      return (
        <div className="size-6 rounded bg-black flex items-center justify-center text-white shrink-0" title="X / Twitter">
          <XIcon size={14} className="text-current" />
        </div>
      );
    case "YOUTUBE":
      return (
        <div className="size-6 rounded bg-red-600 flex items-center justify-center text-white shrink-0" title="YouTube">
          <Youtube size={14} className="text-white" />
        </div>
      );
    case "LINKEDIN":
      return (
        <div className="size-6 rounded bg-blue-700 flex items-center justify-center text-white shrink-0" title="LinkedIn">
          <Linkedin size={14} className="text-white" />
        </div>
      );
    default:
      return (
        <div
          className="size-6 rounded bg-slate-600 flex items-center justify-center text-white text-[10px] font-bold uppercase shrink-0"
          title={platform || "?"}
        >
          {(platform || "?")[0]}
        </div>
      );
  }
}

function getPlatformLabel(platform: string): string {
  switch ((platform || "").toUpperCase()) {
    case "INSTAGRAM":
      return "Instagram";
    case "FACEBOOK":
      return "Facebook";
    case "THREADS":
      return "Threads";
    case "TIKTOK":
      return "TikTok";
    case "TWITTER":
    case "X":
      return "X (Twitter)";
    case "YOUTUBE":
      return "YouTube";
    case "LINKEDIN":
      return "LinkedIn";
    default:
      return platform || "?";
  }
}

export function PostViewModal({ postId, onClose, onSaved }: PostViewModalProps) {
  const [post, setPost] = useState<PostDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"original" | "platforms" | "published">("original");

  // Editable state
  const [editOriginal, setEditOriginal] = useState("");
  const [editPlatforms, setEditPlatforms] = useState<Record<string, string>>({});
  const [editPublished, setEditPublished] = useState<Record<string, string>>({});
  const [hasChanges, setHasChanges] = useState(false);

  const fetchPost = useCallback(async () => {
    if (!postId) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/posts/${postId}`);
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || `HTTP ${res.status}`);
      }
      const data = await res.json();
      const p = data.post as PostDetail;
      setPost(p);
      setEditOriginal(p.originalContent);
      setEditPlatforms(
        Object.fromEntries(p.platforms.map((pl) => [pl.id, pl.platformContent])),
      );
      setEditPublished(
        Object.fromEntries(
          p.publishedPosts.map((pp) => [pp.id, pp.platformPublishedContent]),
        ),
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không thể tải bài viết");
      setPost(null);
    } finally {
      setLoading(false);
    }
  }, [postId]);

  useEffect(() => {
    if (postId) fetchPost();
    else setPost(null);
  }, [postId, fetchPost]);

  useEffect(() => {
    if (!post) return;
    const ch1 = editOriginal !== post.originalContent;
    const ch2 = post.platforms.some((p) => editPlatforms[p.id] !== p.platformContent);
    const ch3 = post.publishedPosts.some(
      (pp) => editPublished[pp.id] !== pp.platformPublishedContent,
    );
    setHasChanges(ch1 || ch2 || ch3);
  }, [post, editOriginal, editPlatforms, editPublished]);

  const handleSave = async () => {
    if (!post || !postId || !hasChanges) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/posts/${postId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          post: editOriginal !== post.originalContent ? { originalContent: editOriginal } : undefined,
          platforms: post.platforms.map((p) => ({
            id: p.id,
            platformContent: editPlatforms[p.id] ?? p.platformContent,
          })),
          publishedPosts: post.publishedPosts.map((pp) => ({
            id: pp.id,
            platformPublishedContent:
              editPublished[pp.id] ?? pp.platformPublishedContent,
          })),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Cập nhật thất bại");
      }
      const data = await res.json();
      setPost(data.post);
      setEditOriginal(data.post.originalContent);
      setEditPlatforms(
        Object.fromEntries(
          data.post.platforms.map((pl: { id: string; platformContent: string }) => [
            pl.id,
            pl.platformContent,
          ]),
        ),
      );
      setEditPublished(
        Object.fromEntries(
          data.post.publishedPosts.map(
            (pp: { id: string; platformPublishedContent: string }) => [
              pp.id,
              pp.platformPublishedContent,
            ],
          ),
        ),
      );
      setHasChanges(false);
      onSaved?.();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không thể lưu");
    } finally {
      setSaving(false);
    }
  };

  if (!postId) return null;

  const statusConfig =
    post?.status === "PUBLISHED"
      ? { label: "PUBLISHED", className: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" }
      : post?.status === "ACTIVE"
        ? { label: "ACTIVE", className: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400" }
        : post?.status === "FAILED"
          ? { label: "FAILED", className: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" }
          : { label: "DRAFT", className: "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400" };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="fixed inset-0" onClick={onClose} aria-hidden="true" />
      <div className="relative w-full max-w-3xl max-h-[90vh] flex flex-col bg-white dark:bg-[#0f172a] rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md shrink-0">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Chi tiết bài viết
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-300 dark:hover:bg-slate-800 transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {loading ? (
          <div className="flex-1 flex items-center justify-center py-16">
            <Loader2 className="size-8 animate-spin text-slate-400" />
          </div>
        ) : error ? (
          <div className="flex-1 flex flex-col items-center justify-center py-16 text-center">
            <p className="text-red-500 font-medium">{error}</p>
            <Button variant="outline" className="mt-4" onClick={() => fetchPost()}>
              Thử lại
            </Button>
          </div>
        ) : post ? (
          <>
            {/* General info */}
            <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 space-y-2 shrink-0">
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="font-medium text-slate-900 dark:text-white">
                  {post.user?.name ?? "—"}
                </span>
                <span className="text-slate-500 dark:text-slate-400">
                  {post.user?.email ?? ""}
                </span>
                <span
                  className={cn(
                    "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium",
                    statusConfig.className,
                  )}
                >
                  <Send className="size-3" />
                  {statusConfig.label}
                </span>
                <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  <Clock className="size-3" />
                  {new Date(post.createdAt).toLocaleString("vi-VN")}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {post.platforms.map((p) => (
                  <span key={p.id} className="flex items-center gap-1">
                    {getPlatformIcon(p.platform)}
                  </span>
                ))}
              </div>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-slate-200 dark:border-slate-800 shrink-0">
              {(["original", "platforms", "published"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setActiveTab(tab)}
                  className={cn(
                    "flex-1 px-4 py-3 text-sm font-medium transition-colors",
                    activeTab === tab
                      ? "border-b-2 border-violet-500 text-violet-600 dark:text-violet-400 bg-slate-50 dark:bg-slate-800/50"
                      : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100",
                  )}
                >
                  {tab === "original" && (
                    <>
                      <FileText className="size-4 inline mr-2" />
                      Bài viết gốc
                    </>
                  )}
                  {tab === "platforms" && (
                    <>Nội dung theo nền tảng ({post.platforms.length})</>
                  )}
                  {tab === "published" && (
                    <>Nội dung đã đăng ({post.publishedPosts.length})</>
                  )}
                </button>
              ))}
            </div>

            {/* Tab content */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {activeTab === "original" && (
                <div className="space-y-2">
                  <Label>Nội dung gốc (Post)</Label>
                  <textarea
                    value={editOriginal}
                    onChange={(e) => setEditOriginal(e.target.value)}
                    className="w-full min-h-[200px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 resize-y focus:outline-none focus:ring-2 focus:ring-violet-500"
                    placeholder="Nhập nội dung gốc..."
                  />
                </div>
              )}

              {activeTab === "platforms" && (
                <div className="space-y-6">
                  {post.platforms.length === 0 ? (
                    <p className="text-slate-500 dark:text-slate-400 text-sm">
                      Chưa có nội dung theo nền tảng.
                    </p>
                  ) : (
                    post.platforms.map((p) => (
                      <div
                        key={p.id}
                        className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 space-y-2"
                      >
                        <div className="flex items-center gap-2">
                          {getPlatformIcon(p.platform)}
                          <span className="font-medium">
                            {getPlatformLabel(p.platform)}
                          </span>
                        </div>
                        <textarea
                          value={editPlatforms[p.id] ?? p.platformContent}
                          onChange={(e) =>
                            setEditPlatforms((prev) => ({
                              ...prev,
                              [p.id]: e.target.value,
                            }))
                          }
                          className="w-full min-h-[120px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 resize-y focus:outline-none focus:ring-2 focus:ring-violet-500"
                          placeholder="Nội dung theo nền tảng..."
                        />
                      </div>
                    ))
                  )}
                </div>
              )}

              {activeTab === "published" && (
                <div className="space-y-6">
                  {post.publishedPosts.length === 0 ? (
                    <p className="text-slate-500 dark:text-slate-400 text-sm">
                      Chưa có nội dung đã đăng.
                    </p>
                  ) : (
                    post.publishedPosts.map((pp) => (
                      <div
                        key={pp.id}
                        className="border border-slate-200 dark:border-slate-700 rounded-lg p-4 space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {getPlatformIcon(pp.platform)}
                            <span className="font-medium">
                              {getPlatformLabel(pp.platform)}
                            </span>
                            <span
                              className={cn(
                                "text-xs px-2 py-0.5 rounded",
                                pp.status === "published"
                                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30"
                                  : "bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300",
                              )}
                            >
                              {pp.status}
                            </span>
                          </div>
                          {pp.platformPostUrl && (
                            <a
                              href={pp.platformPostUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-xs text-violet-600 hover:text-violet-700 flex items-center gap-1"
                            >
                              Mở <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                        <div className="text-xs text-slate-500 dark:text-slate-400">
                          {pp.platformPublishedAt
                            ? `Đăng lúc: ${new Date(pp.platformPublishedAt).toLocaleString("vi-VN")}`
                            : `Tạo: ${new Date(pp.createdAt).toLocaleString("vi-VN")}`}
                        </div>
                        <textarea
                          value={editPublished[pp.id] ?? pp.platformPublishedContent}
                          onChange={(e) =>
                            setEditPublished((prev) => ({
                              ...prev,
                              [pp.id]: e.target.value,
                            }))
                          }
                          className="w-full min-h-[120px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 resize-y focus:outline-none focus:ring-2 focus:ring-violet-500"
                          placeholder="Nội dung đã đăng..."
                        />
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="flex justify-end gap-2 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 shrink-0">
              <Button variant="outline" onClick={onClose}>
                Đóng
              </Button>
              <Button
                onClick={handleSave}
                disabled={!hasChanges || saving}
                className="gap-2"
              >
                {saving ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Save className="size-4" />
                )}
                Lưu thay đổi
              </Button>
            </div>
          </>
        ) : null}
      </div>
    </div>
  );
}
