export interface MediaItem {
    type: "image" | "video";
    url: string;
}

export interface PlatformPreviewProps {
    content: string;
    mediaItems: MediaItem[];
    editable?: boolean;
    onContentChange?: (content: string) => void;
}

