"use client";

import React, { useState, useRef, useEffect } from "react";
import { Image as ImageIcon, ChevronDown, X } from "lucide-react";

interface MediaUploadButtonProps {
    onFileSelect: (files: FileList) => void;
    onUrlAdd: (url: string) => void;
    fileInputRef?: React.RefObject<HTMLInputElement | null>;
    className?: string;
    buttonText?: string;
    size?: "sm" | "md";
}

export function MediaUploadButton({
    onFileSelect,
    onUrlAdd,
    fileInputRef: externalFileInputRef,
    className = "",
    buttonText = "Tải ảnh/video",
    size = "md"
}: MediaUploadButtonProps) {
    const [showImageMenu, setShowImageMenu] = useState(false);
    const [showUrlInput, setShowUrlInput] = useState(false);
    const [urlInput, setUrlInput] = useState("");
    const internalFileInputRef = useRef<HTMLInputElement>(null);
    const imageMenuRef = useRef<HTMLDivElement>(null);
    // Luôn sử dụng internalFileInputRef để đảm bảo input luôn tồn tại
    // External ref có thể được dùng để sync nếu cần
    const fileInputRef = internalFileInputRef;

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

    const handleAddImage = () => {
        setShowImageMenu(false);
        fileInputRef.current?.click();
    };

    const handleShowUrlInput = () => {
        setShowImageMenu(false);
        setShowUrlInput(true);
    };

    const handleAddImageFromUrl = () => {
        if (!urlInput.trim()) {
            return;
        }
        onUrlAdd(urlInput.trim());
        setUrlInput("");
        setShowUrlInput(false);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            // Gọi callback với files
            onFileSelect(files);
            // Reset input sau khi đã truyền files để có thể chọn lại file cùng tên
            // Sử dụng setTimeout để đảm bảo onFileSelect đã nhận được files
            setTimeout(() => {
                if (fileInputRef.current) {
                    fileInputRef.current.value = "";
                }
                // Nếu có external ref, cũng reset nó
                if (externalFileInputRef?.current) {
                    externalFileInputRef.current.value = "";
                }
            }, 100);
        }
    };

    const buttonSizeClasses = size === "sm" 
        ? "px-3 py-1.5 text-xs" 
        : "px-4 py-2 text-sm";

    return (
        <div className={`relative ${className}`}>
            <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                multiple
                className="hidden"
                onChange={handleFileChange}
            />
            <div className="flex gap-2 flex-col">
                <div className="flex gap-2">
                    <div className="relative" ref={imageMenuRef}>
                        <button 
                            onClick={() => setShowImageMenu(!showImageMenu)}
                            className={`flex items-center gap-2 ${buttonSizeClasses} bg-[#f4f5f7] hover:bg-gray-200 rounded font-semibold transition-all`}
                        >
                            <ImageIcon size={size === "sm" ? 16 : 18} />
                            {buttonText}
                            <ChevronDown size={size === "sm" ? 12 : 14} />
                        </button>
                        {showImageMenu && (
                            <div className="absolute bottom-full left-0 mb-2 w-48 bg-white border border-[#e2e4e7] rounded-lg shadow-lg z-50">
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
                            autoFocus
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
            </div>
        </div>
    );
}

