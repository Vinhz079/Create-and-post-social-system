"use client";

import React from "react";
import { CheckCircle2, AlertTriangle, Info, BadgeInfo } from "lucide-react";
import { FacebookIcon } from "@/components/icons/facebook-icon";
import { XIcon } from "@/components/icons/x-icon";
import { TikTokIcon } from "@/components/icons/tiktok-icon";
import { Instagram, AtSign, Youtube, Linkedin } from "lucide-react";
import type { LateAccount } from "@/types/late";
import { getCharacterCount } from "@/lib/utils";

interface PlatformStatusProps {
    selectedAccounts: LateAccount[];
    platformContents: Record<string, string>;
    platformMediaItems: Record<string, Array<{ type: "image" | "video"; url: string }>>;
    defaultContent?: string;
    defaultMediaItems?: Array<{ type: "image" | "video"; url: string }>;
}

// Platform limits configuration
const PLATFORM_LIMITS: Record<string, { maxChars: number; maxImages: number }> = {
    facebook: { maxChars: 63206, maxImages: 80 },
    instagram: { maxChars: 2150, maxImages: 10 },
    threads: { maxChars: 485, maxImages: 20 },
    twitter: { maxChars: 270, maxImages: 4 },
    youtube: { maxChars: 100, maxImages: 1 },
    linkedin: { maxChars: 2950, maxImages: 20 },
    tiktok: { maxChars: 3900, maxImages: 35 },
};

// Platform icons mapping
const getPlatformIcon = (platform: string) => {
    const normalizedPlatform = platform.toLowerCase();
    switch (normalizedPlatform) {
        case "facebook":
            return <FacebookIcon size={16} className="text-white" />;
        case "instagram":
            return <Instagram size={16} className="text-white" />;
        case "threads":
            return <AtSign size={16} className="text-white" />;
        case "twitter":
        case "x":
            return <XIcon size={16} className="text-white" />;
        case "youtube":
            return <Youtube size={16} className="text-white" />;
        case "linkedin":
            return <Linkedin size={16} className="text-white" />;
        case "tiktok":
            return <TikTokIcon size={16} className="text-white" />;
        default:
            return <div className="w-4 h-4 bg-gray-400 rounded" />;
    }
};

// Platform name mapping
const getPlatformName = (platform: string): string => {
    const normalizedPlatform = platform.toLowerCase();
    switch (normalizedPlatform) {
        case "facebook":
            return "Facebook";
        case "instagram":
            return "Instagram";
        case "threads":
            return "Threads";
        case "twitter":
        case "x":
            return "Twitter / X";
        case "youtube":
            return "YouTube";
        case "linkedin":
            return "LinkedIn";
        case "tiktok":
            return "TikTok";
        default:
            return platform;
    }
};

// Platform background color mapping
const getPlatformBgColor = (platform: string): string => {
    const normalizedPlatform = platform.toLowerCase();
    switch (normalizedPlatform) {
        case "facebook":
            return "bg-blue-600";
        case "instagram":
            return "bg-gradient-to-tr from-yellow-400 via-red-500 to-purple-600";
        case "threads":
            return "bg-black";
        case "twitter":
        case "x":
            return "bg-black";
        case "youtube":
            return "bg-red-600";
        case "linkedin":
            return "bg-blue-700";
        case "tiktok":
            return "bg-black";
        default:
            return "bg-gray-600";
    }
};

export function PlatformStatus({
    selectedAccounts,
    platformContents,
    platformMediaItems,
    defaultContent = "",
    defaultMediaItems = [],
}: PlatformStatusProps) {
    // Group accounts by platform
    const platformGroups = new Map<string, LateAccount[]>();
    selectedAccounts.forEach((acc) => {
        const platform = acc.platform?.toLowerCase() || "";
        const platformKey = platform === "twitter" || platform === "x" ? "twitter" : platform;
        if (!platformGroups.has(platformKey)) {
            platformGroups.set(platformKey, []);
        }
        platformGroups.get(platformKey)!.push(acc);
    });

    // Calculate status for each platform
    const platformStatuses = Array.from(platformGroups.entries()).map(([platformKey, accounts]) => {
        const platformContent = (platformContents[platformKey] || defaultContent).trim();
        const platformMedia = platformMediaItems[platformKey] || defaultMediaItems;
        
        // Sử dụng weighted length cho Twitter/X
        const charCount = getCharacterCount(platformContent, platformKey);
        const imageCount = platformMedia.filter((item) => item.type === "image").length;
        const videoCount = platformMedia.filter((item) => item.type === "video").length;
        const totalMediaCount = platformMedia.length;
        
        const limits = PLATFORM_LIMITS[platformKey] || { maxChars: Infinity, maxImages: Infinity };
        
        // Check if content is valid
        const isCharLimitOk = charCount <= limits.maxChars;
        const isImageLimitOk = imageCount <= limits.maxImages;
        const hasContent = charCount > 0 || totalMediaCount > 0;
        
        // Determine status
        let status: "success" | "warning" | "error" = "success";
        let statusMessage: string | null = null;
        
        if (!hasContent) {
            status = "warning";
            statusMessage = "Chưa có nội dung";
        } else if (!isCharLimitOk) {
            status = "error";
            statusMessage = `Vượt quá giới hạn ${limits.maxChars} ký tự`;
        } else if (!isImageLimitOk) {
            status = "warning";
            statusMessage = `Tối đa ${limits.maxImages} ảnh cho phép`;
        } else if (limits.maxImages === 1 && totalMediaCount > 1) {
            status = "warning";
            statusMessage = "Chỉ cho phép 1 media";
        }
        
        // Calculate percentages for progress bars
        const charPercentage = limits.maxChars > 0 ? Math.min((charCount / limits.maxChars) * 100, 100) : 0;
        const imagePercentage = limits.maxImages > 0 ? Math.min((imageCount / limits.maxImages) * 100, 100) : 0;
        
        return {
            platformKey,
            platformName: getPlatformName(accounts[0].platform || platformKey),
            accounts,
            charCount,
            imageCount,
            videoCount,
            totalMediaCount,
            limits,
            isCharLimitOk,
            isImageLimitOk,
            hasContent,
            status,
            statusMessage,
            charPercentage,
            imagePercentage,
        };
    });

    // Sort platform statuses: errors first, then warnings, then success
    const sortedPlatformStatuses = [...platformStatuses].sort((a, b) => {
        const statusOrder = { error: 0, warning: 1, success: 2 };
        return statusOrder[a.status] - statusOrder[b.status];
    });

    if (sortedPlatformStatuses.length === 0) {
        return null;
    }

    return (
        <div className="w-80 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col h-full overflow-hidden">
            <div className="mb-6">
                <h2 className="text-m font-bold mb-2 flex items-center gap-2">
                    <svg className="w-4 h-4 text-[#8b3dff]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                    Giới hạn an toàn
                </h2>
                {/* <div className="text-xs text-slate-600 dark:text-slate-400 mb-1">
                    Một số giới hạn của nền tảng chưa được đáp ứng.
                </div> */}
                <div className="relative inline-block group/tooltip">
                    <span className="text-xs text-slate-600 dark:text-slate-400 flex items-center gap-1 cursor-help">
                    Vì sao có giới hạn an toàn? <BadgeInfo size={14} />
                    </span>
                    <div className="absolute left-0 top-full mt-2 w-64 p-3 bg-slate-900 dark:bg-slate-800 text-white text-xs rounded-lg shadow-lg opacity-0 invisible group-hover/tooltip:opacity-100 group-hover/tooltip:visible transition-all duration-200 z-50 pointer-events-none">
                        <div className="space-y-1">
                            <div> Một số giới hạn của nền tảng có thể chưa được đáp ứng. </div>
                            <div>Các nền tảng tính ký tự và số lượng ảnh khác nhau.</div>
                            <div>Giới hạn an toàn giúp giảm lỗi khi đăng bài tự động.</div>
                        </div>
                        <div className="absolute -top-1 left-4 w-2 h-2 bg-slate-900 dark:bg-slate-800 rotate-45"></div>
                    </div>
                </div>
            </div>
            
            <div className="space-y-4 platform-scrollbar overflow-y-auto pr-2 flex-1">
                {sortedPlatformStatuses.map((status) => {
                    const borderColor = 
                        status.status === "success" 
                            ? "border-emerald-100 dark:border-emerald-900/30 bg-emerald-50/50 dark:bg-emerald-900/10"
                            : status.status === "error"
                            ? "border-red-100 dark:border-red-900/30 bg-red-50/50 dark:bg-red-900/10"
                            : "border-amber-100 dark:border-amber-900/30 bg-amber-50/50 dark:bg-amber-900/10";
                    
                    const statusIconColor = 
                        status.status === "success"
                            ? "text-emerald-500"
                            : status.status === "error"
                            ? "text-red-500"
                            : "text-amber-500";
                    
                    const progressBarColor =
                        status.status === "success"
                            ? "bg-emerald-500"
                            : status.status === "error"
                            ? "bg-red-500"
                            : "bg-amber-500";
                    
                    const percentageColor =
                        status.status === "success"
                            ? "text-emerald-600 dark:text-emerald-400"
                            : status.status === "error"
                            ? "text-red-600 dark:text-red-400"
                            : "text-amber-600 dark:text-amber-400";

                    return (
                        <div key={status.platformKey} className={`p-4 rounded-xl border ${borderColor} group`}>
                            <div className="flex items-center justify-between mb-3">
                                <div className="flex items-center gap-2">
                                    <div className={`w-6 h-6 rounded-md ${getPlatformBgColor(status.platformKey)} flex items-center justify-center`}>
                                        {getPlatformIcon(status.platformKey)}
                                    </div>
                                    <span className="font-semibold text-sm">{status.platformName}</span>
                                </div>
                                {status.status === "success" ? (
                                    <CheckCircle2 size={18} className={statusIconColor} />
                                ) : (
                                    <AlertTriangle size={18} className={statusIconColor} />
                                )}
                            </div>
                            
                            {/* Character Count */}
                            <div className="mb-3">
                                <div className="flex items-center justify-between text-xs mb-1">
                                    <span className="text-slate-500 dark:text-slate-400">
                                        {status.charCount}/{status.limits.maxChars === Infinity ? "∞" : status.limits.maxChars} ký tự
                                    </span>
                                    {status.limits.maxChars !== Infinity && (
                                        <span className={`font-bold ${percentageColor}`}>
                                            {Math.round(status.charPercentage)}%
                                        </span>
                                    )}
                                </div>
                                {status.limits.maxChars !== Infinity && (
                                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                                        <div 
                                            className={`${progressBarColor} h-full rounded-full transition-all`}
                                            style={{ width: `${status.charPercentage}%` }}
                                        />
                                    </div>
                                )}
                            </div>
                            
                            {/* Media Count */}
                            <div className="mb-2">
                                <div className="flex items-center justify-between text-xs mb-1">
                                    <span className="text-slate-500 dark:text-slate-400">
                                        {status.limits.maxImages !== Infinity ? (
                                            <>
                                                {status.imageCount}/{status.limits.maxImages} ảnh
                                                {status.videoCount > 0 && ` • ${status.videoCount} video`}
                                            </>
                                        ) : (
                                            <>
                                                {status.imageCount > 0 && `${status.imageCount} ảnh`}
                                                {status.imageCount > 0 && status.videoCount > 0 && " • "}
                                                {status.videoCount > 0 && `${status.videoCount} video`}
                                                {status.totalMediaCount === 0 && "Chưa có media"}
                                            </>
                                        )}
                                    </span>
                                    {status.limits.maxImages !== Infinity && status.imageCount > 0 && (
                                        <span className={`font-bold ${percentageColor}`}>
                                            {Math.round(status.imagePercentage)}%
                                        </span>
                                    )}
                                </div>
                                {status.limits.maxImages !== Infinity && status.imageCount > 0 && (
                                    <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                                        <div 
                                            className={`${progressBarColor} h-full rounded-full transition-all`}
                                            style={{ width: `${status.imagePercentage}%` }}
                                        />
                                    </div>
                                )}
                            </div>
                            
                            {/* Status Message */}
                            {status.statusMessage && (
                                <p className={`text-[10px] ${percentageColor} mt-2 flex items-center gap-1`}>
                                    <Info size={12} />
                                    {status.statusMessage}
                                </p>
                            )}
                            
                            {/* Platform-specific warnings */}
                            {status.platformKey === "twitter" && status.imageCount > 4 && (
                                <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-2 flex items-center gap-1">
                                    <Info size={12} />
                                    Tối đa 4 ảnh cho phép mỗi bài đăng
                                </p>
                            )}
                            {status.platformKey === "youtube" && status.totalMediaCount > 1 && (
                                <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-2 flex items-center gap-1">
                                    <Info size={12} />
                                    Chỉ cho phép 1 video cho YouTube
                                </p>
                            )}
                            {/* {status.platformKey === "tiktok" && status.totalMediaCount > 1 && (
                                <p className="text-[10px] text-amber-600 dark:text-amber-400 mt-2 flex items-center gap-1">
                                    <Info size={12} />
                                    Chỉ cho phép 1 video cho TikTok
                                </p>
                            )} */}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

