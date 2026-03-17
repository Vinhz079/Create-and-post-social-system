"use client";

import React, { useState, useRef } from "react";
import { Image as ImageIcon, Trash2, X, PlayCircle } from "lucide-react";
import { MediaUploadButton } from "./media-upload-button";

interface MediaItem {
    type: "image" | "video";
    url: string;
}

interface MediaLibraryProps {
    mediaItems: MediaItem[];
    onRemoveMedia?: (index: number) => void;
    onZoomMedia?: (item: MediaItem) => void;
    onFileSelect?: (files: FileList) => void;
    onUrlAdd?: (url: string) => void;
    fileInputRef?: React.RefObject<HTMLInputElement | null>;
    onRemoveAll?: () => void;
}

export function MediaLibrary({ 
    mediaItems, 
    onRemoveMedia, 
    onZoomMedia,
    onFileSelect,
    onUrlAdd,
    fileInputRef: externalFileInputRef,
    onRemoveAll 
}: MediaLibraryProps) {
    const [selectedIndices, setSelectedIndices] = useState<Set<number>>(new Set());

    const handleToggleSelect = (index: number) => {
        setSelectedIndices(prev => {
            const newSet = new Set(prev);
            if (newSet.has(index)) {
                newSet.delete(index);
            } else {
                newSet.add(index);
            }
            return newSet;
        });
    };

    const handleItemClick = (item: MediaItem, index: number) => {
        if (onZoomMedia) {
            onZoomMedia(item);
        }
    };

    return (
        <div className="w-full bg-white rounded-xl border border-[#e2e4e7] flex flex-col">
            {/* Header */}
            <div className="px-6 py-4 border-b border-[#e2e4e7] flex items-center justify-between relative z-10 overflow-visible">
                <div className="flex items-center gap-3">
                    <h3 className="font-bold text-sm text-[#111827]">Thư viện ảnh/video</h3>
                    <span className="text-[10px] px-2 py-0.5 bg-[#f4f5f7] text-[#5e6670] rounded-full font-bold uppercase tracking-tighter">
                        {mediaItems.length} {mediaItems.length === 1 ? 'asset' : 'assets'}
                    </span>
                </div>
                <div className="flex items-center gap-2 relative">
                    {mediaItems.length > 0 && onRemoveAll && (
                        <button 
                            onClick={onRemoveAll}
                            className="p-2 text-[#5e6670] hover:bg-red-50 hover:text-red-600 rounded transition-colors"
                            title="Xóa tất cả media"
                        >
                            <Trash2 size={18} />
                        </button>
                    )}
                    {onFileSelect && onUrlAdd && (
                        <div className="relative z-50">
                            <MediaUploadButton
                                onFileSelect={onFileSelect}
                                onUrlAdd={onUrlAdd}
                                buttonText="Tải ảnh/video"
                                size="md"
                            />
                        </div>
                    )}
                </div>
            </div>

            {/* Media Grid */}
            <div className="p-6 overflow-hidden">
                {mediaItems.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <ImageIcon size={48} className="text-[#e2e4e7] mb-4" />
                        <p className="text-sm text-[#5e6670] font-medium mb-1">Chưa có media nào</p>
                        <p className="text-xs text-[#5e6670]">Tải lên ảnh hoặc video để bắt đầu</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-6 gap-4">
                        {mediaItems.map((item, index) => (
                            <div 
                                key={index} 
                                className="relative group aspect-square rounded-lg border border-[#e2e4e7] overflow-hidden bg-[#f4f5f7] cursor-pointer hover:border-[#8b3dff] transition-all"
                                onClick={() => handleItemClick(item, index)}
                            >
                                {item.type === "image" ? (
                                    <img 
                                        alt={`Asset ${index + 1}`} 
                                        className="w-full h-full object-cover group-hover:opacity-80 transition-opacity" 
                                        src={item.url}
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999'%3EImage%3C/text%3E%3C/svg%3E";
                                        }}
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center relative">
                                        <PlayCircle size={32} className="text-[#5e6670]" />
                                        <video 
                                            src={item.url} 
                                            className="absolute inset-0 w-full h-full object-cover opacity-0 group-hover:opacity-100 transition-opacity"
                                            muted
                                        />
                                    </div>
                                )}
                                
                                {/* Checkbox */}
                                {/* <div 
                                    className="absolute top-2 left-2"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleToggleSelect(index);
                                    }}
                                >
                                    <input 
                                        checked={selectedIndices.has(index)}
                                        onChange={() => handleToggleSelect(index)}
                                        className="asset-checkbox w-4 h-4 rounded border border-gray-300 bg-white text-[#8b3dff] focus:ring-0 transition-all cursor-pointer accent-[#8b3dff]" 
                                        type="checkbox"
                                        onClick={(e) => e.stopPropagation()}
                                    />
                                </div> */}

                                {/* Delete Button */}
                                {onRemoveMedia && (
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onRemoveMedia(index);
                                        }}
                                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity z-10 hover:bg-red-600"
                                        title="Xóa"
                                    >
                                        <X size={12} />
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

