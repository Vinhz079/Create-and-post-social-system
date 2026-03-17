import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    try {
        const { searchParams } = new URL(request.url);
        const imageUrl = searchParams.get("url");

        if (!imageUrl) {
            return NextResponse.json({ error: "Missing url parameter" }, { status: 400 });
        }

        const res = await fetch(imageUrl);

        if (!res.ok) {
            return NextResponse.json(
                { error: `Failed to fetch image: ${res.status} ${res.statusText}` },
                { status: res.status }
            );
        }

        const contentType = res.headers.get("Content-Type") || "image/jpeg";
        const arrayBuffer = await res.arrayBuffer();

        // Trả về file thô để client tạo Blob/File
        return new NextResponse(arrayBuffer, {
            headers: {
                "Content-Type": contentType,
                "Cache-Control": "public, max-age=86400",
            },
        });
    } catch (error) {
        console.error("Error in image proxy:", error);
        return NextResponse.json(
            { error: error instanceof Error ? error.message : "Failed to proxy image" },
            { status: 500 }
        );
    }
}
