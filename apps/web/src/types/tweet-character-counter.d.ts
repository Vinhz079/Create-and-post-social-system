declare module '@drunkencure/tweet-character-counter' {
    interface TweetResult {
      weightedLength: number;
      valid: boolean;
      remaining?: number;
      tweetLength?: number;
      // Thêm field khác nếu bạn dùng (urls, mentions, v.v.) – optional
    }
  
    interface Config {
      maxTweetLength?: number;
      reservedLength?: number;
      // Các option khác nếu cần
    }
  
    interface TweetCharacterCounter {
      /**
       * Đếm số ký tự weighted length của tweet
       * @param text - Nội dung tweet
       * @returns Số ký tự weighted length
       */
      count(text: string): number;
      
      /**
       * Kiểm tra xem tweet có hợp lệ về độ dài không
       * @param text - Nội dung tweet
       * @returns true nếu độ dài hợp lệ (<= max, mặc định 280)
       */
      isValidLength(text: string): boolean;
      
      /**
       * Cấu hình options cho counter
       * @param options - Các tùy chọn cấu hình
       */
      configure(options: Config): void;
    }
  
    const tcc: TweetCharacterCounter;
    export default tcc;
  }