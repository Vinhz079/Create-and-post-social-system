# Hướng dẫn Debug Lỗi Fetch Failed

## Các bước kiểm tra

### 1. Kiểm tra Environment Variables

Đảm bảo bạn đã thêm các biến môi trường vào file `.env.local` trong thư mục `apps/web/`:

```env
LATE_API_KEY=your_api_key_here
LATE_PROFILE_ID=your_profile_id_here
NEXT_PUBLIC_LATE_API_BASE=https://getlate.dev
```

**Lưu ý quan trọng**: 
- Base URL đúng là `https://getlate.dev` (KHÔNG phải `https://api.getlate.dev`)
- API endpoints có format: `https://getlate.dev/api/v1/...`

**Lưu ý**: Sau khi thêm/sửa `.env.local`, bạn cần **restart dev server** để áp dụng thay đổi.

### 2. Kiểm tra Console Logs

Mở browser console (F12) và kiểm tra:
- Network tab: Xem request đến `/api/late/accounts` có được gửi không
- Console tab: Xem có error messages chi tiết không

### 3. Kiểm tra Server Logs

Kiểm tra terminal nơi chạy `npm run dev` để xem:
- Có log "Fetching accounts from: ..." không?
- Có error về missing environment variables không?
- Có error từ Late API không?

### 4. Test API Route trực tiếp

Mở browser và truy cập:
```
http://localhost:3001/api/late/accounts
```

Nếu thấy error JSON, đó là lỗi từ server. Nếu thấy "fetch failed", có thể là:
- Dev server chưa chạy
- Port không đúng (kiểm tra port trong `package.json`)
- CORS issue (hiếm với Next.js API routes)

### 5. Kiểm tra Late API Credentials

Đảm bảo:
- `LATE_API_KEY` là valid và chưa hết hạn
- `LATE_PROFILE_ID` đúng với profile của bạn
- API key có quyền truy cập endpoint `/v1/accounts`

### 6. Test với cURL (nếu cần)

Nếu muốn test trực tiếp Late API:

```bash
curl -X GET "https://getlate.dev/api/v1/accounts?profileId=YOUR_PROFILE_ID" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json"
```

## Các lỗi thường gặp

### "LATE_API_KEY and LATE_PROFILE_ID must be set"
- **Nguyên nhân**: Environment variables chưa được set hoặc chưa restart server
- **Giải pháp**: Thêm vào `.env.local` và restart dev server

### "Request timeout"
- **Nguyên nhân**: Late API không phản hồi trong 30 giây
- **Giải pháp**: Kiểm tra kết nối mạng, hoặc Late API có thể đang bảo trì

### "Không thể kết nối đến Late API"
- **Nguyên nhân**: Network error hoặc Late API không accessible
- **Giải pháp**: Kiểm tra internet connection và URL API base

### "401 Unauthorized" hoặc "403 Forbidden"
- **Nguyên nhân**: API key không hợp lệ hoặc không có quyền
- **Giải pháp**: Kiểm tra lại API key và profile ID

## Debug Mode

Để xem chi tiết hơn, kiểm tra console logs trong:
- Browser DevTools Console
- Server terminal output

Code đã được cập nhật để log chi tiết các errors để dễ debug hơn.

