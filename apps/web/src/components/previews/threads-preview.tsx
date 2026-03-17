"use client";

import type { PlatformPreviewProps } from "./types";
import { useEditableContent } from "./use-editable-content";

export function ThreadsPreview({ content, mediaItems, editable, onContentChange }: PlatformPreviewProps) {
    const { contentRef, handleCompositionStart, handleCompositionEnd, handleInput, handleBlur } = useEditableContent({
        content,
        onContentChange,
    });
    return (
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-white p-4 md:p-8">
            <div className="max-w-[600px] mx-auto w-full">
                {/* Threads Post Preview */}
                <div className="border-b border-[#dbdbdb] pb-4">
                    {/* Header */}
                    <div className="flex items-start gap-3 mb-3">
                        <div className="w-10 h-10 rounded-full bg-black flex items-center justify-center text-white font-bold shrink-0">
                            U
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="font-semibold text-[15px] text-[#000000] mb-1">username</div>
                            {editable ? (
                                <div
                                    ref={contentRef}
                                    className="text-[15px] text-[#000000] leading-[1.4] whitespace-pre-wrap outline-none min-h-[20px] focus:ring-1 focus:ring-blue-500 rounded px-1 -mx-1"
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
                                <div className="text-[15px] text-[#000000] leading-[1.4] whitespace-pre-wrap" style={{ wordBreak: "keep-all", overflowWrap: "break-word" }}>
                                    {content || "Nội dung bài viết..."}
                                </div>
                            )}
                            
                            {/* Media */}
                            {mediaItems.length > 0 && (
                                <div className="mt-3 rounded-lg overflow-hidden">
                                    {mediaItems[0].type === "video" ? (
                                        <video 
                                            src={mediaItems[0].url}
                                            controls
                                            className="w-full rounded-lg"
                                            style={{ maxHeight: "600px" }}
                                        />
                                    ) : mediaItems.length === 1 ? (
                                        <img 
                                            src={mediaItems[0].url} 
                                            alt="Post media"
                                            className="w-full object-cover rounded-lg"
                                            style={{ maxHeight: "600px" }}
                                            onError={(e) => {
                                                (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999'%3EImage%3C/text%3E%3C/svg%3E";
                                            }}
                                        />
                                    ) : mediaItems.length === 2 ? (
                                        <div className="grid grid-cols-2 gap-1">
                                            {mediaItems.map((item, index) => (
                                                <img
                                                    key={index}
                                                    src={item.url}
                                                    alt={`Post media ${index + 1}`}
                                                    className="w-full h-full object-cover rounded-lg"
                                                    style={{ aspectRatio: "1/1", maxHeight: "300px" }}
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999'%3EImage%3C/text%3E%3C/svg%3E";
                                                    }}
                                                />
                                            ))}
                                        </div>
                                    ) : mediaItems.length <= 4 ? (
                                        <div className="grid grid-cols-2 gap-1">
                                            {mediaItems.map((item, index) => (
                                                <img
                                                    key={index}
                                                    src={item.url}
                                                    alt={`Post media ${index + 1}`}
                                                    className="w-full h-full object-cover rounded-lg"
                                                    style={{ aspectRatio: "1/1", maxHeight: "300px" }}
                                                    onError={(e) => {
                                                        (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999'%3EImage%3C/text%3E%3C/svg%3E";
                                                    }}
                                                />
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-2 gap-1">
                                            {mediaItems.slice(0, 4).map((item, index) => (
                                                <div key={index} className="relative">
                                                    <img
                                                        src={item.url}
                                                        alt={`Post media ${index + 1}`}
                                                        className="w-full h-full object-cover rounded-lg"
                                                        style={{ aspectRatio: "1/1", maxHeight: "300px" }}
                                                        onError={(e) => {
                                                            (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999'%3EImage%3C/text%3E%3C/svg%3E";
                                                        }}
                                                    />
                                                    {index === 3 && mediaItems.length > 4 && (
                                                        <div className="absolute inset-0 bg-black/60 rounded-lg flex items-center justify-center">
                                                            <span className="text-white font-semibold text-lg">+{mediaItems.length - 4}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}
                            
                            {/* Actions */}
                            <div className="flex items-center gap-4 mt-3 text-[#737373]">
                                <button className="flex items-center gap-1.5 hover:text-[#000000] transition-colors">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                                    </svg>
                                    <span className="text-[13px]">0</span>
                                </button>
                                <button className="flex items-center gap-1.5 hover:text-[#000000] transition-colors">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                    </svg>
                                    <span className="text-[13px]">0</span>
                                </button>
                                <button className="hover:text-[#000000] transition-colors">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                    </svg>
                                </button>
                                <button className="hover:text-[#000000] transition-colors">
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                                    </svg>
                                </button>
                                <div className="flex-1"></div>
                                <div className="text-[13px] text-[#737373]">Just now</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

