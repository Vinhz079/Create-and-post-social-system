import { useRef, useEffect } from "react";

interface UseEditableContentProps {
    content: string;
    onContentChange?: (content: string) => void;
}

/**
 * Custom hook to handle editable content in preview components
 * Manages content initialization and updates without causing cursor jumps
 * @template T - The HTML element type (defaults to HTMLDivElement)
 * 
 * IMPORTANT: Only sets innerText once on mount. Never updates from props after that.
 * This prevents cursor position from jumping to the beginning.
 */
export function useEditableContent<T extends HTMLElement = HTMLDivElement>({ content, onContentChange }: UseEditableContentProps) {
    const contentRef = useRef<T>(null);
    const isComposingRef = useRef(false);
    const isInitializedRef = useRef(false);

    // Initialize content on mount ONLY - never update from props after mount
    // This is the key to preventing cursor jumps
    useEffect(() => {
        if (contentRef.current && !isInitializedRef.current) {
            contentRef.current.innerText = content || "";
            isInitializedRef.current = true;
        }
    }, []);

    const handleCompositionStart = () => {
        isComposingRef.current = true;
    };

    const handleCompositionEnd = (e: React.CompositionEvent<T>) => {
        isComposingRef.current = false;
        const newContent = e.currentTarget.innerText || "";
        onContentChange?.(newContent);
    };

    const handleInput = (e: React.FormEvent<T>) => {
        // Ignore input events during composition (IME input like Vietnamese)
        if (isComposingRef.current) return;
        const newContent = e.currentTarget.innerText || "";
        onContentChange?.(newContent);
    };

    const handleBlur = (e: React.FocusEvent<T>) => {
        const newContent = e.currentTarget.innerText || "";
        onContentChange?.(newContent);
    };

    return {
        contentRef,
        handleCompositionStart,
        handleCompositionEnd,
        handleInput,
        handleBlur,
    };
}

