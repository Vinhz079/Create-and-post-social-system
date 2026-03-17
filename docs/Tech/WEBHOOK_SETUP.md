# Hướng dẫn Setup Webhook với Late API

## Tổng quan

Hệ thống đã được tích hợp webhook để nhận thông báo từ Late API khi account được kết nối thành công. Khi webhook nhận được event `account.connected`, frontend sẽ tự động redirect về trang `/post-manual`.

## Các thành phần đã tạo

1. **Webhook Endpoint**: `/api/webhook/late` - Nhận event từ Late API
2. **Connection Status API**: `/api/late/connection-status` - Check trạng thái kết nối (dùng cho polling)
3. **Connect Callback Page**: Đã được cập nhật để poll webhook events và redirect khi thành công

## Bước 1: Tạo Webhook trên Late API

Chạy lệnh sau để tạo webhook (chỉ cần làm 1 lần):

```bash
curl -X POST "https://getlate.dev/api/v1/webhooks/settings" \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "My App Webhook",
    "url": "https://yourapp.com/api/webhook/late",
    "secret": "your-secret-key-123",
    "events": ["account.connected"],
    "isActive": true
  }'
```

**Lưu ý:**
- Thay `YOUR_API_KEY` bằng API key của bạn
- Thay `https://yourapp.com` bằng URL production của bạn (ví dụ: `https://localhost:3001` cho dev)
- Thay `your-secret-key-123` bằng một secret key bất kỳ (dùng để verify signature)
- Max 10 webhooks/user

**Response sẽ trả về `_id` của webhook nếu thành công.**

## Bước 2: Cấu hình Environment Variables

Thêm vào file `.env` hoặc `.env.local`:

```env
LATE_WEBHOOK_SECRET=your-secret-key-123
```

Secret này phải khớp với secret bạn đã đặt khi tạo webhook.

## Bước 3: Cách hoạt động

### Flow khi user kết nối nền tảng:

1. User click "Kết nối" → Redirect đến OAuth page của platform
2. User authorize → Redirect về `/connect-callback` với `code` parameter
3. Frontend gọi `/api/late/callback` để xử lý OAuth code
4. **Đồng thời**, frontend bắt đầu **polling** `/api/late/connection-status` mỗi 1 giây
5. Late API gửi webhook event `account.connected` đến `/api/webhook/late`
6. Webhook endpoint lưu event vào memory store
7. Khi polling phát hiện event → Frontend redirect về `/post-manual`

### Fallback mechanism:

- Nếu callback API trả về success ngay lập tức → Redirect ngay (không cần đợi webhook)
- Nếu callback API fail hoặc không có `code` → Poll webhook events trong 30 giây
- Nếu sau 30 giây vẫn không có webhook → Hiển thị lỗi

## Testing

### Test webhook locally với ngrok:

1. Cài đặt ngrok: `npm install -g ngrok` hoặc download từ https://ngrok.com
2. Chạy ngrok: `ngrok http 3001`
3. Copy URL public (ví dụ: `https://abc123.ngrok.io`)
4. Tạo webhook với URL: `https://abc123.ngrok.io/api/webhook/late`
5. Test kết nối platform và xem webhook có nhận được event không

### Kiểm tra webhook events:

```bash
# GET webhook events (for debugging)
curl "http://localhost:3001/api/webhook/late?profileId=YOUR_PROFILE_ID&platform=facebook"
```

## Troubleshooting

### Webhook không nhận được event:

1. Kiểm tra webhook URL có đúng không (phải là public URL, không phải localhost)
2. Kiểm tra webhook có `isActive: true` không
3. Kiểm tra logs trong console để xem có request đến `/api/webhook/late` không
4. Kiểm tra signature verification (nếu có secret)

### Frontend không redirect:

1. Kiểm tra console logs để xem polling có chạy không
2. Kiểm tra `/api/late/connection-status` có trả về `connected: true` không
3. Kiểm tra webhook events có được lưu vào memory store không (events tự động cleanup sau 5 phút)

### Signature verification failed:

- Đảm bảo `LATE_WEBHOOK_SECRET` trong `.env` khớp với secret khi tạo webhook
- Late API sẽ gửi signature trong header `x-late-signature` (HMAC-SHA256)

## Production Notes

- **In-memory store**: Hiện tại webhook events được lưu trong memory, sẽ mất khi server restart. Để production, nên dùng Redis hoặc database.
- **Cleanup**: Events tự động cleanup sau 5 phút
- **Polling timeout**: Frontend sẽ poll tối đa 30 giây
- **Error handling**: Webhook endpoint luôn trả về 200 để tránh Late API retry (trừ khi signature invalid)

