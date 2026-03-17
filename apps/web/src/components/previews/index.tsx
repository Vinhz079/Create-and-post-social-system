import type { PlatformPreviewProps } from "./types";
import { FacebookPreview } from "./facebook-preview";
import { InstagramPreview } from "./instagram-preview";
import { ThreadsPreview } from "./threads-preview";
import { TwitterPreview } from "./twitter-preview";
import { YoutubePreview } from "./youtube-preview";
import { LinkedInPreview } from "./linkedin-preview";
import { TikTokPreview } from "./tiktok-preview";

export type PlatformType = "facebook" | "instagram" | "threads" | "twitter" | "youtube" | "linkedin" | "tiktok";

interface PlatformPreviewComponentProps extends PlatformPreviewProps {
    platform: PlatformType;
}

export function PlatformPreview({ platform, content, mediaItems, editable, onContentChange }: PlatformPreviewComponentProps) {
    switch (platform) {
        case "facebook":
            return <FacebookPreview content={content} mediaItems={mediaItems} editable={editable} onContentChange={onContentChange} />;
        case "instagram":
            return <InstagramPreview content={content} mediaItems={mediaItems} editable={editable} onContentChange={onContentChange} />;
        case "threads":
            return <ThreadsPreview content={content} mediaItems={mediaItems} editable={editable} onContentChange={onContentChange} />;
        case "twitter":
            return <TwitterPreview content={content} mediaItems={mediaItems} editable={editable} onContentChange={onContentChange} />;
        case "youtube":
            return <YoutubePreview content={content} mediaItems={mediaItems} editable={editable} onContentChange={onContentChange} />;
        case "linkedin":
            return <LinkedInPreview content={content} mediaItems={mediaItems} editable={editable} onContentChange={onContentChange} />;
        case "tiktok":
            return <TikTokPreview content={content} mediaItems={mediaItems} editable={editable} onContentChange={onContentChange} />;
        default:
            return null;
    }
}

// Export individual previews for direct use if needed
export { FacebookPreview } from "./facebook-preview";
export { InstagramPreview } from "./instagram-preview";
export { ThreadsPreview } from "./threads-preview";
export { TwitterPreview } from "./twitter-preview";
export { YoutubePreview } from "./youtube-preview";
export { LinkedInPreview } from "./linkedin-preview";
export { TikTokPreview } from "./tiktok-preview";
export type { PlatformPreviewProps } from "./types";

