"use client";

import type { PlatformPreviewProps } from "./types";
import { useEditableContent } from "./use-editable-content";

export function FacebookPreview({ content, mediaItems, editable, onContentChange }: PlatformPreviewProps) {
    const { contentRef, handleCompositionStart, handleCompositionEnd, handleInput, handleBlur } = useEditableContent({
        content,
        onContentChange,
    });
    return (
        <div className="flex-1 overflow-y-auto custom-scrollbar bg-[#f0f2f5] p-4 md:p-8">
            <div className="max-w-[500px] mx-auto w-full">
                {/* Facebook Post Preview */}
                <div className="bg-white rounded-lg shadow-sm border border-[#e4e6eb] overflow-hidden">
                    {/* Header */}
                    <div className="p-3 flex items-center gap-3 border-b border-[#e4e6eb]">
                        <div className="w-10 h-10 rounded-full bg-blue-500 flex items-center justify-center text-white font-bold">
                            U
                        </div>
                        <div className="flex-1">
                            <div className="font-semibold text-[15px] text-[#050505]">User Name</div>
                            <div className="text-[13px] text-[#65676b]">Just now</div>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="p-3">
                        {editable ? (
                            <div
                                ref={contentRef}
                                className="text-[15px] text-[#050505] leading-[1.38] whitespace-pre-wrap outline-none min-h-[20px] focus:ring-1 focus:ring-blue-500 rounded px-1 -mx-1"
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
                            <div className="text-[15px] text-[#050505] leading-[1.38] whitespace-pre-wrap" style={{ wordBreak: "keep-all", overflowWrap: "break-word" }}>
                                {content || "Nội dung bài viết..."}
                            </div>
                        )}
                    </div>

                    {/* Media */}
                    {mediaItems.length > 0 && (
                        <div className="border-t border-[#e4e6eb]">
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
                                        className="w-full h-full object-cover relative"
                                        style={{ aspectRatio: "1/1", maxHeight: "250px" }}
                                        onError={(e) => {
                                            (e.target as HTMLImageElement).src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='100' height='100'%3E%3Crect fill='%23ddd' width='100' height='100'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dy='.3em' fill='%23999'%3EImage%3C/text%3E%3C/svg%3E";
                                        }}
                                    />
                                </div>
                            ) : mediaItems.length === 4 ? (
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
                    <div className="px-3 py-2 border-t border-[#e4e6eb] flex items-center justify-around text-[#65676b] text-[15px]">

                        {/* Like */}
                        <button className="flex items-center gap-2 px-4 py-1.5 rounded hover:bg-[#f2f3f5] transition-colors">
                            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
                                <path d="M9 21h-5c-1.1 0-2-.9-2-2v-6c0-1.1.9-2 2-2h5v10zM22 11c0-.55-.45-1-1-1h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L14 3 7.59 9.41C7.22 9.78 7 10.3 7 10.83V19c0 1.1.9 2 2 2h7c.83 0 1.54-.5 1.84-1.22l2.02-4.72c.09-.23.14-.47.14-.72v-3z" />
                            </svg>
                            <span>Like</span>
                        </button>

                        {/* Comment */}
                        <button className="flex items-center gap-2 px-4 py-1.5 rounded hover:bg-[#f2f3f5] transition-colors">
                            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
                                <path d="M12 3c-4.97 0-9 3.58-9 8 0 2.38 1.17 4.5 3.04 5.94L5 21l4.15-2.49c.9.25 1.86.39 2.85.39 4.97 0 9-3.58 9-8s-4.03-8-9-8z" />
                            </svg>
                            <span>Comment</span>
                        </button>

                        {/* Share */}
                        <button className="flex items-center gap-2 px-4 py-1.5 rounded hover:bg-[#f2f3f5] transition-colors">
                            <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
                                <path d="M16.5 8.5L14.7 10.3l2.3 2.3H10c-2.76 0-5 2.24-5 5v1h2v-1c0-1.65 1.35-3 3-3h7l-2.3 2.3 1.8 1.8L22 12l-5.5-5.5z" />
                            </svg>
                            <span>Share</span>
                        </button>

                    </div>

                </div>
            </div>
        </div>
    );
}

