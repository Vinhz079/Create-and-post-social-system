Cách thực hiện: Dùng một lần gọi duy nhất endpoint POST https://getlate.dev/api/v1/posts (hoặc qua SDK tương đương), trong đó:

content là nội dung mặc định (có thể bỏ qua nếu tất cả platform đều có customContent).
Trong mảng platforms, với mỗi platform bạn thêm trường "customContent" để ghi đè nội dung riêng (text, caption, description…).
Có thể kết hợp customMedia (media riêng) và platformSpecificData (cài đặt riêng như title YouTube, thread Twitter, firstComment…).

Late sẽ tự động xử lý: 1 Post object duy nhất → chỉ trừ 1 quota, dù customize 100% cho 13 platform.
1. Ví dụ đầy đủ bằng cURL (dễ copy-paste nhất)
Bashcurl -X POST https://getlate.dev/api/v1/posts \
  -H "Authorization: Bearer YOUR_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "content": "Nội dung mặc định (dùng cho platform không override)",
    "mediaItems": [
      { "type": "image", "url": "https://example.com/image.jpg" }
    ],
    "platforms": [
      {
        "platform": "twitter",
        "accountId": "acc_twitter_123",
        "customContent": "🚀 Siêu ngắn cho X: Chỉ 1 câu + hashtag #LateAPI #Dev",
        "platformSpecificData": {
          "threadItems": [ ... ]   // nếu muốn thread
        }
      },
      {
        "platform": "linkedin",
        "accountId": "acc_linkedin_456",
        "customContent": "Phiên bản dài, chuyên nghiệp cho LinkedIn:\n\nChi tiết + link + mention @team...",
        "platformSpecificData": {
          "firstComment": "Bạn nghĩ sao về API này?",
          "disableLinkPreview": false
        }
      },
      {
        "platform": "instagram",
        "accountId": "acc_ig_789",
        "customContent": "Visual-first cho IG: Caption hấp dẫn + emoji + call-to-action",
        "customMedia": [          // media riêng (tỉ lệ vuông)
          { "type": "image", "url": "https://example.com/square-ig.jpg" }
        ],
        "platformSpecificData": {
          "firstComment": "Link in bio 👇",
          "userTags": [ ... ]
        }
      },
      {
        "platform": "youtube",
        "accountId": "acc_yt_000",
        "customContent": "Mô tả video dài + timestamp + link",   // thường là description
        "platformSpecificData": {
          "title": "Tiêu đề riêng cho YouTube",
          "visibility": "public",
          "tags": ["api", "social-media"]
        }
      }
      // thêm bao nhiêu platform cũng được
    ],
    "publishNow": true          // hoặc "scheduledFor": "2026-03-07T10:00:00Z"
  }'
dựa vào phần trên chỉnh phần đăng bài qua API late để đăng nội dung khác nhau cho mỗi nền tảng nhưng chỉ gọi 1 lần API của late cho hợp lí