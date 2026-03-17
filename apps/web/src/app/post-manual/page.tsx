"use client";

import React, { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import {
    Plus,
    FileText,
    Filter,
    Instagram,
    AtSign,
    ChevronDown,
    Send,
    ClipboardPaste,
    Copy,
    Save,
    Sparkles,
    X,
    Zap,
    Loader2,
    Youtube,
    Linkedin,
    RotateCcw,
    Grid,
    ImageIcon
} from "lucide-react";
import { MainSidebar } from "@/components/layout/main-sidebar";
import { FacebookIcon } from "@/components/icons/facebook-icon";
import { XIcon } from "@/components/icons/x-icon";
import { TikTokIcon } from "@/components/icons/tiktok-icon";
import { PostComposerModal } from "@/components/post-composer-modal";
import { PostConfirmModal } from "@/components/post-confirm-modal";
import { SchedulePostModal } from "@/components/post-manual/schedule-post-modal";
import { PlatformPreview } from "@/components/previews";
import { MediaLibrary } from "@/components/media-library";
import { MediaUploadButton } from "@/components/media-upload-button";
import { PlatformStatus } from "@/components/platform-status";
import { PublishButton } from "@/components/post-manual/publish-button";
import { toast } from "sonner";
import type { LateAccount } from "@/types/late";
import { uploadMediaToLate, fetchAccounts } from "@/lib/late-api";
import { createDraftPost, fetchDraftPostDetail, updateDraftPost } from "@/lib/post-draft";
import { cropImageForInstagram } from "@/utils/image-crop";
import { getCharacterCount } from "@/lib/utils";

const INITIAL_CONTENT = "";

// Các nền tảng bắt buộc có ít nhất 1 ảnh hoặc video; nếu không có media thì set status REMOVED khi tải draft.
const PLATFORMS_REQUIRING_MEDIA = ["instagram", "youtube", "tiktok"];

export default function PostManualPage() {
    const searchParams = useSearchParams();
    const [content, setContent] = useState(INITIAL_CONTENT);
    const [charCount, setCharCount] = useState(INITIAL_CONTENT.length);
    const [mounted, setMounted] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [draftPostId, setDraftPostId] = useState<string | null>(null);
    const draftSaveTimerRef = useRef<any>(null);
    const draftSaveInFlightRef = useRef(false);
    // Media cho tab default (áp dụng cho tất cả các tab khi thêm/xóa ở default)
    const [mediaItems, setMediaItems] = useState<Array<{ type: "image" | "video"; url: string }>>([]);
    const [mediaFiles, setMediaFiles] = useState<Map<number, File>>(new Map()); // Lưu File objects để upload sau
    // Media riêng cho từng platform
    const [platformMediaItems, setPlatformMediaItems] = useState<Record<string, Array<{ type: "image" | "video"; url: string }>>>({});
    const [platformMediaFiles, setPlatformMediaFiles] = useState<Record<string, Map<number, File>>>({});
    // Ảnh riêng cho Instagram (đã crop đúng tỉ lệ), giữ riêng để không ảnh hưởng ảnh gốc
    const [instagramMediaItems, setInstagramMediaItems] = useState<Array<{ type: "image" | "video"; url: string }>>([]);
    const [instagramMediaFiles, setInstagramMediaFiles] = useState<Map<number, File>>(new Map());
    const [selectedAccounts, setSelectedAccounts] = useState<LateAccount[]>([]);
    const [isConfirmOpen, setIsConfirmOpen] = useState(false);
    const [isScheduleOpen, setIsScheduleOpen] = useState(false);
    const [showUrlInput, setShowUrlInput] = useState(false);
    const [urlInput, setUrlInput] = useState("");
    const [showImageMenu, setShowImageMenu] = useState(false);
    const [zoomedMedia, setZoomedMedia] = useState<{ type: "image" | "video"; url: string } | null>(null);
    const [activeTab, setActiveTab] = useState<"default" | "facebook" | "instagram" | "threads" | "twitter" | "youtube" | "linkedin" | "tiktok">("default");
    // Store content for each platform separately
    const [platformContents, setPlatformContents] = useState<Record<string, string>>({});
    const [showDeleteMediaWarning, setShowDeleteMediaWarning] = useState(false);
    const [mediaToDeleteIndex, setMediaToDeleteIndex] = useState<number | null>(null);
    const [platformsToUncheckOnDelete, setPlatformsToUncheckOnDelete] = useState<string[]>([]);
    const [isDeleteAll, setIsDeleteAll] = useState(false);
    const [hintMessage, setHintMessage] = useState<string | null>(null);
    const [showValidationPanel, setShowValidationPanel] = useState(false);
    const [draftPlatforms, setDraftPlatforms] = useState<string[]>([]);
    // Saved posts from DB
    const [savedPosts, setSavedPosts] = useState<Array<{
        id: string;
        originalContent: string;
        createdAt: string;
        updatedAt: string;
        mediaItems: Array<{ type: string; url: string; order: number }>;
        platforms: Array<{ platform: string }>;
    }>>([]);
    const [savedPostsLoading, setSavedPostsLoading] = useState(false);
    const [savedPostsLoadingMore, setSavedPostsLoadingMore] = useState(false);
    const [savedPostsHasMore, setSavedPostsHasMore] = useState(false);
    const [savedPostsNextCursor, setSavedPostsNextCursor] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const editorRef = useRef<HTMLDivElement>(null);
    const hasShownConnectionToast = useRef(false);
    const imageMenuRef = useRef<HTMLDivElement>(null);
    const previousTabRef = useRef<typeof activeTab>("default");
    const isLoadingDraftRef = useRef(false);

    useEffect(() => {
        setMounted(true);
        if (editorRef.current) {
            editorRef.current.innerText = content;
            updateCharCount();
        }
    }, []);

    // Fetch saved posts from DB
    const fetchSavedPosts = useCallback(async (opts?: { mode?: "refresh" | "more"; cursor?: string | null }) => {
        const mode = opts?.mode ?? "refresh";
        if (mode === "more") setSavedPostsLoadingMore(true);
        else setSavedPostsLoading(true);

        try {
            const limit = 50;
            const cursor = mode === "more" ? (opts?.cursor ?? null) : null;
            const url =
                mode === "more" && cursor
                    ? `/api/posts/draft?limit=${limit}&cursor=${encodeURIComponent(cursor)}`
                    : `/api/posts/draft?limit=${limit}`;

            const res = await fetch(url);
            if (res.ok) {
                const data = await res.json();
                const items = (data.items || []) as typeof savedPosts;
                setSavedPosts((prev) => {
                    if (mode !== "more") return items;
                    const existing = new Set(prev.map((p) => p.id));
                    const next = items.filter((p) => !existing.has(p.id));
                    return [...prev, ...next];
                });
                setSavedPostsHasMore(!!data.hasMore);
                setSavedPostsNextCursor(data.nextCursor || null);
            }
        } catch (err) {
            console.error("Failed to fetch saved posts:", err);
        } finally {
            if (mode === "more") setSavedPostsLoadingMore(false);
            else setSavedPostsLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchSavedPosts({ mode: "refresh" });
    }, [fetchSavedPosts]);

    // Sync editor content when switching tabs (but don't auto-sync from default to platforms)
    useEffect(() => {
        // Update previous tab reference
        previousTabRef.current = activeTab;
    }, [activeTab]);

    // Sync editor content when switching to default tab
    useEffect(() => {
        if (activeTab === "default" && editorRef.current) {
            const currentEditorContent = editorRef.current.innerText || "";
            if (content !== currentEditorContent) {
                editorRef.current.innerText = content;
                updateCharCount();
            }
        }
    }, [activeTab, content]);

    // Check if should open modal from query params (when redirecting from connect-callback)
    useEffect(() => {
        const openModal = searchParams.get("openModal");
        const connected = searchParams.get("connected");

        if (openModal === "true" || connected === "true") {
            // Small delay to ensure page is fully loaded
            setTimeout(() => {
                setIsModalOpen(true);
                // Show success toast if coming from connection (only once)
                if (connected === "true" && !hasShownConnectionToast.current) {
                    toast.success("Kết nối thành công! Vui lòng chọn nền tảng để đăng bài.");
                    hasShownConnectionToast.current = true;
                }
            }, 300);
        }
    }, [searchParams]);

    // Close image menu when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (imageMenuRef.current && !imageMenuRef.current.contains(event.target as Node)) {
                setShowImageMenu(false);
            }
        };

        if (showImageMenu) {
            document.addEventListener("mousedown", handleClickOutside);
        }

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [showImageMenu]);

    const updateCharCount = () => {
        if (editorRef.current) {
            // updateCharCount chỉ dùng cho default editor, dùng length thông thường
            setCharCount(editorRef.current.innerText.length);
        }
    };

    const handleInput = (e: React.FormEvent<HTMLDivElement>) => {
        const newContent = editorRef.current?.innerText || "";
        setContent(newContent);
        updateCharCount();
    };

    const execCommand = (command: string, value?: string) => {
        if (typeof document !== 'undefined' && editorRef.current) {
            document.execCommand(command, false, value);
            editorRef.current.focus();
            // Sync content to state after formatting
            const newContent = editorRef.current.innerText || "";
            setContent(newContent);
            updateCharCount();
        }
    };

    const getEditorContent = () => {
        if (editorRef.current) {
            // Lấy text content (plain text) hoặc innerHTML nếu muốn giữ format
            return editorRef.current.innerText || editorRef.current.textContent || "";
        }
        return "";
    };

    // Helper để lấy media items của platform hiện tại
    const getCurrentPlatformMediaItems = (): Array<{ type: "image" | "video"; url: string }> => {
        if (activeTab === "default") {
            return mediaItems;
        }
        const platformMedia = platformMediaItems[activeTab];
        // If the platform has its own media set (even empty), use it.
        // Otherwise, fall back to default media.
        if (platformMedia !== undefined) return platformMedia;
        return mediaItems;
    };

    // Helper để lấy media files của platform hiện tại
    const getCurrentPlatformMediaFiles = (): Map<number, File> => {
        if (activeTab === "default") {
            return mediaFiles;
        }
        const platformFiles = platformMediaFiles[activeTab];
        // If the platform has its own file map set (even empty), use it.
        // Otherwise, fall back to default files.
        if (platformFiles !== undefined) return platformFiles;
        return mediaFiles;
    };

    // Helper để cập nhật media của platform hiện tại
    const updateCurrentPlatformMedia = (
        items: Array<{ type: "image" | "video"; url: string }>,
        files: Map<number, File>,
        opts?: { syncDefaultIfInheriting?: boolean }
    ) => {
        const syncDefaultIfInheriting = opts?.syncDefaultIfInheriting ?? true;
        if (activeTab === "default") {
            // Nếu ở tab default, cập nhật cho tất cả các platform
            setMediaItems(items);
            setMediaFiles(files);
            // Đồng bộ với tất cả các platform đã chọn
            const platformsToSync = Array.from(selectedPlatformTabs);
            setPlatformMediaItems(prev => {
                const updated = { ...prev };
                platformsToSync.forEach(platform => {
                    updated[platform] = items;
                });
                return updated;
            });
            setPlatformMediaFiles(prev => {
                const updated = { ...prev };
                platformsToSync.forEach(platform => {
                    updated[platform] = files;
                });
                return updated;
            });
        } else {
            // Nếu ở tab cụ thể, ưu tiên cập nhật cho platform đó.
            // Nếu platform này đang dùng chung media mặc định (chưa có media riêng),
            // thì xem như user muốn xoá/sửa media "toàn bài" → đồng bộ lại default.
            const currentPlatformMedia = platformMediaItems[activeTab];
            const isUsingDefaultMedia =
                !currentPlatformMedia || currentPlatformMedia === mediaItems;

            if (isUsingDefaultMedia && syncDefaultIfInheriting) {
                setMediaItems(items);
                setMediaFiles(files);
            }

            setPlatformMediaItems(prev => ({
                ...prev,
                [activeTab]: items
            }));
            setPlatformMediaFiles(prev => ({
                ...prev,
                [activeTab]: files
            }));
        }
    };

    const handleAddImage = () => {
        setShowImageMenu(false);
        fileInputRef.current?.click();
    };

    const handleFileSelect = (files: FileList) => {
        // Wrapper để chuyển đổi từ FileList sang format của handleFileChange
        if (!files || files.length === 0) {
            return;
        }
        const event = {
            target: { files }
        } as React.ChangeEvent<HTMLInputElement>;
        handleFileChange(event);
    };

    const handleUrlAdd = (url: string) => {
        // Wrapper để chuyển đổi từ URL string sang format của handleAddImageFromUrl
        setUrlInput(url);
        // Trigger handleAddImageFromUrl logic
        handleAddImageFromUrlWithUrl(url);
    };

    const handleAddImageFromUrlWithUrl = (urlToAdd?: string) => {
        const urlValue = urlToAdd || urlInput.trim();
        if (!urlValue) {
            toast.error("Vui lòng nhập URL ảnh/video");
            return;
        }

        // Detect if it's video or image by URL extension or let user specify
        const isVideo = /\.(mp4|webm|ogg|mov|avi|wmv|flv|mkv)$/i.test(urlValue);
        const type = isVideo ? "video" : "image";

        // Lấy media hiện tại của platform
        const currentItems = getCurrentPlatformMediaItems();
        const currentFiles = getCurrentPlatformMediaFiles();

        let newItems: Array<{ type: "image" | "video"; url: string }>;
        let newFiles = new Map<number, File>(currentFiles);

        if (type === "video") {
            const hadMedia = currentItems.length > 0;
            // Khi thêm video, luôn chỉ giữ 1 video và bỏ toàn bộ media cũ
            newFiles = new Map<number, File>(); // Video từ URL nên không có File object
            newItems = [{ type: "video", url: urlValue }];
            if (hadMedia) {
                toast.info("Các nền tảng mạng xã hội không cho phép đăng bài có đồng thời ảnh và video. Hệ thống đã thay thế media cũ bằng video mới nhất.");
            }
        } else {
            // Ảnh từ URL: nếu đang có video thì xóa video, chỉ giữ ảnh
            const hasVideo = currentItems.some(item => item.type === "video");
            if (hasVideo) {
                newFiles = new Map<number, File>(); // Ảnh từ URL nên không có File object
                newItems = [{ type: "image", url: urlValue }];
                toast.info("Các nền tảng mạng xã hội không cho phép đăng bài có đồng thời ảnh và video. Hệ thống đã thay thế video bằng ảnh mới.");
            } else {
                // Nếu không có video, cho phép thêm nhiều ảnh
                newItems = [...currentItems, { type: "image", url: urlValue }];
            }
        }

        updateCurrentPlatformMedia(newItems, newFiles);
        toast.success(`Đã thêm ${type === "image" ? "ảnh" : "video"} từ URL`);
        if (!urlToAdd) {
            setUrlInput("");
            setShowUrlInput(false);
            setShowImageMenu(false);
        }
    };

    const handleAddImageFromUrl = () => {
        handleAddImageFromUrlWithUrl();
    };

    const handleShowUrlInput = () => {
        setShowImageMenu(false);
        setShowUrlInput(true);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        // Lấy media hiện tại của platform
        const currentItems = getCurrentPlatformMediaItems();
        const currentFiles = getCurrentPlatformMediaFiles();

        // Tách file thành images và videos
        const imageFiles: File[] = [];
        const videoFiles: File[] = [];
        const invalidFiles: File[] = [];

        Array.from(files).forEach((file) => {
            if (file.type.startsWith("image/")) {
                imageFiles.push(file);
            } else if (file.type.startsWith("video/")) {
                videoFiles.push(file);
            } else {
                invalidFiles.push(file);
            }
        });

        // Hiển thị lỗi cho các file không hợp lệ
        invalidFiles.forEach(file => {
            toast.error(`File không được hỗ trợ: ${file.name}`);
        });

        // Nếu có video, chỉ giữ video đầu tiên và bỏ tất cả media cũ
        if (videoFiles.length > 0) {
            const videoFile = videoFiles[0];
            const reader = new FileReader();
            reader.onload = (event) => {
                const url = event.target?.result as string;
                const hadMedia = currentItems.length > 0;

                const newFiles = new Map<number, File>();
                newFiles.set(0, videoFile);
                const newItems: Array<{ type: "image" | "video"; url: string }> = [{ type: "video", url }];

                if (hadMedia) {
                    toast.info("Các nền tảng mạng xã hội không cho phép đăng bài có đồng thời ảnh và video. Hệ thống đã thay thế media cũ bằng video mới nhất.");
                }

                updateCurrentPlatformMedia(newItems, newFiles);
                toast.success(`Đã thêm video: ${videoFile.name}`);
            };
            reader.onerror = () => {
                toast.error(`Lỗi khi đọc video: ${videoFile.name}`);
            };
            reader.readAsDataURL(videoFile);
            return;
        }

        // Nếu chỉ có ảnh, xử lý tất cả ảnh cùng lúc
        if (imageFiles.length > 0) {
            const hasVideo = currentItems.some(item => item.type === "video");

            if (hasVideo) {
                // Nếu đang có video, xóa tất cả media cũ và chỉ giữ ảnh đầu tiên
                const firstImage = imageFiles[0];
                const reader = new FileReader();
                reader.onload = (event) => {
                    const url = event.target?.result as string;
                    const newFiles = new Map<number, File>();
                    newFiles.set(0, firstImage);
                    const newItems: Array<{ type: "image" | "video"; url: string }> = [{ type: "image", url }];

                    updateCurrentPlatformMedia(newItems, newFiles);
                    toast.info("Các nền tảng mạng xã hội không cho phép đăng bài có đồng thời ảnh và video. Hệ thống đã thay thế video bằng ảnh mới.");
                    toast.success(`Đã thêm ảnh: ${firstImage.name}`);
                };
                reader.onerror = () => {
                    toast.error(`Lỗi khi đọc ảnh: ${firstImage.name}`);
                };
                reader.readAsDataURL(firstImage);
            } else {
                // Nếu không có video, xử lý tất cả ảnh cùng lúc
                const promises = imageFiles.map((file, index) => {
                    return new Promise<{ type: "image" | "video"; url: string; file: File; index: number }>((resolve, reject) => {
                        const reader = new FileReader();
                        reader.onload = (event) => {
                            const url = event.target?.result as string;
                            resolve({ type: "image", url, file, index });
                        };
                        reader.onerror = () => {
                            reject(new Error(`Lỗi khi đọc ảnh: ${file.name}`));
                        };
                        reader.readAsDataURL(file);
                    });
                });

                Promise.all(promises)
                    .then((results) => {
                        // Sắp xếp lại theo thứ tự ban đầu
                        results.sort((a, b) => a.index - b.index);

                        const newItems = [...currentItems];
                        const newFiles = new Map<number, File>(currentFiles);
                        const startIndex = currentItems.length;

                        results.forEach((result, i) => {
                            const actualIndex = startIndex + i;
                            newItems.push({ type: result.type, url: result.url });
                            newFiles.set(actualIndex, result.file);
                        });

                        updateCurrentPlatformMedia(newItems, newFiles);
                        toast.success(`Đã thêm ${imageFiles.length} ảnh`);
                    })
                    .catch((error) => {
                        toast.error(error.message || "Có lỗi xảy ra khi đọc file");
                    });
            }
        }

        // Reset input để có thể chọn lại file cùng tên
        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    };

    // Tạo bản media riêng cho Instagram (ảnh crop đúng tỉ lệ 4:5~1.91:1, video giữ nguyên) — thứ tự giữ như khi đăng
    useEffect(() => {
        let cancelled = false;
        const instagramFiles = platformMediaFiles["instagram"] || new Map();
        const instagramUrlItems = platformMediaItems["instagram"] || mediaItems;

        if (instagramFiles.size === 0) {
            setInstagramMediaItems([]);
            setInstagramMediaFiles(new Map());
            return;
        }

        const generateInstagramMedia = async () => {
            const newItems: Array<{ type: "image" | "video"; url: string } | undefined> = [];
            const newFiles = new Map<number, File>();
            const entries = Array.from(instagramFiles.entries());

            for (const [index, file] of entries) {
                if (file.type.startsWith("image/")) {
                    try {
                        const result = await cropImageForInstagram(file);
                        if (cancelled) return;
                        newItems[index] = { type: "image", url: result.url };
                        newFiles.set(
                            index,
                            new File(
                                [result.blob],
                                `instagram-${file.name}`,
                                { type: result.blob.type || file.type }
                            )
                        );
                    } catch (error) {
                        console.error("Lỗi khi crop ảnh cho Instagram:", error);
                    }
                } else {
                    // Video: giữ nguyên URL từ platform media để preview trùng với thứ tự khi đăng
                    const urlItem = instagramUrlItems[index];
                    if (urlItem?.url) {
                        newItems[index] = { type: "video", url: urlItem.url };
                    }
                }
            }

            if (!cancelled) {
                const compactItems = newItems.filter(
                    (item): item is { type: "image" | "video"; url: string } => !!item && !!item.url
                );
                setInstagramMediaItems(compactItems);
                setInstagramMediaFiles(newFiles);
            }
        };

        void generateInstagramMedia();

        return () => {
            cancelled = true;
        };
    }, [platformMediaFiles, platformMediaItems, mediaItems]);

    // Khi chỉ có URL (không có File) — ví dụ load từ CSDL — gọi backend xử lý ảnh Instagram trước để preview giống lúc publish
    useEffect(() => {
        if (activeTab !== "instagram") return;

        // Nếu đã có file Instagram VÀ số lượng bằng với list hiện tại + không có URL thô thì để effect phía trên lo.
        const currentItems = platformMediaItems["instagram"] || mediaItems || [];
        const instagramFiles = platformMediaFiles["instagram"] || new Map();

        // Kiểm tra xem có ảnh url CSDL nào lọt vào chưa tải thành File không
        const hasUnprocessedDbImage = currentItems.some((item, index) => {
            return item && item.type === "image" && /^https?:\/\//i.test(item.url) && !instagramFiles.has(index);
        });

        // Nếu mọi thứ đều đã có File, bỏ qua luôn.
        if (instagramFiles.size > 0 && !hasUnprocessedDbImage && instagramFiles.size === currentItems.filter(i => i?.type === "image").length) {
            return;
        }

        let cancelled = false;

        const downloadImageAsFile = async () => {
            const items = platformMediaItems["instagram"] || mediaItems;
            if (!items || items.length === 0) {
                setInstagramMediaItems([]);
                return;
            }

            const newFiles = new Map<number, File>();
            const newItems: Array<{ type: "image" | "video"; url: string }> = [];

            const promises = items.map(async (item, index) => {
                if (!item || !item.url) return;

                if (item.type === "video") {
                    newItems[index] = { type: "video" as const, url: item.url };
                    return;
                }

                // Nếu ảnh này đã được proxy tải thành công từ trước (khi ta load file DB lần đầu), thì dùng luôn đồ có sẵn!
                if (instagramFiles.has(index) && /^https?:\/\//i.test(item.url)) {
                    newFiles.set(index, instagramFiles.get(index)!);
                    newItems[index] = { type: "image", url: URL.createObjectURL(instagramFiles.get(index)!) };
                    return;
                }

                // Nếu không phải đường link http, không cần lấy qua proxy
                // ĐÂY CHÍNH LÀ ẢNH BẠN VỪA THÊM VÀO → Tái sử dụng File gốc nếu có ở MediaFiles
                if (!/^https?:\/\//i.test(item.url)) {
                    // Cố gắng tìm file gốc từ nền tảng hiện tại (nếu có) hoặc mặc định
                    let localFile = (platformMediaFiles["instagram"] || new Map()).get(index)
                        || mediaFiles.get(index);

                    if (localFile) {
                        newFiles.set(index, localFile);
                    }
                    newItems[index] = { type: "image" as const, url: item.url };
                    return;
                }

                try {
                    // Dùng proxy để tải ảnh thô, tránh lỗi CORS từ phía trình duyệt
                    const proxyUrl = `/api/media/proxy?url=${encodeURIComponent(item.url)}`;
                    const res = await fetch(proxyUrl);
                    if (!res.ok) throw new Error("Proxy failed");

                    const blob = await res.blob();
                    const fileName = `downloaded-ig-media-${index}.jpg`;
                    const file = new File([blob], fileName, { type: blob.type || "image/jpeg" });

                    newFiles.set(index, file);
                    // Dùng object URL cho nhánh "dùng file thật"
                    newItems[index] = { type: "image" as const, url: URL.createObjectURL(blob) };
                } catch (err) {
                    console.error("Lỗi khi tải ảnh qua proxy Instagram:", err);
                    // Nếu lỗi, fallback về lại url cũ
                    newItems[index] = { type: "image" as const, url: item.url };
                }
            });

            await Promise.all(promises);
            if (cancelled) return;

            const compactItems = newItems.filter(Boolean);

            if (newFiles.size > 0) {
                // Đẩy vào state quản lý File trên page, điều này sẽ KÍCH HOẠT HIỆU ỨNG PHÍA TRÊN
                // (cái chạy cropImageForInstagram local bằng Canvas) và sửa luôn lỗi thiếu File khi Publish!
                setPlatformMediaItems((prev) => ({
                    ...prev,
                    instagram: compactItems,
                }));
                setPlatformMediaFiles((prev) => ({
                    ...prev,
                    instagram: newFiles,
                }));
            } else {
                // Nếu tất cả là video hoặc lỗi không proxy được ảnh nào
                setInstagramMediaItems(compactItems);
            }
        };

        void downloadImageAsFile();

        return () => {
            cancelled = true;
        };
    }, [activeTab, platformMediaFiles, platformMediaItems, mediaItems]);

    const handleRemoveMedia = (index: number) => {
        // Lấy media hiện tại của platform
        const currentItems = getCurrentPlatformMediaItems();
        const isLastMedia = currentItems.length === 1;

        // Kiểm tra nếu đây là media cuối cùng và có Instagram/TikTok/YouTube được chọn
        if (isLastMedia) {
            const platformsToRemove: string[] = [];
            // Chỉ kiểm tra nếu đang ở tab default hoặc tab của platform đó
            if (activeTab === "default" || activeTab === "instagram") {
                const hasInstagram = selectedAccounts.some(
                    (acc) => acc.platform?.toLowerCase() === "instagram"
                );
                if (hasInstagram) platformsToRemove.push("instagram");
            }
            if (activeTab === "default" || activeTab === "tiktok") {
                const hasTikTok = selectedAccounts.some(
                    (acc) => acc.platform?.toLowerCase() === "tiktok"
                );
                if (hasTikTok) platformsToRemove.push("tiktok");
            }
            if (activeTab === "default" || activeTab === "youtube") {
                const hasYouTube = selectedAccounts.some(
                    (acc) => acc.platform?.toLowerCase() === "youtube"
                );
                if (hasYouTube) platformsToRemove.push("youtube");
            }

            if (platformsToRemove.length > 0) {
                // Hiển thị modal cảnh báo
                setPlatformsToUncheckOnDelete(platformsToRemove);
                setMediaToDeleteIndex(index);
                setShowDeleteMediaWarning(true);
                return;
            }
        }

        // Xóa media ngay lập tức nếu không có vấn đề
        performMediaDeletion(index);
    };

    const performMediaDeletion = (index: number, platformsToRemoveOverride?: string[]) => {
        // Lấy media hiện tại của platform
        const currentItems = getCurrentPlatformMediaItems();
        const currentFiles = getCurrentPlatformMediaFiles();
        const isLastMedia = currentItems.length === 1;

        // Xóa media từ platform hiện tại
        const newItems = currentItems.filter((_, i) => i !== index);
        const newFiles = new Map<number, File>();
        currentFiles.forEach((file, idx) => {
            if (idx < index) {
                newFiles.set(idx, file);
            } else if (idx > index) {
                newFiles.set(idx - 1, file);
            }
        });

        // On platform preview tabs, deleting media should NOT mutate default media.
        updateCurrentPlatformMedia(newItems, newFiles, { syncDefaultIfInheriting: false });

        // Kiểm tra lại các nền tảng cần media TRƯỚC KHI xóa
        const hasInstagram = selectedAccounts.some(
            (acc) => acc.platform?.toLowerCase() === "instagram"
        );
        const hasTikTok = selectedAccounts.some(
            (acc) => acc.platform?.toLowerCase() === "tiktok"
        );
        const hasYouTube = selectedAccounts.some(
            (acc) => acc.platform?.toLowerCase() === "youtube"
        );

        // Nếu có Instagram/TikTok/YouTube được chọn và đây là media cuối cùng
        if (isLastMedia && (hasInstagram || hasTikTok || hasYouTube)) {
            // Bỏ chọn các nền tảng yêu cầu media/video
            const platformsToRemove: string[] = platformsToRemoveOverride?.length
                ? platformsToRemoveOverride
                : (() => {
                    const platforms: string[] = [];
                    if (hasInstagram && (activeTab === "default" || activeTab === "instagram")) platforms.push("instagram");
                    if (hasTikTok && (activeTab === "default" || activeTab === "tiktok")) platforms.push("tiktok");
                    if (hasYouTube && (activeTab === "default" || activeTab === "youtube")) platforms.push("youtube");
                    return platforms;
                })();

            if (platformsToRemove.length > 0) {
                setSelectedAccounts((prev) =>
                    prev.filter(
                        (acc) => {
                            const platform = acc.platform?.toLowerCase() || "";
                            return !platformsToRemove.includes(platform);
                        }
                    )
                );

                // Chuyển về tab default nếu đang ở tab bị bỏ chọn
                if (platformsToRemove.includes(activeTab)) {
                    setActiveTab("default");
                }

                // Hiển thị hint message
                const needsMediaPlatforms = platformsToRemove.filter((p) => p !== "youtube");
                const needsVideoPlatforms = platformsToRemove.filter((p) => p === "youtube");

                const mediaNames = needsMediaPlatforms
                    .map((p) => (p === "instagram" ? "Instagram" : "TikTok"))
                    .join(", ");

                const parts: string[] = [];
                if (mediaNames) parts.push(`${mediaNames} cần media để đăng`);
                if (needsVideoPlatforms.length > 0) parts.push("YouTube cần video để đăng");

                setHintMessage(parts.join(". "));

                // Ẩn hint sau 2 giây
                setTimeout(() => {
                    setHintMessage(null);
                }, 2000);
            }
        }

        toast.success("Đã xóa media");
    };

    const handleConfirmDeleteMedia = () => {
        if (isDeleteAll) {
            performRemoveAllMedia(platformsToUncheckOnDelete);
        } else if (mediaToDeleteIndex !== null) {
            performMediaDeletion(mediaToDeleteIndex, platformsToUncheckOnDelete);
        }
        setShowDeleteMediaWarning(false);
        setMediaToDeleteIndex(null);
        setPlatformsToUncheckOnDelete([]);
        setIsDeleteAll(false);
    };

    const handleCancelDeleteMedia = () => {
        setShowDeleteMediaWarning(false);
        setMediaToDeleteIndex(null);
        setPlatformsToUncheckOnDelete([]);
        setIsDeleteAll(false);
    };

    const handleRemoveAllMedia = () => {
        // Lấy media hiện tại của platform
        const currentItems = getCurrentPlatformMediaItems();

        // Kiểm tra nếu có Instagram/TikTok/YouTube được chọn
        const platformsToRemove: string[] = [];
        if (activeTab === "default" || activeTab === "instagram") {
            const hasInstagram = selectedAccounts.some(
                (acc) => acc.platform?.toLowerCase() === "instagram"
            );
            if (hasInstagram) platformsToRemove.push("instagram");
        }
        if (activeTab === "default" || activeTab === "tiktok") {
            const hasTikTok = selectedAccounts.some(
                (acc) => acc.platform?.toLowerCase() === "tiktok"
            );
            if (hasTikTok) platformsToRemove.push("tiktok");
        }
        if (activeTab === "default" || activeTab === "youtube") {
            const hasYouTube = selectedAccounts.some(
                (acc) => acc.platform?.toLowerCase() === "youtube"
            );
            if (hasYouTube) platformsToRemove.push("youtube");
        }

        if (platformsToRemove.length > 0 && currentItems.length > 0) {
            // Hiển thị modal cảnh báo
            setPlatformsToUncheckOnDelete(platformsToRemove);
            setIsDeleteAll(true);
            setShowDeleteMediaWarning(true);
            return;
        }

        // Xóa tất cả media ngay lập tức nếu không có vấn đề
        performRemoveAllMedia();
    };

    const performRemoveAllMedia = (platformsToRemoveOverride?: string[]) => {
        // Xóa tất cả media của platform hiện tại
        // On platform preview tabs, deleting media should NOT mutate default media.
        updateCurrentPlatformMedia([], new Map(), { syncDefaultIfInheriting: false });

        // Kiểm tra lại các nền tảng cần media TRƯỚC KHI xóa
        const hasInstagram = selectedAccounts.some(
            (acc) => acc.platform?.toLowerCase() === "instagram"
        );
        const hasTikTok = selectedAccounts.some(
            (acc) => acc.platform?.toLowerCase() === "tiktok"
        );
        const hasYouTube = selectedAccounts.some(
            (acc) => acc.platform?.toLowerCase() === "youtube"
        );

        // Nếu có Instagram/TikTok/YouTube được chọn
        if (hasInstagram || hasTikTok || hasYouTube) {
            // Bỏ chọn các nền tảng yêu cầu media/video
            const platformsToRemove: string[] = platformsToRemoveOverride?.length
                ? platformsToRemoveOverride
                : (() => {
                    const platforms: string[] = [];
                    if (hasInstagram && (activeTab === "default" || activeTab === "instagram")) platforms.push("instagram");
                    if (hasTikTok && (activeTab === "default" || activeTab === "tiktok")) platforms.push("tiktok");
                    if (hasYouTube && (activeTab === "default" || activeTab === "youtube")) platforms.push("youtube");
                    return platforms;
                })();

            if (platformsToRemove.length > 0) {
                setSelectedAccounts((prev) =>
                    prev.filter(
                        (acc) => {
                            const platform = acc.platform?.toLowerCase() || "";
                            return !platformsToRemove.includes(platform);
                        }
                    )
                );

                // Chuyển về tab default nếu đang ở tab bị bỏ chọn
                if (platformsToRemove.includes(activeTab)) {
                    setActiveTab("default");
                }

                // Hiển thị hint message
                const needsMediaPlatforms = platformsToRemove.filter((p) => p !== "youtube");
                const needsVideoPlatforms = platformsToRemove.filter((p) => p === "youtube");

                const mediaNames = needsMediaPlatforms
                    .map((p) => (p === "instagram" ? "Instagram" : "TikTok"))
                    .join(", ");

                const parts: string[] = [];
                if (mediaNames) parts.push(`${mediaNames} cần media để đăng`);
                if (needsVideoPlatforms.length > 0) parts.push("YouTube cần video để đăng");

                setHintMessage(parts.join(". "));

                // Ẩn hint sau 2 giây
                setTimeout(() => {
                    setHintMessage(null);
                }, 2000);
            }
        }

        toast.success("Đã xóa tất cả media");
    };

    const handleAccountsSelected = (accounts: LateAccount[]) => {
        if (!accounts || accounts.length === 0) {
            toast.error("Vui lòng chọn ít nhất một nền tảng");
            return;
        }

        setSelectedAccounts(accounts);
        setIsModalOpen(false);

        // Sync default content and media to all newly selected platforms
        const defaultContent = getEditorContent().trim();
        const defaultMedia = mediaItems;
        const defaultMediaFiles = mediaFiles;

        const platformsToSync = new Set<string>();
        accounts.forEach((acc) => {
            const platform = acc.platform?.toLowerCase();
            if (!platform) return;
            if (platform === "twitter" || platform === "x") {
                platformsToSync.add("twitter");
            } else {
                platformsToSync.add(platform);
            }
        });

        if (defaultContent) {
            setPlatformContents(prev => {
                const updated = { ...prev };
                platformsToSync.forEach(platform => {
                    updated[platform] = defaultContent;
                });
                return updated;
            });
        }

        // Sync media to all newly selected platforms
        if (defaultMedia.length > 0) {
            setPlatformMediaItems(prev => {
                const updated = { ...prev };
                platformsToSync.forEach(platform => {
                    updated[platform] = defaultMedia;
                });
                return updated;
            });

            setPlatformMediaFiles(prev => {
                const updated = { ...prev };
                platformsToSync.forEach(platform => {
                    updated[platform] = defaultMediaFiles;
                });
                return updated;
            });
        }

        const firstAccount = accounts[0];
        const platform = firstAccount.platform?.toLowerCase();

        if (platform === "facebook") {
            setActiveTab("facebook");
        } else if (platform === "instagram") {
            setActiveTab("instagram");
        } else if (platform === "threads") {
            setActiveTab("threads");
        } else if (platform === "twitter" || platform === "x") {
            setActiveTab("twitter");
        } else if (platform === "youtube") {
            setActiveTab("youtube");
        } else if (platform === "linkedin") {
            setActiveTab("linkedin");
        } else if (platform === "tiktok") {
            setActiveTab("tiktok");
        } else {
            setActiveTab("default");
        }

        // Update draft immediately when platforms are chosen
        void syncDraftNow({
            originalContent: defaultContent || content,
            mediaItems: defaultMedia,
            platforms: Array.from(platformsToSync).map((platformKey) => ({
                platform: platformKey,
                platformContent: defaultContent || content,
            })),
        });
    };


    // Các tab nền tảng được hiển thị dựa trên nền tảng đã chọn trong modal
    const selectedPlatformTabs = useMemo(() => {
        const tabs = new Set<string>();

        if (selectedAccounts.length > 0) {
            // Khi user đã chọn nền tảng trong modal, chỉ dựa trên selection hiện tại
            selectedAccounts.forEach((acc) => {
                const platform = acc.platform?.toLowerCase();
                if (!platform) return;
                if (platform === "twitter" || platform === "x") {
                    tabs.add("twitter");
                } else {
                    tabs.add(platform);
                }
            });
        } else {
            // Khi chưa chọn account (mới load draft): hiển thị theo dữ liệu draft từ DB
            draftPlatforms.forEach((p) => {
                const platform = (p || "").toLowerCase();
                if (!platform) return;
                if (platform === "x" || platform === "twitter") tabs.add("twitter");
                else tabs.add(platform);
            });
        }

        return tabs;
    }, [draftPlatforms, selectedAccounts]);

    const normalizeDbPlatformKey = (platform: string) => {
        const raw = (platform || "").trim().toLowerCase();
        if (!raw) return "";
        if (raw === "x" || raw === "twitter") return "twitter";
        if (raw === "facebook") return "facebook";
        if (raw === "instagram") return "instagram";
        if (raw === "threads") return "threads";
        if (raw === "tiktok") return "tiktok";
        if (raw === "youtube") return "youtube";
        if (raw === "linkedin") return "linkedin";
        return raw;
    };

    const loadDraftFromDb = useCallback(async (postId: string) => {
        try {
            isLoadingDraftRef.current = true;

            // Clear previous platform-specific state immediately to avoid showing stale previews.
            setDraftPostId(null);
            setDraftPlatforms([]);
            setPlatformContents({});
            setPlatformMediaItems({});
            setPlatformMediaFiles({});
            setSelectedAccounts([]);
            setActiveTab("default");

            const { post } = await fetchDraftPostDetail(postId);

            const nextDefaultMedia = (post.mediaItems || [])
                .slice()
                .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                .map((m) => ({
                    type: m.type as "image" | "video",
                    url: m.url,
                }));

            const nextPlatformContents: Record<string, string> = {};
            const nextPlatformMediaItems: Record<string, Array<{ type: "image" | "video"; url: string }>> = {};
            const nextPlatforms: string[] = [];

            (post.platforms || []).forEach((p) => {
                const key = normalizeDbPlatformKey(p.platform);
                if (!key) return;
                nextPlatforms.push(key);
                nextPlatformContents[key] = typeof p.platformContent === "string" ? p.platformContent : "";

                const media = (p.mediaItems || [])
                    .slice()
                    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
                    .map((m) => ({
                        type: m.type as "image" | "video",
                        url: m.url,
                    }));
                if (media.length) nextPlatformMediaItems[key] = media;
            });

            // Nền tảng bắt buộc có ảnh/video: nếu không có media thì đánh dấu REMOVED (loại khỏi tab preview).
            const keptPlatforms = nextPlatforms.filter((key) => {
                const effectiveMedia = nextPlatformMediaItems[key] ?? nextDefaultMedia;
                if (!PLATFORMS_REQUIRING_MEDIA.includes(key)) return true;
                return effectiveMedia.length > 0;
            });
            const toRemove = nextPlatforms.filter((key) => !keptPlatforms.includes(key));
            if (toRemove.length > 0) {
                try {
                    await updateDraftPost({
                        postId: post.id,
                        platforms: keptPlatforms.map((key) => ({
                            platform: key,
                            platformContent: nextPlatformContents[key] ?? "",
                        })),
                    });
                } catch (e) {
                    console.warn("Could not set REMOVED for platforms without media:", e);
                }
            }

            const finalPlatforms = keptPlatforms;
            const finalPlatformContents: Record<string, string> = {};
            const finalPlatformMediaItems: Record<string, Array<{ type: "image" | "video"; url: string }>> = {};
            finalPlatforms.forEach((key) => {
                finalPlatformContents[key] = nextPlatformContents[key] ?? "";
                const media = nextPlatformMediaItems[key] ?? nextDefaultMedia;
                if (media.length) finalPlatformMediaItems[key] = media;
            });

            if (editorRef.current) {
                editorRef.current.innerText = post.originalContent || "";
            }
            setContent(post.originalContent || "");
            updateCharCount();

            setDraftPostId(post.id);
            setDraftPlatforms(finalPlatforms);

            setMediaItems(nextDefaultMedia);
            setMediaFiles(new Map());

            setPlatformContents(finalPlatformContents);
            setPlatformMediaItems(finalPlatformMediaItems);
            setPlatformMediaFiles({});

            setInstagramMediaItems([]);
            setInstagramMediaFiles(new Map());

            // Pre-select LateAccount cho các nền tảng có status ACTIVE (giống khi user bấm chọn nền tảng)
            if (finalPlatforms.length > 0) {
                try {
                    const { accounts } = await fetchAccounts();
                    const platformKeyMatches = (acc: LateAccount, key: string) => {
                        const p = (acc.platform || "").toLowerCase();
                        if (!p) return false;
                        const normalized = p === "x" ? "twitter" : p;
                        return normalized === key;
                    };
                    const matched: LateAccount[] = [];
                    finalPlatforms.forEach((key) => {
                        (accounts || []).forEach((acc: LateAccount) => {
                            if (platformKeyMatches(acc, key)) matched.push(acc);
                        });
                    });
                    setSelectedAccounts(matched);
                } catch (e) {
                    console.warn("Could not pre-select accounts for saved platforms:", e);
                    setSelectedAccounts([]);
                }
            } else {
                setSelectedAccounts([]);
            }

            const firstPlatform = finalPlatforms[0];
            setActiveTab(firstPlatform ? (firstPlatform as any) : "default");
        } catch (err) {
            console.error("Failed to load draft post:", err);
            toast.error(err instanceof Error ? err.message : "Không thể tải bài viết đã lưu");
        } finally {
            isLoadingDraftRef.current = false;
        }
    }, []);

    // Mở bài viết từ URL khi điều hướng từ post-manager (ví dụ ?postId=xxx)
    useEffect(() => {
        const postId = searchParams.get("postId");
        if (postId && mounted) {
            setTimeout(() => {
                void loadDraftFromDb(postId);
            }, 200);
        }
    }, [searchParams, mounted, loadDraftFromDb]);

    const buildDraftPlatforms = useCallback(
        (accounts: LateAccount[]) => {
            const unique = new Set<string>();
            accounts.forEach((acc) => {
                const p = (acc.platform || "").toLowerCase();
                if (!p) return;
                unique.add(p === "x" ? "twitter" : p);
            });

            return Array.from(unique).map((platformKey) => {
                const platformContent = (platformContents[platformKey] ?? content ?? "").toString();
                // Với auto-save draft: gửi platformMedia nếu có, fallback về mediaItems mặc định.
                // normalizeUrl backend sẽ loại bỏ blob/data: URL tự động.
                // Phân biệt "custom vs default" khi lưu draft cuối (trước publish)
                // được xử lý riêng bằng flag _isCustomMedia trong handleSubmitPost/handleSubmitScheduledPost.
                const platformMedia = platformMediaItems[platformKey];
                const shouldSendPlatformMedia =
                    platformMedia !== undefined && platformMedia !== mediaItems;

                return {
                    platform: platformKey,
                    platformContent,
                    ...(shouldSendPlatformMedia ? { mediaItems: platformMedia } : {}),
                };
            });
        },
        [content, mediaItems, platformContents, platformMediaItems],
    );

    const buildDraftPlatformsFromKeys = useCallback(
        (platformKeys: string[]) => {
            const unique = Array.from(new Set(platformKeys.filter(Boolean)));
            return unique.map((platformKey) => {
                const platformContent = (platformContents[platformKey] ?? content ?? "").toString();
                const platformMedia = platformMediaItems[platformKey];
                const shouldSendPlatformMedia =
                    platformMedia !== undefined && platformMedia !== mediaItems;

                return {
                    platform: platformKey,
                    platformContent,
                    ...(shouldSendPlatformMedia ? { mediaItems: platformMedia } : {}),
                };
            });
        },
        [content, mediaItems, platformContents, platformMediaItems],
    );

    const syncDraftNow = useCallback(
        async (input?: {
            originalContent?: string;
            mediaItems?: Array<{ type: "image" | "video"; url: string }>;
            platforms?: Array<{
                platform: string;
                platformContent?: string;
                mediaItems?: Array<{ type: "image" | "video"; url: string }>;
            }>;
            skipCreateIfMissing?: boolean;
        }) => {
            if (isLoadingDraftRef.current) {
                return;
            }
            const originalContentToSave = input?.originalContent ?? content ?? "";
            const mediaItemsToSave = input?.mediaItems ?? mediaItems ?? [];
            const platformKeysToSave = Array.from(selectedPlatformTabs);
            const platformsPayload =
                input?.platforms ??
                (platformKeysToSave.length > 0 ? buildDraftPlatformsFromKeys(platformKeysToSave) : undefined);

            const hasSomethingToCreate =
                originalContentToSave.trim().length > 0 || (mediaItemsToSave?.length ?? 0) > 0;

            if (!draftPostId) {
                if (!hasSomethingToCreate || input?.skipCreateIfMissing) return;
                if (draftSaveInFlightRef.current) return;
                draftSaveInFlightRef.current = true;
                try {
                    const created = await createDraftPost({
                        originalContent: originalContentToSave,
                        mediaItems: mediaItemsToSave,
                        platforms: platformsPayload,
                    });
                    setDraftPostId(created.postId);
                    // Refresh sidebar list after creating a new draft
                    void fetchSavedPosts();
                } finally {
                    draftSaveInFlightRef.current = false;
                }
                return;
            }

            if (draftSaveInFlightRef.current) return;
            draftSaveInFlightRef.current = true;
            try {
                await updateDraftPost({
                    postId: draftPostId,
                    originalContent: originalContentToSave,
                    mediaItems: mediaItemsToSave,
                    platforms: platformsPayload,
                });
            } finally {
                draftSaveInFlightRef.current = false;
            }
        },
        [buildDraftPlatformsFromKeys, content, draftPostId, fetchSavedPosts, mediaItems, selectedPlatformTabs],
    );

    // Auto-create/update draft when user types or adds media (debounced)
    useEffect(() => {
        const hasAnyDraftData = content.trim().length > 0 || mediaItems.length > 0;
        if (!hasAnyDraftData && !draftPostId) return;

        if (draftSaveTimerRef.current) clearTimeout(draftSaveTimerRef.current);
        draftSaveTimerRef.current = setTimeout(() => {
            void syncDraftNow();
        }, 800);

        return () => {
            if (draftSaveTimerRef.current) clearTimeout(draftSaveTimerRef.current);
        };
    }, [content, mediaItems, selectedAccounts, platformContents, platformMediaItems, draftPostId, syncDraftNow]);

    const syncDefaultContentToAllPlatforms = () => {
        const defaultContent = getEditorContent().trim();
        if (!defaultContent) return;

        // Sync default content to all selected platform tabs
        const platformsToSync = Array.from(selectedPlatformTabs);
        setPlatformContents(prev => {
            const updated = { ...prev };
            platformsToSync.forEach(platform => {
                // Always sync default content to platform tabs
                updated[platform] = defaultContent;
            });
            return updated;
        });
    };

    const handleOpenPreview = () => {
        // Get content based on current tab
        let currentContent = "";
        const currentMedia = getCurrentPlatformMediaItems();

        if (activeTab === "default") {
            currentContent = getEditorContent().trim();
        } else {
            // Get content from current platform tab
            currentContent = (platformContents[activeTab] || "").trim();
        }

        // Check if there's content or media
        if (!currentContent && currentMedia.length === 0) {
            toast.error("Vui lòng nhập nội dung bài viết hoặc thêm ảnh/video");
            return;
        }

        // If on default tab, sync default content and media to all platform tabs when opening preview
        if (activeTab === "default") {
            const defaultContent = getEditorContent().trim();
            const defaultMedia = mediaItems;
            const defaultMediaFiles = mediaFiles;

            if (defaultContent || defaultMedia.length > 0) {
                const platformsToSync = Array.from(selectedPlatformTabs);
                setPlatformContents(prev => {
                    const updated = { ...prev };
                    platformsToSync.forEach(platform => {
                        updated[platform] = defaultContent;
                    });
                    return updated;
                });

                // Sync media to all platforms
                setPlatformMediaItems(prev => {
                    const updated = { ...prev };
                    platformsToSync.forEach(platform => {
                        updated[platform] = defaultMedia;
                    });
                    return updated;
                });

                setPlatformMediaFiles(prev => {
                    const updated = { ...prev };
                    platformsToSync.forEach(platform => {
                        updated[platform] = defaultMediaFiles;
                    });
                    return updated;
                });
            }
        }

        setIsModalOpen(true);
    };

    const handleApplyToAll = () => {
        // Always get content from default editor (editorRef.current)
        const defaultContent = getEditorContent().trim();
        const defaultMedia = mediaItems;
        const defaultMediaFiles = mediaFiles;

        if (!defaultContent && defaultMedia.length === 0) {
            toast.error("Vui lòng nhập nội dung bài viết hoặc thêm ảnh/video");
            return;
        }

        const platformsToSync = Array.from(selectedPlatformTabs);

        if (platformsToSync.length === 0) {
            toast.info("Chưa có nền tảng nào được chọn. Vui lòng chọn nền tảng trước.");
            return;
        }

        // Sync default content to all platform tabs
        setPlatformContents(prev => {
            const updated = { ...prev };
            platformsToSync.forEach(platform => {
                updated[platform] = defaultContent;
            });
            return updated;
        });

        // Sync default media to all platform tabs
        setPlatformMediaItems(prev => {
            const updated = { ...prev };
            platformsToSync.forEach(platform => {
                updated[platform] = defaultMedia;
            });
            return updated;
        });

        setPlatformMediaFiles(prev => {
            const updated = { ...prev };
            platformsToSync.forEach(platform => {
                updated[platform] = defaultMediaFiles;
            });
            return updated;
        });

        toast.success(`Đã áp dụng nội dung và media mặc định cho ${platformsToSync.length} nền tảng`);
    };

    // Helper to check if there's content for the current tab (reactive)
    const hasContentForCurrentTab = useMemo(() => {
        const currentMedia = getCurrentPlatformMediaItems();
        if (activeTab === "default") {
            // Use content state which is updated in real-time
            return !!content.trim() || currentMedia.length > 0;
        } else {
            // Check content for the current platform tab
            const platformContent = (platformContents[activeTab] || "").trim();
            return !!platformContent || currentMedia.length > 0;
        }
    }, [activeTab, content, platformContents, platformMediaItems]);

    // Helper function to check validation errors (similar to PlatformStatus logic)
    const checkValidationErrors = (): boolean => {
        if (selectedAccounts.length === 0) {
            return false; // No accounts selected, no validation needed
        }

        // Platform limits configuration (same as in PlatformStatus)
        const PLATFORM_LIMITS: Record<string, { maxChars: number; maxImages: number }> = {
            facebook: { maxChars: 63206, maxImages: 80 },
            instagram: { maxChars: 2150, maxImages: 10 },
            threads: { maxChars: 485, maxImages: 20 },
            twitter: { maxChars: 265, maxImages: 4 },
            youtube: { maxChars: 100, maxImages: 1 },
            linkedin: { maxChars: 2950, maxImages: 20 },
            tiktok: { maxChars: 3900, maxImages: 35 },
        };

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

        // Check each platform for validation errors
        for (const [platformKey, accounts] of platformGroups.entries()) {
            const platformContent = (platformContents[platformKey] || content).trim();
            const platformMedia = platformMediaItems[platformKey] || mediaItems;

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

            // Check for errors or warnings
            if (!hasContent) {
                // Warning: no content
                continue;
            } else if (!isCharLimitOk) {
                // Error: exceeds character limit
                return true;
            } else if (!isImageLimitOk) {
                // Warning: exceeds image limit
                return true;
            } else if (limits.maxImages === 1 && totalMediaCount > 1) {
                // Warning: only 1 media allowed
                return true;
            }
        }

        return false; // No validation errors
    };

    const handlePublish = () => {
        // Check if at least one platform has content
        let hasContent = false;
        if (activeTab === "default") {
            const editorContent = getEditorContent().trim();
            const currentMedia = getCurrentPlatformMediaItems();
            hasContent = !!editorContent || currentMedia.length > 0;
        } else {
            // Check if any selected platform has content
            selectedAccounts.forEach(acc => {
                const platform = acc.platform?.toLowerCase();
                const platformKey = platform === "twitter" || platform === "x" ? "twitter" : platform || "";
                const platformContent = platformContents[platformKey] || content;
                const platformMedia = platformMediaItems[platformKey] || [];
                if (platformContent.trim() || platformMedia.length > 0) {
                    hasContent = true;
                }
            });
        }

        if (!hasContent) {
            toast.error("Vui lòng nhập nội dung bài viết hoặc thêm ảnh/video cho ít nhất một nền tảng");
            return;
        }
        if (!selectedAccounts.length) {
            toast.error("Vui lòng bấm 'Xem trước' và chọn nền tảng trước khi đăng");
            return;
        }

        // Check for validation errors
        const hasValidationErrors = checkValidationErrors();
        if (hasValidationErrors) {
            // Show validation panel and display error message
            setShowValidationPanel(true);
            toast.error("Một số giới hạn của nền tảng chưa được đáp ứng. Vui lòng kiểm tra panel bên phải.");
            return;
        }

        // No validation errors, proceed with confirmation
        setShowValidationPanel(false);
        setIsConfirmOpen(true);
    };

    const handleSchedule = () => {
        // Check if at least one platform has content
        let hasContent = false;
        if (activeTab === "default") {
            const editorContent = getEditorContent().trim();
            const currentMedia = getCurrentPlatformMediaItems();
            hasContent = !!editorContent || currentMedia.length > 0;
        } else {
            // Check if any selected platform has content
            selectedAccounts.forEach(acc => {
                const platform = acc.platform?.toLowerCase();
                const platformKey = platform === "twitter" || platform === "x" ? "twitter" : platform || "";
                const platformContent = platformContents[platformKey] || content;
                const platformMedia = platformMediaItems[platformKey] || [];
                if (platformContent.trim() || platformMedia.length > 0) {
                    hasContent = true;
                }
            });
        }

        if (!hasContent) {
            toast.error("Vui lòng nhập nội dung bài viết hoặc thêm ảnh/video cho ít nhất một nền tảng");
            return;
        }
        if (!selectedAccounts.length) {
            toast.error("Vui lòng bấm 'Xem trước' và chọn nền tảng trước khi đăng");
            return;
        }

        // Check for validation errors
        const hasValidationErrors = checkValidationErrors();
        if (hasValidationErrors) {
            // Show validation panel and display error message
            setShowValidationPanel(true);
            toast.error("Một số giới hạn của nền tảng chưa được đáp ứng. Vui lòng kiểm tra panel bên phải.");
            return;
        }

        // Open schedule modal
        setIsScheduleOpen(true);
    };

    const handleSubmitPost = async () => {
        if (selectedAccounts.length === 0) {
            toast.error("Vui lòng chọn ít nhất một nền tảng");
            return;
        }

        setIsSubmitting(true);

        try {
            // Group accounts by platform and create posts with platform-specific content
            const platformGroups = new Map<string, typeof selectedAccounts>();
            selectedAccounts.forEach(acc => {
                const platform = acc.platform?.toLowerCase() || "";
                const platformKey = platform === "twitter" || platform === "x" ? "twitter" : platform;
                if (!platformGroups.has(platformKey)) {
                    platformGroups.set(platformKey, []);
                }
                platformGroups.get(platformKey)!.push(acc);
            });

            // Upload default media items first to ensure they have http URLs
            let uploadedDefaultMediaItems = mediaItems;
            if (mediaItems.length > 0 && mediaFiles.size > 0) {
                toast.loading(`Đang tải lên media mặc định...`, { id: `uploading-default-media` });
                const defUploadPromises = mediaItems.map(async (item, index) => {
                    const file = mediaFiles.get(index);
                    if (item.url.startsWith("http://") || item.url.startsWith("https://")) return item;
                    if (file) {
                        try {
                            const publicUrl = await uploadMediaToLate(file);
                            return { type: item.type, url: publicUrl };
                        } catch (error) {
                            console.error(`Error uploading default file at index ${index}:`, error);
                            return item;
                        }
                    }
                    return item;
                });
                uploadedDefaultMediaItems = await Promise.all(defUploadPromises);
                toast.dismiss(`uploading-default-media`);
            }

            // Process distinct platforms to get their content and media and build platforms array
            const finalPlatforms: any[] = [];
            // Mặc định: media top-level dùng media mặc định đã upload
            let topLevelMediaItems = uploadedDefaultMediaItems;

            const uploadPromises = Array.from(platformGroups.entries()).map(async ([platformKey, accounts]) => {
                // Get content for this platform, fallback to default content
                const platformContent = (platformContents[platformKey] || content).trim();

                // Get media for this platform, fallback to default media
                const platformMedia = platformMediaItems[platformKey] || mediaItems;
                const platformFiles = platformMediaFiles[platformKey] || mediaFiles;

                if (!platformContent && platformMedia.length === 0) {
                    // Skip if no content and no media for this platform
                    return;
                }

                let finalMediaItems = uploadedDefaultMediaItems;
                // Track whether this platform has custom (non-default) media
                const isCustomMedia = platformMedia !== mediaItems;
                const isInstagram = platformKey === "instagram";

                // Only upload if it's custom media for this platform
                if (isCustomMedia) {
                    let uploadedMediaItems = platformMedia;
                    if (platformMedia.length > 0 && platformFiles.size > 0) {
                        toast.loading(`Đang tải lên media cho ${platformKey}...`, { id: `uploading-media-${platformKey}` });

                        const singleUploadPromises = platformMedia.map(async (item, index) => {
                            const file = platformFiles.get(index);

                            // Nếu đã là publicUrl (bắt đầu với http/https), không cần upload lại
                            if (item.url.startsWith("http://") || item.url.startsWith("https://")) {
                                return item;
                            }

                            // Nếu có File object, upload lên Late
                            if (file) {
                                try {
                                    const publicUrl = await uploadMediaToLate(file);
                                    return { type: item.type, url: publicUrl };
                                } catch (error) {
                                    console.error(`Error uploading file at index ${index}:`, error);
                                    // Nếu upload thất bại, vẫn dùng base64 (có thể sẽ bị lỗi payload too large)
                                    return item;
                                }
                            }

                            // Nếu không có File object (thêm từ URL), giữ nguyên
                            return item;
                        });

                        uploadedMediaItems = await Promise.all(singleUploadPromises);
                        toast.dismiss(`uploading-media-${platformKey}`);
                    }
                    finalMediaItems = uploadedMediaItems;
                }

                // Instagram: luôn crop ảnh trực tiếp từ file gốc trước khi upload
                // Không dùng instagramMediaFiles state (có thể stale/thiếu index)
                // Mọi ảnh đến Instagram đều phải đúng tỉ lệ 4:5 ~ 1.91:1
                if (isInstagram) {
                    toast.loading(`Đang crop & tải lên ảnh cho Instagram...`, { id: `uploading-media-instagram` });
                    const igUploadPromises = platformMedia.map(async (item, index) => {
                        // Video: giữ nguyên URL đã upload
                        if (item.type !== "image") {
                            return finalMediaItems[index] ?? item;
                        }

                        // Tìm file gốc: thử platformFiles trước, fallback sang mediaFiles
                        // (platformFiles có thể là snapshot cũ thiếu entry nếu ảnh được thêm sau khi chọn platform)
                        let originalFile: File | undefined =
                            platformFiles.get(index) ?? mediaFiles.get(index);

                        // Nếu vẫn không có File (có thể là ảnh đã upload từ trước qua CSDL và chưa lướt sang tab Instagram)
                        // → cố gắng fetch lại URL (data: hoặc http/https) qua mạng/Proxy để tạo File
                        if (!originalFile && item.url) {
                            try {
                                const isHttp = /^https?:\/\//i.test(item.url);
                                const fetchUrl = isHttp ? `/api/media/proxy?url=${encodeURIComponent(item.url)}` : item.url;
                                const res = await fetch(fetchUrl);
                                if (!res.ok) throw new Error("Fetch failed");
                                const blob = await res.blob();
                                originalFile = new File(
                                    [blob],
                                    `image-${index}.jpg`,
                                    { type: blob.type || "image/jpeg" }
                                );
                            } catch (err) {
                                console.error("Lỗi khi tải ảnh Instagram qua proxy trong lúc publish:", err);
                                // ignore, sẽ fallback tiếp bên dưới
                            }
                        }

                        if (!originalFile) {
                            // Không tìm được file nào để crop → báo lỗi rõ ràng và hủy việc tạo post
                            console.warn(`Instagram image ${index}: no original file found, cannot ensure valid aspect ratio`);
                            throw new Error(
                                `Không thể xử lý ảnh Instagram thứ ${index + 1}. ` +
                                `Không đọc được file gốc (có thể do ảnh lấy từ URL ngoài hoặc lỗi quyền truy cập). ` +
                                `Vui lòng tải lại ảnh này từ máy bạn hoặc crop thủ công trước khi đăng.`
                            );
                        }

                        // Crop ảnh on-the-fly để đảm bảo đúng tỉ lệ Instagram
                        try {
                            const cropResult = await cropImageForInstagram(originalFile);
                            const croppedFile = new File(
                                [cropResult.blob],
                                `instagram-${originalFile.name}`,
                                { type: cropResult.blob.type || originalFile.type }
                            );
                            console.log(`Instagram image ${index}: ${cropResult.didCrop ? `cropped ${cropResult.originalWidth}x${cropResult.originalHeight} → ${cropResult.targetWidth}x${cropResult.targetHeight}` : "ratio OK, no crop needed"} (ratio ${cropResult.targetRatio.toFixed(2)})`);
                            const publicUrl = await uploadMediaToLate(croppedFile);
                            return { type: item.type, url: publicUrl };
                        } catch (error) {
                            console.error(`Error cropping/uploading Instagram image at index ${index}:`, error);
                            throw new Error(
                                `Không thể crop hoặc upload ảnh Instagram thứ ${index + 1}. ` +
                                `Vui lòng kiểm tra lại ảnh (tỉ lệ quá cực đoan hoặc URL không cho phép xử lý).`
                            );
                        }
                    });

                    const instagramUploadedMediaItems = await Promise.all(igUploadPromises);
                    toast.dismiss(`uploading-media-instagram`);

                    if (instagramUploadedMediaItems.length > 0) {
                        finalMediaItems = instagramUploadedMediaItems;
                    }
                }

                // Build platforms array for this platform group
                // _isCustomMedia & _isInstagram are internal flags used when saving draft below
                accounts.forEach((acc) => {
                    const accountId = acc._id || acc.id;
                    finalPlatforms.push({
                        platform: acc.platform,
                        accountId: accountId,
                        account: acc,
                        content: platformContent || undefined,
                        mediaItems: finalMediaItems.length > 0 ? finalMediaItems : undefined,
                        _isCustomMedia: isCustomMedia,
                        _isInstagram: isInstagram,
                    });
                });
            });

            await Promise.all(uploadPromises);

            if (finalPlatforms.length === 0) {
                toast.error("Không có nội dung để đăng.");
                setIsSubmitting(false);
                return;
            }

            const payload: any = {
                localPostId: draftPostId,
                content: content.trim() || undefined,
                platforms: finalPlatforms,
                publishNow: true,
                timezone: "Asia/Ho_Chi_Minh",
                mediaItems: topLevelMediaItems.length > 0 ? topLevelMediaItems : undefined,
            };

            // Update draft one last time with the final payload (uploaded URLs)
            // Save logic mirrors upload logic:
            //   - Default tab  → topLevelMediaItems (ảnh mặc định đã upload)
            //   - Platform KHÔNG custom → không lưu mediaItems riêng (dùng mặc định)
            //   - Platform CÓ custom media → lưu finalMediaItems đó
            //   - Instagram → luôn lưu (đã crop/upload)
            const uniqueDraftPlatforms = new Map<string, any>();
            finalPlatforms.forEach((p: any) => {
                const key = ((p?.platform || "") as string).toLowerCase();
                const platformKey = key === "x" ? "twitter" : key;
                if (!uniqueDraftPlatforms.has(platformKey)) uniqueDraftPlatforms.set(platformKey, p);
            });
            await syncDraftNow({
                originalContent: content.trim(),
                mediaItems: topLevelMediaItems,
                platforms: Array.from(uniqueDraftPlatforms.entries()).map(([platformKey, p]) => {
                    // Instagram luôn lưu (đã crop), platform custom lưu, platform không custom không lưu
                    const shouldSavePlatformMedia = p._isInstagram || p._isCustomMedia;
                    return {
                        platform: platformKey,
                        platformContent: typeof p?.content === "string" ? p.content : "",
                        mediaItems: shouldSavePlatformMedia && Array.isArray(p?.mediaItems) ? p.mediaItems : [],
                    };
                }),
            });

            const response = await fetch("/api/late/posts", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || `Failed to create post`);
            }

            toast.success("Đăng bài thành công!");

            // Reset editor content and media (làm trống editor sau khi đăng)
            setContent("");
            setCharCount(0);
            if (editorRef.current) {
                editorRef.current.innerText = "";
                updateCharCount();
            }
            // Reset platform contents and media
            setPlatformContents({});
            setPlatformMediaItems({});
            setPlatformMediaFiles({});
            setMediaItems([]);
            setMediaFiles(new Map()); // Reset File objects
            setInstagramMediaItems([]);
            setInstagramMediaFiles(new Map());
            setSelectedAccounts([]);
            setActiveTab("default");
            setDraftPostId(null);
            void fetchSavedPosts();

            setIsModalOpen(false);
        } catch (error) {
            console.error("Error creating post:", error);
            toast.error(error instanceof Error ? error.message : "Có lỗi xảy ra khi đăng bài");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmitScheduledPost = async (scheduledFor: Date, timezone: string) => {
        if (selectedAccounts.length === 0) {
            toast.error("Vui lòng chọn ít nhất một nền tảng");
            return;
        }

        setIsSubmitting(true);
        setIsScheduleOpen(false);

        try {
            // Group accounts by platform and create posts with platform-specific content
            const platformGroups = new Map<string, typeof selectedAccounts>();
            selectedAccounts.forEach(acc => {
                const platform = acc.platform?.toLowerCase() || "";
                const platformKey = platform === "twitter" || platform === "x" ? "twitter" : platform;
                if (!platformGroups.has(platformKey)) {
                    platformGroups.set(platformKey, []);
                }
                platformGroups.get(platformKey)!.push(acc);
            });

            // Upload default media items first to ensure they have http URLs
            let uploadedDefaultMediaItems = mediaItems;
            if (mediaItems.length > 0 && mediaFiles.size > 0) {
                toast.loading(`Đang tải lên media mặc định...`, { id: `uploading-default-media` });
                const defUploadPromises = mediaItems.map(async (item, index) => {
                    const file = mediaFiles.get(index);
                    if (item.url.startsWith("http://") || item.url.startsWith("https://")) return item;
                    if (file) {
                        try {
                            const publicUrl = await uploadMediaToLate(file);
                            return { type: item.type, url: publicUrl };
                        } catch (error) {
                            console.error(`Error uploading default file at index ${index}:`, error);
                            return item;
                        }
                    }
                    return item;
                });
                uploadedDefaultMediaItems = await Promise.all(defUploadPromises);
                toast.dismiss(`uploading-default-media`);
            }

            // Process distinct platforms to get their content and media and build platforms array
            const finalPlatforms: any[] = [];
            // Mặc định: media top-level dùng media mặc định đã upload
            let topLevelMediaItems = uploadedDefaultMediaItems;

            const uploadPromises = Array.from(platformGroups.entries()).map(async ([platformKey, accounts]) => {
                // Get content for this platform, fallback to default content
                const platformContent = (platformContents[platformKey] || content).trim();

                // Get media for this platform, fallback to default media
                const platformMedia = platformMediaItems[platformKey] || mediaItems;
                const platformFiles = platformMediaFiles[platformKey] || mediaFiles;

                if (!platformContent && platformMedia.length === 0) {
                    // Skip if no content and no media for this platform
                    return;
                }

                let finalMediaItems = uploadedDefaultMediaItems;
                // Track whether this platform has custom (non-default) media
                const isCustomMedia = platformMedia !== mediaItems;
                const isInstagram = platformKey === "instagram";

                // Only upload if it's custom media for this platform
                if (isCustomMedia) {
                    let uploadedMediaItems = platformMedia;
                    if (platformMedia.length > 0 && platformFiles.size > 0) {
                        toast.loading(`Đang tải lên media cho ${platformKey}...`, { id: `uploading-media-${platformKey}` });

                        const singleUploadPromises = platformMedia.map(async (item, index) => {
                            const file = platformFiles.get(index);

                            // Nếu đã là publicUrl (bắt đầu với http/https), không cần upload lại
                            if (item.url.startsWith("http://") || item.url.startsWith("https://")) {
                                return item;
                            }

                            // Nếu có File object, upload lên Late
                            if (file) {
                                try {
                                    const publicUrl = await uploadMediaToLate(file);
                                    return { type: item.type, url: publicUrl };
                                } catch (error) {
                                    console.error(`Error uploading file at index ${index}:`, error);
                                    // Nếu upload thất bại, vẫn dùng base64 (có thể sẽ bị lỗi payload too large)
                                    return item;
                                }
                            }

                            // Nếu không có File object (thêm từ URL), giữ nguyên
                            return item;
                        });

                        uploadedMediaItems = await Promise.all(singleUploadPromises);
                        toast.dismiss(`uploading-media-${platformKey}`);
                    }
                    finalMediaItems = uploadedMediaItems;
                }

                // Instagram: luôn crop ảnh trực tiếp từ file gốc trước khi upload
                // Không dùng instagramMediaFiles state (có thể stale/thiếu index)
                // Mọi ảnh đến Instagram đều phải đúng tỉ lệ 4:5 ~ 1.91:1
                if (isInstagram) {
                    toast.loading(`Đang crop & tải lên ảnh cho Instagram...`, { id: `uploading-media-instagram` });
                    const igUploadPromises = platformMedia.map(async (item, index) => {
                        // Video: giữ nguyên URL đã upload
                        if (item.type !== "image") {
                            return finalMediaItems[index] ?? item;
                        }

                        // Tìm file gốc: thử platformFiles trước, fallback sang mediaFiles
                        // (platformFiles có thể là snapshot cũ thiếu entry nếu ảnh được thêm sau khi chọn platform)
                        let originalFile: File | undefined =
                            platformFiles.get(index) ?? mediaFiles.get(index);

                        // Nếu vẫn không có File (có thể là ảnh đã upload từ trước qua CSDL và chưa lướt sang tab Instagram)
                        // → cố gắng fetch lại URL (data: hoặc http/https) qua mạng/Proxy để tạo File
                        if (!originalFile && item.url) {
                            try {
                                const isHttp = /^https?:\/\//i.test(item.url);
                                const fetchUrl = isHttp ? `/api/media/proxy?url=${encodeURIComponent(item.url)}` : item.url;
                                const res = await fetch(fetchUrl);
                                if (!res.ok) throw new Error("Fetch failed");
                                const blob = await res.blob();
                                originalFile = new File([blob], `image-${index}.jpg`, { type: blob.type || "image/jpeg" });
                            } catch (err) {
                                console.error("Lỗi khi tải ảnh Instagram qua proxy trong lúc schedule:", err);
                                // ignore, sẽ fallback tiếp bên dưới
                            }
                        }

                        if (!originalFile) {
                            // Không tìm được file nào — chỉ xảy ra với ảnh thêm từ URL bên ngoài
                            console.warn(`Instagram image ${index}: no original file found, using existing URL (may fail ratio check)`);
                            return finalMediaItems[index] ?? item;
                        }

                        // Crop ảnh on-the-fly để đảm bảo đúng tỉ lệ Instagram
                        try {
                            const cropResult = await cropImageForInstagram(originalFile);
                            const croppedFile = new File(
                                [cropResult.blob],
                                `instagram-${originalFile.name}`,
                                { type: cropResult.blob.type || originalFile.type }
                            );
                            console.log(`Instagram image ${index}: ${cropResult.didCrop ? `cropped ${cropResult.originalWidth}x${cropResult.originalHeight} → ${cropResult.targetWidth}x${cropResult.targetHeight}` : "ratio OK, no crop needed"} (ratio ${cropResult.targetRatio.toFixed(2)})`);
                            const publicUrl = await uploadMediaToLate(croppedFile);
                            return { type: item.type, url: publicUrl };
                        } catch (error) {
                            console.error(`Error cropping/uploading Instagram image at index ${index}:`, error);
                            return finalMediaItems[index] ?? item;
                        }
                    });

                    const instagramUploadedMediaItems = await Promise.all(igUploadPromises);
                    toast.dismiss(`uploading-media-instagram`);

                    if (instagramUploadedMediaItems.length > 0) {
                        finalMediaItems = instagramUploadedMediaItems;
                    }
                }

                // Build platforms array for this platform group
                // _isCustomMedia & _isInstagram are internal flags used when saving draft below
                accounts.forEach((acc) => {
                    const accountId = acc._id || acc.id;
                    finalPlatforms.push({
                        platform: acc.platform,
                        accountId: accountId,
                        account: acc,
                        content: platformContent || undefined,
                        mediaItems: finalMediaItems.length > 0 ? finalMediaItems : undefined,
                        _isCustomMedia: isCustomMedia,
                        _isInstagram: isInstagram,
                    });
                });
            });

            await Promise.all(uploadPromises);

            if (finalPlatforms.length === 0) {
                toast.error("Không có nội dung để đăng.");
                setIsSubmitting(false);
                return;
            }

            const payload: any = {
                localPostId: draftPostId,
                content: content.trim() || undefined,
                platforms: finalPlatforms,
                publishNow: false,
                scheduledFor: scheduledFor.toISOString(),
                timezone: timezone,
                mediaItems: topLevelMediaItems.length > 0 ? topLevelMediaItems : undefined,
            };

            // Update draft one last time with the final payload (uploaded URLs)
            // Save logic mirrors upload logic:
            //   - Default tab  → topLevelMediaItems (ảnh mặc định đã upload)
            //   - Platform KHÔNG custom → không lưu mediaItems riêng (dùng mặc định)
            //   - Platform CÓ custom media → lưu finalMediaItems đó
            //   - Instagram → luôn lưu (đã crop/upload)
            const uniqueDraftPlatforms = new Map<string, any>();
            finalPlatforms.forEach((p: any) => {
                const key = ((p?.platform || "") as string).toLowerCase();
                const platformKey = key === "x" ? "twitter" : key;
                if (!uniqueDraftPlatforms.has(platformKey)) uniqueDraftPlatforms.set(platformKey, p);
            });
            await syncDraftNow({
                originalContent: content.trim(),
                mediaItems: topLevelMediaItems,
                platforms: Array.from(uniqueDraftPlatforms.entries()).map(([platformKey, p]) => {
                    // Instagram luôn lưu (đã crop), platform custom lưu, platform không custom không lưu
                    const shouldSavePlatformMedia = p._isInstagram || p._isCustomMedia;
                    return {
                        platform: platformKey,
                        platformContent: typeof p?.content === "string" ? p.content : "",
                        mediaItems: shouldSavePlatformMedia && Array.isArray(p?.mediaItems) ? p.mediaItems : [],
                    };
                }),
            });

            const response = await fetch("/api/late/posts", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(payload),
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || `Failed to schedule post`);
            }

            toast.success(`Đã lên lịch đăng bài thành công! Bài viết sẽ được đăng vào ${scheduledFor.toLocaleString("vi-VN")}`);

            // Reset editor content and media (làm trống editor sau khi đăng)
            setContent("");
            setCharCount(0);
            if (editorRef.current) {
                editorRef.current.innerText = "";
                updateCharCount();
            }
            // Reset platform contents and media
            setPlatformContents({});
            setPlatformMediaItems({});
            setPlatformMediaFiles({});
            setMediaItems([]);
            setMediaFiles(new Map()); // Reset File objects
            setInstagramMediaItems([]);
            setInstagramMediaFiles(new Map());
            setSelectedAccounts([]);
            setActiveTab("default");
            setDraftPostId(null);
            void fetchSavedPosts();

            setIsModalOpen(false);
        } catch (error) {
            console.error("Error scheduling post:", error);
            toast.error(error instanceof Error ? error.message : "Có lỗi xảy ra khi lên lịch đăng bài");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCreateNewDraftClick = () => {
        if (editorRef.current) {
            editorRef.current.innerText = "";
        }
        setContent("");
        updateCharCount();

        setPlatformContents({});
        setPlatformMediaItems({});
        setPlatformMediaFiles({});

        setMediaItems([]);
        setMediaFiles(new Map());

        setInstagramMediaItems([]);
        setInstagramMediaFiles(new Map());

        setSelectedAccounts([]);
        setDraftPlatforms([]);

        setActiveTab("default");
        setDraftPostId(null);
    };

    // Don't auto-initialize platform content when switching tabs
    // Content should only be synced when user clicks "Xem trước" or "Áp dụng tất cả"

    return (
        <div className="fixed inset-0 z-[100] flex overflow-hidden bg-white font-sans text-[#111827]" suppressHydrationWarning>
            {/* Sidebar */}
            <MainSidebar activeItem="Editor" />

            {/* Sub-sidebar */}
            <aside className="w-72 border-r border-[#e2e4e7] bg-[#f4f5f7] flex flex-col min-h-0">
                <div className="p-4 border-b border-[#e2e4e7] h-16 flex items-center">
                    <h2 className="font-bold text-lg">Content Manager</h2>
                </div>
                <div className="p-4 flex flex-col gap-6 flex-1 min-h-0 overflow-hidden">
                    <button
                        type="button"
                        onClick={handleCreateNewDraftClick}
                        className="w-full py-2.5 px-4 bg-[#8b3dff] rounded-md text-white font-semibold flex items-center justify-center gap-2 hover:opacity-90 transition-all text-sm"
                    >
                        <Plus size={20} />
                        Thêm bài viết
                    </button>
                    <div className="flex flex-col min-h-0">
                        <div className="flex items-center justify-between mb-4 px-1">
                            <h3 className="text-xs font-bold text-[#5e6670] uppercase tracking-wider">
                                Bài viết đã lưu ({savedPostsLoading ? "..." : savedPosts.length})
                            </h3>
                            <button
                                onClick={() => fetchSavedPosts({ mode: "refresh" })}
                                disabled={savedPostsLoading || savedPostsLoadingMore}
                                className="text-[#5e6670] hover:text-[#8b3dff] transition-colors disabled:opacity-50"
                                title="Tải lại"
                            >
                                <RotateCcw size={14} />
                            </button>
                        </div>
                        <div className="space-y-2 overflow-y-auto custom-scrollbar pr-1 flex-1 min-h-0">
                            {savedPostsLoading && (
                                <div className="space-y-2" aria-label="Đang tải bài viết đã lưu">
                                    {[1, 2, 3].map((i) => (
                                        <div
                                            key={i}
                                            className="bg-white p-3 rounded-lg border border-[#e2e4e7] animate-pulse"
                                        >
                                            <div className="flex items-start gap-3">
                                                <div className="w-10 h-10 bg-[#f4f5f7] rounded shrink-0 border border-[#e2e4e7]" />
                                                <div className="flex-1 min-w-0 space-y-2">
                                                    <div className="h-2.5 w-1/3 rounded bg-[#e2e4e7]" />
                                                    <div className="h-3 rounded bg-[#e2e4e7]" />
                                                    <div className="h-3 w-4/5 rounded bg-[#e2e4e7]" />
                                                    <div className="h-2.5 w-16 rounded bg-[#e2e4e7] mt-1" />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    <div className="flex items-center justify-center gap-2 py-2">
                                        <svg className="animate-spin h-4 w-4 text-[#8b3dff]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" aria-hidden>
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                                        </svg>
                                        <span className="text-xs text-[#5e6670] font-medium">Đang tải...</span>
                                    </div>
                                </div>
                            )}
                            {!savedPostsLoading && savedPosts.length === 0 && (
                                <div className="text-center py-6">
                                    <FileText size={24} className="text-[#c8cad0] mx-auto mb-2" />
                                    <p className="text-xs text-[#5e6670]">Chưa có bài viết nào</p>
                                </div>
                            )}
                            {!savedPostsLoading && savedPosts.map((post) => {
                                const preview = post.originalContent
                                    ? post.originalContent.replace(/<[^>]+>/g, "").trim()
                                    : "(Không có nội dung)";
                                const hasMedia = post.mediaItems.length > 0;
                                const platformList = post.platforms.map(p => p.platform).join(", ");
                                const updatedAt = new Date(post.updatedAt).toLocaleDateString("vi-VN", {
                                    day: "2-digit", month: "2-digit", year: "numeric",
                                });
                                return (
                                    <div
                                        key={post.id}
                                        className={`bg-white p-3 rounded-lg border cursor-pointer hover:border-[#8b3dff] transition-all ${draftPostId === post.id ? "border-[#8b3dff] ring-1 ring-[#8b3dff]/30" : "border-[#e2e4e7]"
                                            }`}
                                        onClick={() => {
                                            void loadDraftFromDb(post.id);
                                        }}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="w-10 h-10 bg-[#f4f5f7] rounded flex items-center justify-center shrink-0 border border-[#e2e4e7] overflow-hidden">
                                                {hasMedia && post.mediaItems[0].type === "image" ? (
                                                    <img
                                                        src={post.mediaItems[0].url}
                                                        alt=""
                                                        className="w-full h-full object-cover"
                                                        onError={(e) => {
                                                            (e.currentTarget as HTMLImageElement).style.display = "none";
                                                        }}
                                                    />
                                                ) : (
                                                    <FileText size={18} className="text-[#8b3dff]" />
                                                )}
                                            </div>
                                            <div className="overflow-hidden flex-1 min-w-0">
                                                {platformList && (
                                                    <p className="text-[10px] text-[#8b3dff] font-bold uppercase mb-0.5 truncate">{platformList}</p>
                                                )}
                                                <h4 className="text-xs font-semibold line-clamp-2 leading-snug text-[#111827]">{preview}</h4>
                                                <p className="text-[10px] text-[#5e6670] mt-1">{updatedAt}</p>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>

                        {!savedPostsLoading && savedPostsHasMore && (
                            <button
                                onClick={() => fetchSavedPosts({ mode: "more", cursor: savedPostsNextCursor })}
                                disabled={savedPostsLoadingMore || !savedPostsNextCursor}
                                className="mt-3 w-full py-2 px-3 bg-white border border-[#e2e4e7] rounded-md text-xs font-semibold text-[#111827] hover:border-[#8b3dff] hover:text-[#8b3dff] transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {savedPostsLoadingMore ? (
                                    <>
                                        <svg className="animate-spin h-4 w-4 text-[#8b3dff]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                                        </svg>
                                        <span>Đang tải thêm...</span>
                                    </>
                                ) : (
                                    "Tải thêm"
                                )}
                            </button>
                        )}
                    </div>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col bg-white overflow-hidden">
                <header className="h-16 border-b border-[#e2e4e7] flex items-center px-2 gap-0.5 bg-white min-w-0 z-20">
                    {/* Tabs container with shrinking */}
                    <div className="flex-1 flex items-center gap-0.5 min-w-0" style={{ wordBreak: 'keep-all', overflowWrap: 'break-word' }}>
                        <PlatformTab
                            icon={<Grid size={18} className="text-[#8b3dff]" />}
                            label="Mặc định"
                            active={activeTab === "default"}
                            onClick={() => setActiveTab("default")}
                        />
                        {selectedPlatformTabs.has("facebook") && (
                            <PlatformTab
                                icon={<FacebookIcon size={18} className="text-blue-600" />}
                                label="Facebook"
                                active={activeTab === "facebook"}
                                onClick={() => setActiveTab("facebook")}
                            />
                        )}
                        {selectedPlatformTabs.has("instagram") && (
                            <PlatformTab
                                icon={<Instagram size={18} className="text-pink-500" />}
                                label="Instagram"
                                active={activeTab === "instagram"}
                                onClick={() => setActiveTab("instagram")}
                            />
                        )}
                        {selectedPlatformTabs.has("threads") && (
                            <PlatformTab
                                icon={<AtSign size={18} className="text-black" />}
                                label="Threads"
                                active={activeTab === "threads"}
                                onClick={() => setActiveTab("threads")}
                            />
                        )}
                        {selectedPlatformTabs.has("twitter") && (
                            <PlatformTab
                                icon={<XIcon size={18} className="text-black" />}
                                label="X (Twitter)"
                                active={activeTab === "twitter"}
                                onClick={() => setActiveTab("twitter")}
                            />
                        )}
                        {selectedPlatformTabs.has("youtube") && (
                            <PlatformTab
                                icon={<Youtube size={18} className="text-red-600" />}
                                label="YouTube"
                                active={activeTab === "youtube"}
                                onClick={() => setActiveTab("youtube")}
                            />
                        )}
                        {selectedPlatformTabs.has("linkedin") && (
                            <PlatformTab
                                icon={<Linkedin size={18} className="text-blue-700" />}
                                label="LinkedIn"
                                active={activeTab === "linkedin"}
                                onClick={() => setActiveTab("linkedin")}
                            />
                        )}
                        {selectedPlatformTabs.has("tiktok") && (
                            <PlatformTab
                                icon={<TikTokIcon size={18} className="text-black" />}
                                label="TikTok"
                                active={activeTab === "tiktok"}
                                onClick={() => setActiveTab("tiktok")}
                            />
                        )}
                    </div>

                    <div className="ml-auto flex items-center gap-3">
                        <button
                            onClick={handleOpenPreview}
                            className="px-4 py-1.5 rounded-md border border-[#e2e4e7] text-sm font-medium hover:bg-[#f4f5f7] transition-colors"
                        >
                            Chọn nền tảng
                        </button>
                        <PublishButton
                            onPublishNow={handlePublish}
                            onSchedule={handleSchedule}
                            isSubmitting={isSubmitting}
                            disabled={!hasContentForCurrentTab || !selectedAccounts.length}
                            variant="header"
                        />
                    </div>
                </header>

                <div className="flex-1 flex overflow-hidden bg-[#f4f5f7]">
                    <div className="flex-1 overflow-y-auto custom-scrollbar flex flex-col">
                        {activeTab === "default" ? (
                            <div>
                                <div className="w-full max-w-4xl mx-auto p-8">
                                    <div className="w-full bg-white rounded-xl border border-[#e2e4e7] flex flex-col min-h-[650px] shadow-sm">
                                        {/* Toolbar */}
                                        <div className="px-6 py-3 border-b border-[#e2e4e7] flex items-center justify-between gap-4">
                                            <div className="flex items-center gap-1">
                                                {/* <ToolbarButton title="Bold" icon={<Bold size={18} />} onClick={() => execCommand('bold')} />
                                        <ToolbarButton title="Italic" icon={<Italic size={18} />} onClick={() => execCommand('italic')} /> */}
                                                {/* <div className="w-px h-5 bg-[#e2e4e7] mx-2"></div>
                                        <ToolbarButton title="Align Left" icon={<AlignLeft size={18} />} onClick={() => execCommand('justifyLeft')} />
                                        <ToolbarButton title="Bullets" icon={<List size={18} />} onClick={() => execCommand('insertUnorderedList')} /> */}
                                                {activeTab === "default" && selectedPlatformTabs.size > 0 && (
                                                    <>
                                                        {/* <div className="w-px h-5 bg-[#e2e4e7] mx-2"></div> */}
                                                        <button
                                                            onClick={handleApplyToAll}
                                                            className="px-3 py-1.5 rounded text-sm font-medium text-[#111827] hover:bg-[#f4f5f7] transition-colors flex items-center gap-1.5"
                                                        >
                                                            <ClipboardPaste size={16} className="text-[#8b3dff]" />
                                                            Áp dụng tất cả
                                                        </button>
                                                    </>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-4">
                                                <span className="text-[10px] font-bold text-[#5e6670] uppercase tracking-widest text-emerald-600">Đã lưu</span>
                                                <span className="text-xs font-medium text-[#5e6670]">{charCount} ký tự</span>
                                            </div>
                                        </div>

                                        {/* Editor Area */}
                                        <div className="flex-1 flex flex-col overflow-hidden">
                                            <div
                                                ref={editorRef}
                                                className="flex-1 p-6 md:p-12 text-[#111827] text-[16px] leading-relaxed whitespace-pre-wrap outline-none overflow-y-auto font-normal custom-scrollbar min-h-0"
                                                contentEditable="true"
                                                onInput={handleInput}
                                                suppressContentEditableWarning={true}
                                                style={{
                                                    wordBreak: "keep-all",
                                                    overflowWrap: "break-word",
                                                    wordWrap: "break-word"
                                                }}
                                            />
                                        </div>

                                        {/* Bottom Actions */}
                                        <div className="px-6 py-4 border-t border-[#e2e4e7] bg-white rounded-b-xl flex items-center justify-between">
                                            <div className="flex gap-2 flex-col">
                                                <div className="flex gap-2">
                                                    <input
                                                        ref={fileInputRef}
                                                        type="file"
                                                        accept="image/*,video/*"
                                                        multiple
                                                        className="hidden"
                                                        onChange={handleFileChange}
                                                    />
                                                    <div className="relative" ref={imageMenuRef}>
                                                        <button
                                                            onClick={() => setShowImageMenu(!showImageMenu)}
                                                            className="flex items-center gap-2 px-4 py-2 bg-[#f4f5f7] hover:bg-gray-200 rounded text-sm font-semibold transition-all"
                                                        >
                                                            <ImageIcon size={18} />
                                                            Tải ảnh/video
                                                            <ChevronDown size={14} />
                                                        </button>
                                                        {showImageMenu && (
                                                            <div className="absolute bottom-full left-0 mb-2 w-48 bg-white border border-[#e2e4e7] rounded-lg shadow-lg z-10">
                                                                <button
                                                                    onClick={handleAddImage}
                                                                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-[#f4f5f7] transition-colors flex items-center gap-2 rounded-t-lg"
                                                                >
                                                                    <ImageIcon size={16} />
                                                                    Tải từ máy
                                                                </button>
                                                                <div className="h-px bg-[#e2e4e7]"></div>
                                                                <button
                                                                    onClick={handleShowUrlInput}
                                                                    className="w-full px-4 py-2.5 text-left text-sm hover:bg-[#f4f5f7] transition-colors flex items-center gap-2 rounded-b-lg"
                                                                >
                                                                    <ImageIcon size={16} />
                                                                    Thêm từ URL
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                                {showUrlInput && (
                                                    <div className="flex gap-2 items-center">
                                                        <input
                                                            type="text"
                                                            placeholder="Nhập URL ảnh hoặc video..."
                                                            value={urlInput}
                                                            onChange={(e) => setUrlInput(e.target.value)}
                                                            onKeyDown={(e) => {
                                                                if (e.key === "Enter") {
                                                                    handleAddImageFromUrl();
                                                                }
                                                            }}
                                                            className="flex-1 px-3 py-2 border border-[#e2e4e7] rounded text-sm focus:outline-none focus:ring-2 focus:ring-[#8b3dff]"
                                                        />
                                                        <button
                                                            onClick={handleAddImageFromUrl}
                                                            className="px-4 py-2 bg-[#8b3dff] text-white rounded text-sm font-semibold hover:opacity-90 transition-all"
                                                        >
                                                            Thêm
                                                        </button>
                                                        <button
                                                            onClick={() => {
                                                                setShowUrlInput(false);
                                                                setUrlInput("");
                                                            }}
                                                            className="px-3 py-2 bg-gray-200 hover:bg-gray-300 rounded text-sm transition-all"
                                                        >
                                                            <X size={16} />
                                                        </button>
                                                    </div>
                                                )}
                                                <div className="relative group">
                                                    <button className="flex items-center gap-2 px-4 py-2 bg-[#f4f5f7] hover:bg-gray-200 rounded text-sm font-semibold transition-all text-[#8b3dff]">
                                                        <Sparkles size={18} />
                                                        AI Tools
                                                        <ChevronDown size={14} />
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button className="p-2 text-[#5e6670] hover:text-[#111827] hover:bg-[#f4f5f7] rounded transition-all" title="Duplicate">
                                                    <Copy size={18} />
                                                </button>
                                                <button className="p-2 text-[#5e6670] hover:text-[#111827] hover:bg-[#f4f5f7] rounded transition-all" title="Save Draft">
                                                    <Save size={18} />
                                                </button>
                                                <div className="w-px h-6 bg-[#e2e4e7] mx-1"></div>
                                                <PublishButton
                                                    onPublishNow={handlePublish}
                                                    onSchedule={handleSchedule}
                                                    isSubmitting={isSubmitting}
                                                    disabled={!hasContentForCurrentTab || selectedAccounts.length === 0}
                                                    variant="footer"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    {/* Media Library - Hiển thị ở dưới preview của platform hiện tại */}
                                    <div className="w-full max-w-4xl mx-auto px-8 pb-8">
                                        <div className="mt-6">
                                            <MediaLibrary
                                                mediaItems={getCurrentPlatformMediaItems()}
                                                onRemoveMedia={handleRemoveMedia}
                                                onZoomMedia={setZoomedMedia}
                                                onFileSelect={handleFileSelect}
                                                onUrlAdd={handleUrlAdd}
                                                fileInputRef={fileInputRef}
                                                onRemoveAll={handleRemoveAllMedia}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div>
                                <div className="w-full max-w-4xl mx-auto p-8">
                                    <PlatformPreview
                                        platform={activeTab as "facebook" | "instagram" | "threads" | "twitter" | "youtube" | "linkedin" | "tiktok"}
                                        content={platformContents[activeTab] ?? content ?? ""}
                                        mediaItems={
                                            activeTab === "instagram" && instagramMediaItems.length > 0
                                                ? instagramMediaItems
                                                : getCurrentPlatformMediaItems()
                                        }
                                        editable={true}
                                        onContentChange={(newContent) => {
                                            setPlatformContents(prev => ({
                                                ...prev,
                                                [activeTab]: newContent
                                            }));
                                        }}
                                    />
                                </div>
                                {/* Media Library - Hiển thị ở dưới preview của platform hiện tại */}
                                <div className="w-full max-w-4xl mx-auto px-8 pb-8">
                                    <div className="mt-6">
                                        <MediaLibrary
                                            mediaItems={getCurrentPlatformMediaItems()}
                                            onRemoveMedia={handleRemoveMedia}
                                            onZoomMedia={setZoomedMedia}
                                            onFileSelect={handleFileSelect}
                                            onUrlAdd={handleUrlAdd}
                                            fileInputRef={fileInputRef}
                                            onRemoveAll={handleRemoveAllMedia}
                                        />
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Platform Status Sidebar - Only show when validation errors are detected */}
                    {showValidationPanel && selectedAccounts.length > 0 && (
                        <PlatformStatus
                            selectedAccounts={selectedAccounts}
                            platformContents={platformContents}
                            platformMediaItems={platformMediaItems}
                            defaultContent={content}
                            defaultMediaItems={mediaItems}
                        />
                    )}
                </div>
            </main>

            {/* Floating Action Button */}
            <div className="fixed bottom-6 right-6 z-50">
                <button className="w-12 h-12 bg-white border border-[#e2e4e7] rounded-full flex items-center justify-center hover:bg-[#f4f5f7] transition-all shadow-lg active:scale-95 group">
                    <Zap size={24} className="text-[#8b3dff] group-hover:fill-[#8b3dff]" />
                </button>
            </div>

            {/* Post Composer Modal */}
            <PostComposerModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSubmit={handleAccountsSelected}
                mediaItems={mediaItems}
            />

            {/* Confirm Publish Modal */}
            <PostConfirmModal
                isOpen={isConfirmOpen}
                onClose={() => setIsConfirmOpen(false)}
                onConfirm={() => {
                    setIsConfirmOpen(false);
                    void handleSubmitPost();
                }}
                selectedAccounts={selectedAccounts}
                isSubmitting={isSubmitting}
            />

            {/* Schedule Post Modal */}
            <SchedulePostModal
                isOpen={isScheduleOpen}
                onClose={() => setIsScheduleOpen(false)}
                onConfirm={(scheduledFor, timezone) => {
                    void handleSubmitScheduledPost(scheduledFor, timezone);
                }}
                selectedAccounts={selectedAccounts}
                isSubmitting={isSubmitting}
            />

            {/* Media Zoom Modal */}
            {zoomedMedia && (
                <div
                    className="fixed inset-0 z-[200] bg-black/80 flex items-center justify-center p-4"
                    onClick={() => setZoomedMedia(null)}
                >
                    <div className="relative max-w-[90vw] max-h-[90vh] flex items-center justify-center">
                        {zoomedMedia.type === "image" ? (
                            <img
                                src={zoomedMedia.url}
                                alt="Zoomed"
                                className="max-w-full max-h-[90vh] object-contain rounded-lg"
                                onClick={(e) => e.stopPropagation()}
                            />
                        ) : (
                            <video
                                src={zoomedMedia.url}
                                controls
                                autoPlay
                                className="max-w-full max-h-[90vh] rounded-lg"
                                onClick={(e) => e.stopPropagation()}
                            >
                                Trình duyệt của bạn không hỗ trợ video.
                            </video>
                        )}
                        <button
                            onClick={() => setZoomedMedia(null)}
                            className="absolute top-4 right-4 bg-white/90 hover:bg-white text-gray-800 rounded-full p-2 transition-colors z-10"
                            title="Đóng"
                        >
                            <X size={24} />
                        </button>
                    </div>
                </div>
            )}

            {/* Delete Media Warning Modal */}
            {showDeleteMediaWarning && (
                <div
                    className="fixed inset-0 z-[200] bg-black/50 flex items-center justify-center p-4"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            handleCancelDeleteMedia();
                        }
                    }}
                >
                    <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
                        <h3 className="text-lg font-semibold text-[#111827] mb-4">
                            {isDeleteAll ? "Xác nhận xóa tất cả media" : "Xác nhận xóa media"}
                        </h3>
                        <div className="mb-6">
                            <p className="text-sm text-[#5e6670] mb-3">
                                {isDeleteAll ? "Media là bắt buộc cho:" : "Media này là bắt buộc cho:"}{" "}
                                <span className="font-semibold text-[#111827]">
                                    {platformsToUncheckOnDelete
                                        .map((p) => {
                                            if (p === "instagram") return "Instagram";
                                            if (p === "tiktok") return "TikTok";
                                            if (p === "youtube") return "YouTube";
                                            return p;
                                        })
                                        .join(", ")}
                                </span>
                            </p>
                            <p className="text-sm text-[#5e6670]">
                                Nếu xóa:{" "}
                                <span className="font-semibold text-[#111827]">
                                    Các nền tảng này sẽ bị bỏ chọn
                                </span>
                            </p>
                        </div>
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={handleCancelDeleteMedia}
                                className="px-4 py-2 text-sm font-medium text-[#5e6670] hover:text-[#111827] hover:bg-[#f4f5f7] rounded-md transition-colors"
                            >
                                Hủy
                            </button>
                            <button
                                onClick={handleConfirmDeleteMedia}
                                className="px-4 py-2 text-sm font-semibold bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
                            >
                                {isDeleteAll ? "Xóa tất cả" : "Xóa"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Hint Message */}
            {hintMessage && (
                <div className="fixed top-20 left-1/2 transform -translate-x-1/2 z-[150] bg-[#111827] text-white px-4 py-2 rounded-md shadow-lg text-sm font-medium animate-in fade-in slide-in-from-top-2">
                    {hintMessage}
                </div>
            )}
        </div>
    );
}

function PlatformTab({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) {
    const labelRef = React.useRef<HTMLSpanElement>(null);

    React.useEffect(() => {
        if (labelRef.current) {
            labelRef.current.style.setProperty('word-break', 'keep-all', 'important');
            labelRef.current.style.setProperty('overflow-wrap', 'break-word', 'important');
            labelRef.current.style.setProperty('hyphens', 'none', 'important');
            labelRef.current.style.setProperty('-webkit-hyphens', 'none', 'important');
            labelRef.current.style.setProperty('-moz-hyphens', 'none', 'important');
            labelRef.current.style.setProperty('-ms-hyphens', 'none', 'important');
        }
    }, []);

    return (
        <div
            className={`flex items-center gap-1.5 px-2 py-2 text-sm transition-all cursor-pointer border min-w-0 ${active
                ? "bg-white border-[#e2e4e7] border-b-white rounded-t-lg font-semibold relative -bottom-[1px]"
                : "text-[#5e6670] font-medium hover:text-[#111827] border-transparent hover:bg-[#f4f5f7] rounded-md"
                }`}
            style={{
                flex: '1 1 0%',
                minWidth: 0,
                wordBreak: 'keep-all',
                overflowWrap: 'break-word',
            }}
            onClick={onClick}
            title={label}
        >
            <div className="flex-shrink-0">{icon}</div>
            <span
                ref={labelRef}
                className="platform-tab-label min-w-0 overflow-hidden text-ellipsis block"
            >
                {label}
            </span>
        </div>
    );
}

function ToolbarButton({ title, icon, onClick }: { title: string, icon: React.ReactNode, onClick: () => void }) {
    return (
        <button
            className="p-2 rounded hover:bg-[#f4f5f7] text-[#111827] transition-colors"
            title={title}
            onClick={onClick}
        >
            {icon}
        </button>
    );
}
