import React, { useState } from "react";
import { X, ChevronDown, ChevronUp, Image as ImageIcon, ExternalLink, Clock, Plus } from "lucide-react";
import { FacebookIcon } from "@/components/icons/facebook-icon";
import { XIcon } from "@/components/icons/x-icon";
import { TikTokIcon } from "@/components/icons/tiktok-icon";
import { Instagram, Linkedin, Youtube, AtSign } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
export type ModalPostRecord = {
    id: string;
    postId: string;
    platform: string;
    status: string;
    postMethod: string;
    createdAt?: string;
    platformUserName: string | null;
    platformPostUrl: string | null;
    platformPublishedAt: string | null;
    platformPublishedContent?: string;
    providerReturnedContent?: string | null;
    post: {
        originalContent: string;
        mediaItems: { type: string; url: string; order: number }[];
    } | null;
};

export type ModalPostGroup = {
    postId: string;
    createdAt: string;
    originalContent: string;
    media: { type: string; url: string; order: number } | null;
    records: ModalPostRecord[];
    status: string;
};

type DailyPostsModalProps = {
    date: Date;
    groups: ModalPostGroup[];
    onClose: () => void;
};

function getPlatformIcon(platform: string): React.ReactNode {
    const key = (platform || "").toUpperCase();
    switch (key) {
        case "INSTAGRAM":
            return (
                <div className="size-5 rounded bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600 flex items-center justify-center text-white shrink-0">
                    <Instagram size={12} className="text-white" />
                </div>
            );
        case "FACEBOOK":
            return (
                <div className="size-5 rounded bg-blue-600 flex items-center justify-center text-white shrink-0">
                    <FacebookIcon size={12} className="text-white" />
                </div>
            );
        case "THREADS":
            return (
                <div className="size-5 rounded bg-black dark:bg-white dark:text-black flex items-center justify-center text-white shrink-0">
                    <AtSign size={12} className="text-current" />
                </div>
            );
        case "TIKTOK":
            return (
                <div className="size-5 rounded bg-slate-900 flex items-center justify-center text-white shrink-0">
                    <TikTokIcon size={12} className="text-white" />
                </div>
            );
        case "TWITTER":
            return (
                <div className="size-5 rounded bg-black dark:bg-white dark:text-black flex items-center justify-center text-white shrink-0">
                    <XIcon size={12} className="text-current" />
                </div>
            );
        case "YOUTUBE":
            return (
                <div className="size-5 rounded bg-red-600 flex items-center justify-center text-white shrink-0">
                    <Youtube size={12} className="text-white" />
                </div>
            );
        case "LINKEDIN":
            return (
                <div className="size-5 rounded bg-blue-700 flex items-center justify-center text-white shrink-0">
                    <Linkedin size={12} className="text-white" />
                </div>
            );
        default:
            return (
                <div className="size-5 rounded bg-slate-600 flex items-center justify-center text-white text-[10px] font-bold uppercase shrink-0">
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
            return "X (Twitter)";
        case "YOUTUBE":
            return "YouTube";
        case "LINKEDIN":
            return "LinkedIn";
        default:
            return platform;
    }
}

function PostItem({ group }: { group: ModalPostGroup }) {
    const [expanded, setExpanded] = useState(false);

    const title = group.originalContent
        ? group.originalContent.replace(/<[^>]+>/g, "").trim().split(/\r?\n/)[0].slice(0, 80)
        : `Chiến dịch #${group.postId.slice(-6)}`;

    const description = group.originalContent
        ? group.originalContent.replace(/<[^>]+>/g, "").trim().slice(0, 150) + (group.originalContent.length > 150 ? "..." : "")
        : "Không có nội dung";

    return (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-sm mb-4 overflow-hidden">
            <div className="p-4">
                <div className="flex gap-4">
                    <div className="w-24 h-24 shrink-0 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                        {group.media?.url ? (
                            <img src={group.media.url} alt="Thumbnail" className="w-full h-full object-cover" />
                        ) : (
                            <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                                <ImageIcon size={20} className="mb-1" />
                                <span className="text-[10px]">No image</span>
                            </div>
                        )}
                    </div>
                    <div className="flex-1 min-w-0">
                        <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100 truncate">{title || "Bài viết không tiêu đề"}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2 leading-relaxed">
                            {description}
                        </p>
                        <div className="mt-2 flex items-center gap-2 text-[10px] text-slate-400 font-medium pb-2">
                            <Clock size={12} />
                            <span>{new Date(group.createdAt).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}</span>
                        </div>

                        <button
                            onClick={() => setExpanded(!expanded)}
                            className="mt-2 w-full flex items-center justify-between text-xs font-medium bg-slate-50 hover:bg-slate-100 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-3 py-2 rounded-lg transition-colors"
                        >
                            <span>Xem bài viết trên các nền tảng ({group.records.length})</span>
                            {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                        </button>
                    </div>
                </div>
            </div>

            {expanded && (
                <div className="bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 p-4 space-y-3">
                    {group.records.map((record) => {
                        const platContent = (record.providerReturnedContent?.trim() || record.platformPublishedContent?.trim() || record.post?.originalContent || group.originalContent) ?? "";
                        const platMedia = record.post?.mediaItems?.[0] || group.media;
                        const plain = platContent ? platContent.replace(/<[^>]+>/g, "").trim() : "";
                        const platDesc = plain || "Không có nội dung";
                        const normalizedStatus = (record.status || "").toUpperCase();

                        return (
                            <div key={record.id} className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg p-3 flex gap-3">
                                <div className="w-16 h-16 shrink-0 rounded-md overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                                    {platMedia?.url ? (
                                        <img src={platMedia.url} alt="Platform Thumbnail" className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center text-slate-400">
                                            <ImageIcon size={14} className="mb-1" />
                                        </div>
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5 mb-1.5">
                                        {getPlatformIcon(record.platform)}
                                        <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{getPlatformLabel(record.platform)}</span>
                                        <span className={`ml-auto text-[10px] px-1.5 py-0.5 rounded font-semibold ${normalizedStatus === "PUBLISHED" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400" :
                                            normalizedStatus === "FAILED" || normalizedStatus === "ERROR" ? "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400" :
                                                "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400"
                                            }`}>
                                            {normalizedStatus === "PUBLISHED" ? "Đã đăng" : (normalizedStatus === "FAILED" || normalizedStatus === "ERROR" ? "Lỗi" : "Đang xử lý")}
                                        </span>
                                    </div>
                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                                        {platDesc}
                                    </p>
                                    {record.platformPostUrl && (
                                        <a href={record.platformPostUrl} target="_blank" rel="noreferrer" className="mt-1.5 inline-flex items-center gap-1 text-[10px] font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300">
                                            Xem trên {getPlatformLabel(record.platform)} <ExternalLink size={10} />
                                        </a>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export function DailyPostsModal({ date, groups, onClose }: DailyPostsModalProps) {
    const dateStr = date.toLocaleDateString("vi-VN", {
        weekday: 'long',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
            <div
                className="fixed inset-0"
                onClick={onClose}
            />
            <div className="relative w-full max-w-2xl max-h-[90vh] flex flex-col bg-white dark:bg-[#0f172a] rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200 border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 backdrop-blur-md">
                    <div className="space-y-1">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-none">
                            Bài viết trong ngày
                        </h3>
                        <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                            {dateStr}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-2 rounded-full text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:hover:text-slate-300 dark:hover:bg-slate-800 transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-50/50 dark:bg-[#0f172a]">
                    {groups.length > 0 ? (
                        <div className="space-y-4">
                            {groups.map((group) => (
                                <PostItem key={group.postId} group={group} />
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-12 text-center h-full">
                            <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                                <ImageIcon className="text-slate-400" size={24} />
                            </div>
                            <p className="text-slate-500 dark:text-slate-400 font-medium">Không có bài viết nào trong ngày này.</p>
                        </div>
                    )}
                </div>

                <div className="flex justify-center px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/50 shrink-0">
                    <Link href="/post-manual">
                        <Button
                            className="bg-[#8b3dff] rounded-md text-white hover:bg-[#8b3dff]/90 flex items-center gap-2 px-4 py-4 shadow-sm"
                        >
                            <Plus className="h-4 w-4" />
                            Thêm bài viết mới
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
