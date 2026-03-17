"use client";

import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { X, Loader2, Link as LinkIcon, Instagram, Youtube, Linkedin, MessageCircle, Camera, AtSign, Image as ImageIcon, Unlink } from "lucide-react";
import { DisconnectConfirmModal } from "./disconnect-confirm-modal";
import { FacebookIcon } from "@/components/icons/facebook-icon";
import { XIcon } from "@/components/icons/x-icon";
import { TikTokIcon } from "@/components/icons/tiktok-icon";
import { toast } from "sonner";
import { fetchAccounts, connectPlatform, disconnectAccount } from "@/lib/late-api";
import type { LateAccount } from "@/types/late";

interface PostComposerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (selectedAccounts: LateAccount[]) => void;
  mediaItems?: Array<{ type: "image" | "video"; url: string }>; // Media items to check for required platforms
}

// Platforms that require media (image/video)
// Based on Late API docs: Instagram, Pinterest, TikTok, and Snapchat require media
// YouTube requires video specifically
const PLATFORMS_REQUIRING_MEDIA = ["instagram", "pinterest", "tiktok", "snapchat", "youtube"];

// Platforms that require video specifically (not just any media)
const PLATFORMS_REQUIRING_VIDEO = ["youtube"];

const PLATFORM_ICONS: Record<string, React.ReactNode> = {
  facebook: <FacebookIcon size={20} className="text-blue-600" />,
  instagram: <Instagram size={20} className="text-pink-500" />,
  twitter: <XIcon size={20} className="text-black" />,
  x: <XIcon size={20} className="text-black" />,
  threads: <AtSign size={20} className="text-black" />,
  youtube: <Youtube size={20} className="text-red-600" />,
  linkedin: <Linkedin size={20} className="text-blue-700" />,
  tiktok: <TikTokIcon size={20} className="text-black" />,
  pinterest: <ImageIcon className="w-5 h-5" />,
  reddit: <MessageCircle className="w-5 h-5" />,
  bluesky: <MessageCircle className="w-5 h-5" />,
  "google-business": <LinkIcon className="w-5 h-5" />,
  telegram: <MessageCircle className="w-5 h-5" />,
  snapchat: <Camera className="w-5 h-5" />,
};

const PLATFORM_NAMES: Record<string, string> = {
  facebook: "Facebook",
  instagram: "Instagram",
  twitter: "X (Twitter)",
  x: "X (Twitter)",
  threads: "Threads",
  youtube: "YouTube",
  linkedin: "LinkedIn",
  tiktok: "TikTok",
  pinterest: "Pinterest",
  reddit: "Reddit",
  bluesky: "Bluesky",
  "google-business": "Google Business",
  telegram: "Telegram",
  snapchat: "Snapchat",
};

export function PostComposerModal({ isOpen, onClose, onSubmit, mediaItems = [] }: PostComposerModalProps) {
  const [accounts, setAccounts] = useState<LateAccount[]>([]);
  const [selectedAccountIds, setSelectedAccountIds] = useState<Set<string>>(new Set());
  const [isLoading, setIsLoading] = useState(false);
  const [isConnecting, setIsConnecting] = useState<string | null>(null);
  const [groupedAccounts, setGroupedAccounts] = useState<Record<string, LateAccount[]>>({});
  const [isDisconnecting, setIsDisconnecting] = useState<string | null>(null);
  const [accountToDisconnect, setAccountToDisconnect] = useState<LateAccount | null>(null);
  const [isDisconnectConfirmOpen, setIsDisconnectConfirmOpen] = useState(false);
  const connectTimerRef = useRef<any>(null);


  // Xác định tài khoản nào đang khả dụng để chọn (đủ điều kiện media)
  const isAccountSelectable = (account: LateAccount) => {
    const platform = account.platform?.toLowerCase() || "";
    const requiresMedia = PLATFORMS_REQUIRING_MEDIA.includes(platform);
    const requiresVideo = PLATFORMS_REQUIRING_VIDEO.includes(platform);
    const hasMedia = mediaItems.length > 0;
    const hasVideo = mediaItems.some((item) => item.type === "video");
    const isDisabled = requiresVideo ? !hasVideo : requiresMedia && !hasMedia;
    return !isDisabled;
  };

  const allSelectableAccountIds = accounts.filter(isAccountSelectable).map((acc) => acc._id);
  const isAllSelectableSelected =
    allSelectableAccountIds.length > 0 &&
    allSelectableAccountIds.every((id) => selectedAccountIds.has(id));

  useEffect(() => {
    if (isOpen) {
      // Always fetch fresh accounts when modal opens (no cache)
      loadAccounts();
    } else {
      // Reset selection and clear accounts when modal closes
      setSelectedAccountIds(new Set());
      setAccounts([]); // Clear accounts to force fresh fetch next time
    }
  }, [isOpen]);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;

      if (event.data?.type === 'OAUTH_SUCCESS') {
        const { platform } = event.data;
        toast.success(`Kết nối thành công với ${platform || 'nền tảng'}!`);
        setIsConnecting(null);
        // Refresh accounts
        loadAccounts();
      } else if (event.data?.type === 'OAUTH_ERROR') {
        toast.error(`Lỗi kết nối: ${event.data.error}`);
        setIsConnecting(null);
      }

      if (event.data?.type === 'OAUTH_SUCCESS' || event.data?.type === 'OAUTH_ERROR') {
        if (connectTimerRef.current) {
          clearInterval(connectTimerRef.current);
          connectTimerRef.current = null;
        }
      }
    };

    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
      if (connectTimerRef.current) clearInterval(connectTimerRef.current);
    };
  }, []);

  useEffect(() => {
    // Group accounts by platform
    const grouped: Record<string, LateAccount[]> = {};
    accounts.forEach((account) => {
      const platform = account.platform.toLowerCase();
      if (!grouped[platform]) {
        grouped[platform] = [];
      }
      grouped[platform].push(account);
    });
    setGroupedAccounts(grouped);
  }, [accounts]);

  const loadAccounts = async () => {
    setIsLoading(true);
    try {
      const data = await fetchAccounts();
      setAccounts(data.accounts || []);
      if (data.accounts && data.accounts.length === 0) {
        toast.info("Chưa có tài khoản nào được kết nối. Vui lòng kết nối platform để bắt đầu.");
      }
    } catch (error) {
      console.error("Error loading accounts:", error);
      const errorMessage = error instanceof Error
        ? error.message
        : "Không thể tải danh sách tài khoản";
      toast.error(errorMessage);
      // Set empty array to prevent UI errors
      setAccounts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleAccount = (accountId: string) => {
    const newSelected = new Set(selectedAccountIds);
    if (newSelected.has(accountId)) {
      newSelected.delete(accountId);
    } else {
      newSelected.add(accountId);
    }
    setSelectedAccountIds(newSelected);
  };

  const handleToggleSelectAll = () => {
    const newSelected = new Set(selectedAccountIds);

    if (isAllSelectableSelected) {
      // Bỏ chọn tất cả tài khoản khả dụng
      allSelectableAccountIds.forEach((id) => newSelected.delete(id));
    } else {
      // Chọn tất cả tài khoản khả dụng
      allSelectableAccountIds.forEach((id) => newSelected.add(id));
    }

    setSelectedAccountIds(newSelected);
  };

  const handleConnectPlatform = async (platform: string) => {
    setIsConnecting(platform);
    try {
      const redirectUrl = `${window.location.origin}/connect-callback`;
      const data = await connectPlatform(platform, redirectUrl);

      // Mở popup thay vì redirect
      const width = 600;
      const height = 700;
      const left = window.innerWidth / 2 - width / 2;
      const top = window.innerHeight / 2 - height / 2;

      const popup = window.open(
        data.authUrl,
        `Connect ${platform}`,
        `width=${width},height=${height},top=${top},left=${left},toolbar=no,menubar=no,scrollbars=yes`
      );

      // Monitor if popup is closed manually
      if (connectTimerRef.current) clearInterval(connectTimerRef.current);
      connectTimerRef.current = setInterval(() => {
        if (popup?.closed) {
          setIsConnecting(null);
          if (connectTimerRef.current) {
            clearInterval(connectTimerRef.current);
            connectTimerRef.current = null;
          }
        }
      }, 1000);

    } catch (error) {
      console.error("Error connecting platform:", error);
      toast.error(error instanceof Error ? error.message : "Không thể kết nối nền tảng");
      setIsConnecting(null);
    }
  };

  const handleDisconnectAccount = (e: React.MouseEvent, account: LateAccount) => {
    e.stopPropagation();
    setAccountToDisconnect(account);
    setIsDisconnectConfirmOpen(true);
  };

  const handleConfirmDisconnect = async () => {
    if (!accountToDisconnect) return;

    const accountId = accountToDisconnect._id;
    setIsDisconnecting(accountId);
    try {
      await disconnectAccount(accountId);
      toast.success("Ngắt kết nối tài khoản thành công");
      // Cập nhật lại danh sách tài khoản
      await loadAccounts();
      // Bỏ chọn tài khoản nếu đang chọn
      const newSelectedIds = new Set(selectedAccountIds);
      if (newSelectedIds.has(accountId)) {
        newSelectedIds.delete(accountId);
        setSelectedAccountIds(newSelectedIds);
      }
      setIsDisconnectConfirmOpen(false);
      setAccountToDisconnect(null);
    } catch (error) {
      console.error("Error disconnecting account:", error);
      toast.error(error instanceof Error ? error.message : "Không thể ngắt kết nối tài khoản");
    } finally {
      setIsDisconnecting(null);
    }
  };

  const handleSubmit = () => {
    const selectedAccounts = accounts.filter((account) =>
      selectedAccountIds.has(account._id)
    );

    if (selectedAccounts.length === 0) {
      toast.error("Vui lòng chọn ít nhất một nền tảng");
      return;
    }

    // Check if any selected platform requires media
    const hasMedia = mediaItems.length > 0;
    const hasVideo = mediaItems.some((item) => item.type === "video");
    const selectedPlatformsRequiringMedia = selectedAccounts.filter((acc) =>
      PLATFORMS_REQUIRING_MEDIA.includes(acc.platform?.toLowerCase() || "")
    );
    const selectedPlatformsRequiringVideo = selectedAccounts.filter((acc) =>
      PLATFORMS_REQUIRING_VIDEO.includes(acc.platform?.toLowerCase() || "")
    );

    // Check for platforms requiring video specifically (e.g., YouTube)
    if (selectedPlatformsRequiringVideo.length > 0 && !hasVideo) {
      const platformNames = selectedPlatformsRequiringVideo
        .map((acc) => PLATFORM_NAMES[acc.platform?.toLowerCase() || ""] || acc.platform)
        .join(", ");
      toast.error(
        `Các nền tảng ${platformNames} yêu cầu phải có video. Vui lòng thêm video trước khi đăng.`
      );
      return;
    }

    // Check for platforms requiring any media (image or video)
    const otherPlatformsRequiringMedia = selectedPlatformsRequiringMedia.filter(
      (acc) => !PLATFORMS_REQUIRING_VIDEO.includes(acc.platform?.toLowerCase() || "")
    );
    if (otherPlatformsRequiringMedia.length > 0 && !hasMedia) {
      const platformNames = otherPlatformsRequiringMedia
        .map((acc) => PLATFORM_NAMES[acc.platform?.toLowerCase() || ""] || acc.platform)
        .join(", ");
      toast.error(
        `Các nền tảng ${platformNames} yêu cầu phải có ảnh/video. Vui lòng thêm media trước khi chọn.`
      );
      return;
    }

    onSubmit(selectedAccounts);
  };

  const allPlatforms = [
    "facebook",
    "instagram",
    "twitter",
    "threads",
    "youtube",
    "linkedin",
    "tiktok",
    // "pinterest",
    // "reddit",
    // "bluesky",
    // "google-business",
    // "telegram",
    // "snapchat",
  ];

  if (!isOpen) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onClose();
          }
        }}
      >
        <Card className="w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between border-b">
            <CardTitle>Chọn nền tảng đăng bài</CardTitle>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={isAllSelectableSelected}
                  onCheckedChange={handleToggleSelectAll}
                  disabled={allSelectableAccountIds.length === 0 || isLoading}
                />
                <span className="text-sm font-medium">
                  Chọn tất cả tài khoản khả dụng
                </span>
              </div>
              <span className="text-xs text-gray-500">
                Đã chọn {selectedAccountIds.size}
              </span>
            </div>
            {isLoading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              </div>
            ) : (
              <div className="space-y-6">
                {allPlatforms.map((platform) => {
                  const platformAccounts = groupedAccounts[platform] || [];
                  const hasAccounts = platformAccounts.length > 0;
                  const requiresMedia = PLATFORMS_REQUIRING_MEDIA.includes(platform);
                  const requiresVideo = PLATFORMS_REQUIRING_VIDEO.includes(platform);
                  const hasMedia = mediaItems.length > 0;
                  const hasVideo = mediaItems.some((item) => item.type === "video");
                  const isDisabled = requiresVideo
                    ? !hasVideo
                    : requiresMedia && !hasMedia;

                  return (
                    <div
                      key={platform}
                      className={`border rounded-lg p-4 ${isDisabled ? "opacity-50 bg-gray-50" : ""}`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          {PLATFORM_ICONS[platform] || <LinkIcon className="w-5 h-5" />}
                          <h3 className="font-semibold capitalize">
                            {PLATFORM_NAMES[platform] || platform}
                          </h3>
                          {/* {requiresVideo && (
                          <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded">
                            Cần video
                          </span>
                        )}
                        {requiresMedia && !requiresVideo && (
                          <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded">
                            Cần ảnh/video
                          </span>
                        )} */}
                          {platform == "instagram" && (
                            <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded">
                              Ảnh sẽ tự động tối ưu theo yêu cầu của Instagram.
                            </span>
                          )}
                        </div>
                        {hasAccounts ? (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => handleDisconnectAccount(e, platformAccounts[0])}
                            disabled={isDisconnecting === platformAccounts[0]._id}
                            className="flex items-center gap-2 text-red-500 hover:text-red-600 hover:bg-red-50 border-red-200"
                          >
                            {isDisconnecting === platformAccounts[0]._id ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Đang ngắt...
                              </>
                            ) : (
                              <>
                                <Unlink className="w-4 h-4" />
                                Ngắt kết nối
                              </>
                            )}
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleConnectPlatform(platform)}
                            disabled={!!isConnecting}
                            className="flex items-center gap-2"
                          >
                            {isConnecting === platform ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                Đang kết nối...
                              </>
                            ) : (
                              <>
                                <LinkIcon className="w-4 h-4" />
                                Kết nối {PLATFORM_NAMES[platform] || platform}
                              </>
                            )}
                          </Button>
                        )}
                      </div>

                      {isDisabled && requiresVideo && !hasVideo && (
                        <div className="mb-2 p-2 bg-orange-50 border border-orange-200 rounded text-xs text-orange-700">
                          ⚠️ Nền tảng này yêu cầu phải có video. Vui lòng thêm video trước khi chọn.
                        </div>
                      )}
                      {isDisabled && requiresMedia && !requiresVideo && !hasMedia && (
                        <div className="mb-2 p-2 bg-orange-50 border border-orange-200 rounded text-xs text-orange-700">
                          ⚠️ Nền tảng này yêu cầu phải có ảnh hoặc video. Vui lòng thêm media trước khi chọn.
                        </div>
                      )}
                      {hasAccounts ? (
                        <div className="space-y-2">
                          {platformAccounts.map((account) => {
                            const isSelected = selectedAccountIds.has(account._id);
                            return (
                              <div
                                key={account._id}
                                className={`flex items-center gap-3 p-2 rounded ${isDisabled
                                  ? "opacity-50 cursor-not-allowed"
                                  : "hover:bg-gray-50 cursor-pointer"
                                  }`}
                                onClick={() => {
                                  if (!isDisabled) {
                                    handleToggleAccount(account._id);
                                  } else {
                                    if (requiresVideo) {
                                      toast.error(
                                        `Nền tảng ${PLATFORM_NAMES[platform]} yêu cầu phải có video`
                                      );
                                    } else {
                                      toast.error(
                                        `Nền tảng ${PLATFORM_NAMES[platform]} yêu cầu phải có ảnh/video`
                                      );
                                    }
                                  }
                                }}
                              >
                                <Checkbox checked={isSelected} disabled={isDisabled} />
                                <div className="flex-1">
                                  <p className="font-medium text-sm">
                                    {account.displayName || account.username || account._id}
                                  </p>
                                  {account.username && account.username !== account.displayName && (
                                    <p className="text-xs text-gray-500">@{account.username}</p>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-500">
                          Chưa có tài khoản nào được kết nối
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
          <div className="border-t p-4 flex justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Hủy
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={selectedAccountIds.size === 0 || isLoading}
            >
              Xác nhận ({selectedAccountIds.size})
            </Button>
          </div>
        </Card>
      </div>

      <DisconnectConfirmModal
        isOpen={isDisconnectConfirmOpen}
        onClose={() => {
          setIsDisconnectConfirmOpen(false);
          setAccountToDisconnect(null);
        }}
        onConfirm={handleConfirmDisconnect}
        platformName={accountToDisconnect ? PLATFORM_NAMES[accountToDisconnect.platform?.toLowerCase()] || accountToDisconnect.platform : ""}
        displayName={accountToDisconnect ? accountToDisconnect.displayName || accountToDisconnect.username || "" : ""}
        isDisconnecting={isDisconnecting === (accountToDisconnect?._id || null)}
      />
    </>
  );
}

