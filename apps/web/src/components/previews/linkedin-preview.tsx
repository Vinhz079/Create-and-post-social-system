"use client";

import type { PlatformPreviewProps } from "./types";
import { useEditableContent } from "./use-editable-content";

export function LinkedInPreview({ content, mediaItems, editable, onContentChange }: PlatformPreviewProps) {
    const { contentRef, handleCompositionStart, handleCompositionEnd, handleInput, handleBlur } = useEditableContent({
        content,
        onContentChange,
    });
    return (
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-[#f3f2ef] p-4 md:p-8">
            <div className="max-w-[552px] mx-auto w-full">
                {/* LinkedIn Post Preview */}
                <div className="bg-white rounded-lg border border-[#e0e0e0] overflow-hidden shadow-sm">
                    {/* Header */}
                    <div className="p-3 flex items-start gap-3 border-b border-[#e0e0e0]">
                        <div className="w-12 h-12 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold shrink-0">
                            U
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                                <div className="font-semibold text-[14px] text-[#000000]">User Name</div>
                                <div className="text-[12px] text-[#666666]">·</div>
                                <div className="text-[12px] text-[#666666]">1st</div>
                            </div>
                            <div className="text-[12px] text-[#666666] mb-2">Software Engineer</div>
                            <div className="text-[12px] text-[#666666]">Just now</div>
                        </div>
                    </div>
                    
                    {/* Content */}
                    <div className="p-3">
                        {editable ? (
                            <div
                                ref={contentRef}
                                className="text-[14px] text-[#000000] leading-[1.4] whitespace-pre-wrap outline-none min-h-[20px] focus:ring-1 focus:ring-blue-500 rounded px-1 -mx-1"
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
                            <div className="text-[14px] text-[#000000] leading-[1.4] whitespace-pre-wrap" style={{ wordBreak: "keep-all", overflowWrap: "break-word" }}>
                                {content || "Nội dung bài viết..."}
                            </div>
                        )}
                    </div>
                    
                    {/* Media */}
                    {mediaItems.length > 0 && (
                        <div className="border-t border-[#e0e0e0]">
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
                                            style={{ aspectRatio: "1/1", maxHeight: "276px" }}
                                            onError={(e) => {
                                                (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999'%3EImage%3C/text%3E%3C/svg%3E";
                                            }}
                                        />
                                    ))}
                                </div>
                            ) : (
                                <div className="grid grid-cols-2 gap-0.5">
                                    {mediaItems.slice(0, 4).map((item, index) => (
                                        <div key={index} className="relative">
                                            <img
                                                src={item.url}
                                                alt={`Post media ${index + 1}`}
                                                className="w-full h-full object-cover"
                                                style={{ aspectRatio: "1/1", maxHeight: "276px" }}
                                                onError={(e) => {
                                                    (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999'%3EImage%3C/text%3E%3C/svg%3E";
                                                }}
                                            />
                                            {index === 3 && mediaItems.length > 4 && (
                                                <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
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
                    <div className="px-3 py-2 border-t border-[#e0e0e0] flex items-center justify-around text-[#666666] text-[14px]">
                        <button className="flex items-center gap-2 px-4 py-1.5 rounded hover:bg-[#f3f2ef] transition-colors">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                            </svg>
                            Like
                        </button>
                        <button className="flex items-center gap-2 px-4 py-1.5 rounded hover:bg-[#f3f2ef] transition-colors">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                            </svg>
                            Comment
                        </button>
                        <button className="flex items-center gap-2 px-4 py-1.5 rounded hover:bg-[#f3f2ef] transition-colors">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                            </svg>
                            Share
                        </button>
                        <button className="flex items-center gap-2 px-4 py-1.5 rounded hover:bg-[#f3f2ef] transition-colors">
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
                            </svg>
                            Send
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}

