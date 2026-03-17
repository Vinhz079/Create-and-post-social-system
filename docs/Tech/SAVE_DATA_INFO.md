# Thông tin về chức năng lưu dữ liệu Late API

## Vị trí lưu file

Tất cả dữ liệu được lưu vào folder: `apps/web/public/save/`

Folder này sẽ được tạo tự động nếu chưa tồn tại.

## Các loại file được lưu

### 1. Khi đăng bài thành công

**Tên file**: `post_{postId}_{timestamp}.json`

**Ví dụ**: `post_507f1f77bcf86cd799439011_2024-01-15T10-30-45-123Z.json`

**Nội dung**:
```json
{
  "postId": "507f1f77bcf86cd799439011",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "response": {
    "_id": "507f1f77bcf86cd799439011",
    "content": "...",
    "platforms": [...],
    "createdAt": "...",
    ...
  }
}
```

### 2. Khi kết nối platform (từ connect route)

**Tên file**: `connect_{platform}_{accountId}_{timestamp}.json`

**Ví dụ**: `connect_facebook_507f1f77bcf86cd799439012_2024-01-15T10-30-45-123Z.json`

**Nội dung**:
```json
{
  "platform": "facebook",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "response": {
    "authUrl": "https://...",
    ...
  }
}
```

### 3. Khi OAuth callback thành công (account mới được tạo)

**Tên file**: `account_{platform}_{accountId}_{timestamp}.json`

**Ví dụ**: `account_facebook_507f1f77bcf86cd799439013_2024-01-15T10-30-45-123Z.json`

**Nội dung**:
```json
{
  "platform": "facebook",
  "accountId": "507f1f77bcf86cd799439013",
  "timestamp": "2024-01-15T10:30:45.123Z",
  "response": {
    "_id": "507f1f77bcf86cd799439013",
    "platform": "facebook",
    "username": "...",
    "displayName": "...",
    "profileId": {...},
    ...
  }
}
```

## Cách kiểm tra

1. Sau khi đăng bài hoặc kết nối platform thành công
2. Kiểm tra folder `apps/web/public/save/`
3. Xem các file JSON đã được tạo

## Lưu ý

- Nếu việc lưu file thất bại, request vẫn sẽ thành công (không throw error)
- Lỗi lưu file sẽ được log ra console để debug
- Tất cả file được lưu dưới dạng JSON với format đẹp (indented)

## Debug

Nếu không thấy file được lưu, kiểm tra:
1. Console logs trong terminal (server-side)
2. Quyền ghi file trong folder `public/save/`
3. Disk space còn trống

