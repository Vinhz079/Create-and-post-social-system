"use client";

import type { PlatformPreviewProps } from "./types";
import { useEditableContent } from "./use-editable-content";

export function TwitterPreview({ content, mediaItems, editable, onContentChange }: PlatformPreviewProps) {
    const { contentRef, handleCompositionStart, handleCompositionEnd, handleInput, handleBlur } = useEditableContent({
        content,
        onContentChange,
    });
    return (
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-white p-4 md:p-8">
            <div className="max-w-[600px] mx-auto w-full">
                {/* X (Twitter) Post Preview */}
                <div className="bg-white border border-[#e1e8ed] rounded-2xl overflow-hidden">
                    {/* Header */}
                    <div className="p-4 flex items-start gap-3 border-b border-[#e1e8ed]">
                        <div className="w-12 h-12 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold shrink-0">
                            U
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                                <div className="font-bold text-[15px] text-[#0f1419]">User Name</div>
                                <div className="text-[15px] text-[#536471]">@username</div>
                                <div className="text-[15px] text-[#536471]">·</div>
                                <div className="text-[15px] text-[#536471]">Just now</div>
                            </div>
                            {editable ? (
                                <div
                                    ref={contentRef}
                                    className="text-[15px] text-[#0f1419] leading-[1.4] whitespace-pre-wrap outline-none min-h-[20px] focus:ring-1 focus:ring-blue-500 rounded px-1 -mx-1"
                                    contentEditable
                                    suppressContentEditableWarning
                                    onCompositionStart={handleCompositionStart}
                                    onCompositionEnd={handleCompositionEnd}
                                    onInput={handleInput}
                                    onBlur={handleBlur}
                                    style={{
                                        wordBreak: "keep-all",
                                        overflowWrap: "break-word",
                                        wordWrap: "break-word"
                                    }}
                                />
                            ) : (
                                <div className="text-[15px] text-[#0f1419] leading-[1.4] whitespace-pre-wrap" style={{ wordBreak: "keep-all", overflowWrap: "break-word" }}>
                                    {content || "Nội dung bài viết..."}
                                </div>
                            )}
                            
                            {/* Media */}
                            {mediaItems.length > 0 && (
                                <div className="mt-3 rounded-2xl overflow-hidden border border-[#e1e8ed]">
                                    {mediaItems[0].type === "video" ? (
                                        <video 
                                            src={mediaItems[0].url}
                                            controls
                                            className="w-full"
                                            style={{ maxHeight: "500px" }}
                                        />
                                    ) : mediaItems.length === 1 ? (
                                        <img 
                                            src={mediaItems[0].url} 
                                            alt="Post media"
                                            className="w-full object-cover"
                                            style={{ maxHeight: "500px" }}
                                            onError={(e) => {
                                                (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999'%3EImage%3C/text%3E%3C/svg%3E";
                                            }}
                                        />
                                    ) : mediaItems.length === 2 ? (
                                        <div className="grid grid-cols-2 gap-0.5">
                                            {mediaItems.map((item, index) => (
                                                <img
                                                    key={index}
                                                    src={item.url}
                                                    alt={`Post media ${index + 1}`}
                                                    className="w-full h-full object-cover"
                                                    style={{ aspectRatio: "1/1", maxHeight: "250px" }}
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999'%3EImage%3C/text%3E%3C/svg%3E";
                                                    }}
                                                />
                                            ))}
                                        </div>
                                    ) : mediaItems.length === 3 ? (
                                        <div className="grid grid-cols-2 gap-0.5">
                                            <img
                                                src={mediaItems[0].url}
                                                alt="Post media 1"
                                                className="w-full h-full object-cover row-span-2"
                                                style={{ aspectRatio: "1/1", maxHeight: "500px" }}
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999'%3EImage%3C/text%3E%3C/svg%3E";
                                                }}
                                            />
                                            <img
                                                src={mediaItems[1].url}
                                                alt="Post media 2"
                                                className="w-full h-full object-cover"
                                                style={{ aspectRatio: "1/1", maxHeight: "250px" }}
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999'%3EImage%3C/text%3E%3C/svg%3E";
                                                }}
                                            />
                                            <img
                                                src={mediaItems[2].url}
                                                alt="Post media 3"
                                                className="w-full h-full object-cover"
                                                style={{ aspectRatio: "1/1", maxHeight: "250px" }}
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999'%3EImage%3C/text%3E%3C/svg%3E";
                                                }}
                                            />
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-2 gap-0.5">
                                            {mediaItems.slice(0, 4).map((item, index) => (
                                                <div key={index} className="relative">
                                                    <img
                                                        src={item.url}
                                                        alt={`Post media ${index + 1}`}
                                                        className="w-full h-full object-cover"
                                                        style={{ aspectRatio: "1/1", maxHeight: "250px" }}
                                                        onError={(e) => {
                                                            (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999'%3EImage%3C/text%3E%3C/svg%3E";
                                                        }}
                                                    />
                                                    {index === 3 && mediaItems.length > 4 && (
                                                        <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                                                            <span className="text-white font-semibold text-xl">+{mediaItems.length - 4}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                            
                            {/* Actions */}
                            <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#e1e8ed] text-[#536471]">
                                <button className="flex items-center gap-2 hover:text-blue-500 transition-colors group">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                    </svg>
                                    <span className="text-[13px]">0</span>
                                </button>
                                <button className="flex items-center gap-2 hover:text-green-500 transition-colors group">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                    <span className="text-[13px]">0</span>
                                </button>
                                <button className="flex items-center gap-2 hover:text-red-500 transition-colors group">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                    </svg>
                                    <span className="text-[13px]">0</span>
                                </button>
                                <button className="flex items-center gap-2 hover:text-blue-500 transition-colors group">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

