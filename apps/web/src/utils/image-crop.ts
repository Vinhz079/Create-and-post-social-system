export const INSTAGRAM_MIN_RATIO = 4 / 5; // 0.8
export const INSTAGRAM_MAX_RATIO = 1.91;

export interface InstagramCropResult {
  blob: Blob;
  url: string;
  originalWidth: number;
  originalHeight: number;
  targetWidth: number;
  targetHeight: number;
  targetRatio: number;
  didCrop: boolean;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(blob);
  });
}

/**
 * Crop ảnh về tỉ lệ phù hợp với Instagram nhưng KHÔNG chỉnh sửa file gốc.
 * - Nếu tỉ lệ gốc đã nằm trong khoảng [4/5, 1.91] -> không crop, trả về bản sao của ảnh gốc.
 * - Nếu ngoài khoảng -> crop vào giữa ảnh để đạt tỉ lệ gần nhất trong khoảng.
 *
 * Hàm này chỉ dùng trên client (trình duyệt).
 */
export async function cropImageForInstagram(file: File): Promise<InstagramCropResult> {
  // Tạo URL tạm cho ảnh
  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await loadImage(objectUrl);
    const originalWidth = img.naturalWidth || img.width;
    const originalHeight = img.naturalHeight || img.height;

    if (!originalWidth || !originalHeight) {
      throw new Error("Không thể đọc kích thước ảnh");
    }

    const ratio = originalWidth / originalHeight;
    let targetRatio = ratio;

    if (ratio < INSTAGRAM_MIN_RATIO) {
      targetRatio = INSTAGRAM_MIN_RATIO;
    } else if (ratio > INSTAGRAM_MAX_RATIO) {
      targetRatio = INSTAGRAM_MAX_RATIO;
    }

    // Nếu không cần crop, trả về bản sao của ảnh gốc
    if (targetRatio === ratio) {
      const url = await fileToDataUrl(file);
      return {
        blob: file,
        url,
        originalWidth,
        originalHeight,
        targetWidth: originalWidth,
        targetHeight: originalHeight,
        targetRatio,
        didCrop: false,
      };
    }

    // Tính toán vùng crop
    let sx = 0;
    let sy = 0;
    let sWidth = originalWidth;
    let sHeight = originalHeight;
    let targetWidth = originalWidth;
    let targetHeight = originalHeight;

    if (ratio > targetRatio) {
      // Ảnh quá ngang -> cắt hai bên
      targetWidth = Math.floor(originalHeight * targetRatio);
      targetHeight = originalHeight;
      sx = Math.floor((originalWidth - targetWidth) / 2);
      sWidth = targetWidth;
      sHeight = originalHeight;
    } else {
      // Ảnh quá dọc -> cắt trên/dưới
      targetHeight = Math.floor(originalWidth / targetRatio);
      targetWidth = originalWidth;
      sy = Math.floor((originalHeight - targetHeight) / 2);
      sWidth = originalWidth;
      sHeight = targetHeight;
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      throw new Error("Trình duyệt không hỗ trợ canvas");
    }

    ctx.drawImage(
      img,
      sx,
      sy,
      sWidth,
      sHeight,
      0,
      0,
      targetWidth,
      targetHeight
    );

    const blob: Blob = await new Promise((resolve, reject) => {
      canvas.toBlob(
        (result) => {
          if (result) {
            resolve(result);
          } else {
            reject(new Error("Không thể tạo blob từ canvas"));
          }
        },
        file.type || "image/jpeg",
        0.95
      );
    });

    const url = await blobToDataUrl(blob);

    return {
      blob,
      url,
      originalWidth,
      originalHeight,
      targetWidth,
      targetHeight,
      targetRatio,
      didCrop: true,
    };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}


