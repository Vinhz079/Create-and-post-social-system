"use client";

import type { PlatformPreviewProps } from "./types";
import { useEditableContent } from "./use-editable-content";

export function YoutubePreview({ content, mediaItems, editable, onContentChange }: PlatformPreviewProps) {
    const { contentRef, handleCompositionStart, handleCompositionEnd, handleInput, handleBlur } = useEditableContent({
        content,
        onContentChange,
    });
    return (
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-[#0f0f0f] p-4 md:p-8">
            <div className="max-w-[640px] mx-auto w-full">
                {/* YouTube Post Preview */}
                <div className="bg-[#0f0f0f] rounded-lg overflow-hidden">
                    {/* Video Thumbnail/Player */}
                    {mediaItems.length > 0 && mediaItems[0].type === "video" ? (
                        <div className="relative w-full bg-black rounded-lg overflow-hidden mb-3" style={{ aspectRatio: "16/9" }}>
                            <video 
                                src={mediaItems[0].url}
                                controls
                                className="w-full h-full"
                            />
                        </div>
                    ) : mediaItems.length > 0 ? (
                        <div className="relative w-full bg-black rounded-lg overflow-hidden mb-3" style={{ aspectRatio: "16/9" }}>
                            <img
                                src={mediaItems[0].url}
                                alt="Video thumbnail"
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999'%3EImage%3C/text%3E%3C/svg%3E";
                                }}
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-16 h-16 bg-red-600 rounded-full flex items-center justify-center">
                                    <svg className="w-8 h-8 text-white ml-1" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M8 5v14l11-7z"/>
                                    </svg>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="relative w-full bg-black rounded-lg overflow-hidden mb-3 flex items-center justify-center" style={{ aspectRatio: "16/9", minHeight: "360px" }}>
                            <div className="text-white/50 text-sm">No video</div>
                        </div>
                    )}
                    
                    {/* Video Info */}
                    <div className="px-2">
                        <div className="flex items-start gap-3 mb-2">
                            <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-white font-bold shrink-0">
                                U
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="text-white font-semibold text-[14px] mb-1 line-clamp-2">Video Title</div>
                                <div className="text-[#aaaaaa] text-[12px] mb-2">
                                    Channel Name · 0 views · Just now
                                </div>
                                {editable ? (
                                    <div
                                        ref={contentRef}
                                        className="text-white text-[14px] leading-[1.4] whitespace-pre-wrap outline-none min-h-[20px] focus:ring-1 focus:ring-blue-500 rounded px-1 -mx-1"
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
                                    <div className="text-white text-[14px] leading-[1.4] whitespace-pre-wrap line-clamp-2" style={{ wordBreak: "keep-all", overflowWrap: "break-word" }}>
                                        {content || "Nội dung bài viết..."}
                                    </div>
                                )}
                            </div>
                        </div>
                        
                        {/* Actions */}
                        <div className="flex items-center gap-4 pt-2 border-t border-[#272727]">
                            <button className="flex items-center gap-2 text-white hover:text-[#aaaaaa] transition-colors">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                                </svg>
                                <span className="text-[13px]">0</span>
                            </button>
                            <button className="flex items-center gap-2 text-white hover:text-[#aaaaaa] transition-colors">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                                </svg>
                                <span className="text-[13px]">0</span>
                            </button>
                            <button className="flex items-center gap-2 text-white hover:text-[#aaaaaa] transition-colors">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                                </svg>
                                <span className="text-[13px]">Share</span>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

