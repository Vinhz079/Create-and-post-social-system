# Hướng dẫn tích hợp Late API

## Cấu hình môi trường

Thêm các biến môi trường sau vào file `.env.local`:

```env
LATE_API_KEY=your_api_key_here
LATE_PROFILE_ID=your_profile_id_here
NEXT_PUBLIC_LATE_API_BASE=https://getlate.dev
```

**Lưu ý quan trọng**: 
- Base URL đúng là `https://getlate.dev` (không phải `https://api.getlate.dev`)
- API endpoints có format: `https://getlate.dev/api/v1/...`

## Cách sử dụng

### 1. Component PostComposer

Component `PostComposer` đã được tạo tại `apps/web/src/components/post-composer.tsx`.

Để sử dụng trong trang của bạn:

```tsx
import { PostComposer } from "@/components/post-composer";

export default function MyPage() {
  return (
    <div className="container mx-auto py-8">
      <PostComposer />
    </div>
  );
}
```

### 2. Trang demo

Đã tạo trang demo tại `/post-composer` để test component.

### 3. Tính năng

- ✅ Form nhập nội dung với textarea
- ✅ Input tiêu đề (tùy chọn)
- ✅ Upload media (ảnh/video) bằng URL
- ✅ Checkbox "Đăng ngay" hoặc datetime picker để lên lịch
- ✅ Modal chọn nền tảng với multi-select
- ✅ Tự động fetch danh sách accounts từ Late API
- ✅ Nút kết nối platform nếu chưa có account
- ✅ Callback handler tại `/connect-callback`
- ✅ Lưu response JSON vào `public/save/` sau khi đăng thành công

### 4. API Routes

Các API routes đã được tạo:

- `GET /api/late/accounts` - Lấy danh sách accounts
- `GET /api/late/connect/[platform]` - Kết nối platform mới
- `POST /api/late/posts` - Tạo post mới

### 5. Callback Route

Route `/connect-callback` xử lý OAuth redirect từ các platform và tự động redirect về trang post composer.

## Lưu ý

- Response JSON sẽ được lưu vào `public/save/post_{postId}_{timestamp}.json`
- Timezone mặc định: `Asia/Ho_Chi_Minh`
- Component sử dụng Sonner để hiển thị toast notifications

