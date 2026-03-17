"use client";

import Header from "@/components/header";
import Footer from "@/components/footer";

export default function PricingPage() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground font-sans">
      <Header />
      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-[1200px] mx-auto px-6 py-16 md:py-24 text-center">
          <div className="inline-block px-4 py-1.5 mb-6 rounded-full bg-[#8b3dff] text-white text-xs font-bold uppercase tracking-[0.22em]">
            Lựa chọn của bạn
          </div>
          <h1 className="text-foreground text-4xl md:text-5xl lg:text-6xl font-bold  mb-6 tracking-tight">
            Chọn gói dịch vụ phù hợp
          </h1>
          <p className="max-w-2xl mx-auto text-muted-foreground text-lg md:text-xl leading-relaxed">
            Tối ưu hóa sự hiện diện của bạn trên mạng xã hội với các công cụ
            chuyên nghiệp và báo cáo chi tiết.
          </p>
        </section>

        {/* Pricing Cards Grid */}
        <section className="max-w-[1200px] mx-auto px-6 pb-24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Free Plan */}
            <div className="flex flex-col p-8 bg-card text-card-foreground rounded-xl border border-slate-200 dark:border-slate-800 hover:shadow-xl transition-shadow">
              <div className="mb-8">
                <h3 className="text-lg font-bold mb-4">Miễn phí</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black">0đ</span>
                  <span className="text-sm text-muted-foreground">/tháng</span>
                </div>
                <p className="mt-4 text-sm text-muted-foreground">
                  Dành cho cá nhân mới bắt đầu quản lý mạng xã hội.
                </p>
              </div>
              <div className="flex-1 space-y-4 mb-10 text-sm">
                <FeatureItem label="Quản lý 1 tài khoản" />
                <FeatureItem label="Lên lịch 10 bài viết" />
                <FeatureItem label="Báo cáo cơ bản hàng tuần" />
                <FeatureItem
                  label="Phân tích chuyên sâu"
                  disabled
                />
              </div>
              <button className="w-full py-4 rounded-xl border-2 border-[#8b3dff] text-[#8b3dff] dark:border-[#8b3dff] dark:text-[#8b3dff] text-sm font-black hover:bg-[#8b3dff] hover:text-white dark:hover:bg-[#8b3dff] dark:hover:text-white transition-all">
                Bắt đầu ngay
              </button>
            </div>

            {/* Professional Plan (Featured) */}
            <div className="relative flex flex-col p-8 bg-card text-card-foreground rounded-xl border-2 border-[#8b3dff] shadow-2xl scale-105 z-10">
              <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-[#8b3dff] text-white text-[10px] font-bold  uppercase tracking-[0.26em] px-4 py-1.5 rounded-full">
                Phổ biến nhất
              </div>
              <div className="mb-8">
                <h3 className="text-lg font-bold mb-4">Chuyên nghiệp</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-black">499.000đ</span>
                  <span className="text-sm text-muted-foreground">/tháng</span>
                </div>
                <p className="mt-4 text-sm text-muted-foreground">
                  Giải pháp hoàn hảo cho những người làm nội dung chuyên nghiệp.
                </p>
              </div>
              <div className="flex-1 space-y-4 mb-10 text-sm">
                <FeatureItem label="Quản lý 10 tài khoản" strong />
                <FeatureItem label="Lên lịch không giới hạn" strong />
                <FeatureItem label="Phân tích chuyên sâu &amp; AI" strong />
                <FeatureItem label="Hỗ trợ ưu tiên 24/7" strong />
                <FeatureItem label="Tích hợp API cơ bản" strong />
              </div>
              <button className="w-full py-4 rounded-xl bg-[#8b3dff] text-white text-sm font-black hover:opacity-90 transition-opacity">
                Dùng thử 14 ngày miễn phí
              </button>
            </div>

            {/* Enterprise Plan */}
            <div className="flex flex-col p-8 bg-card text-card-foreground rounded-xl border border-slate-200 dark:border-slate-800 hover:shadow-xl transition-shadow">
              <div className="mb-8">
                <h3 className="text-lg font-bold mb-4">Doanh nghiệp</h3>
                <div className="flex items-baseline gap-1">
                  <span className="text-4xl font-bold ">Liên hệ</span>
                </div>
                <p className="mt-4 text-sm text-muted-foreground">
                  Gói tùy chỉnh linh hoạt cho các đội nhóm và công ty lớn.
                </p>
              </div>
              <div className="flex-1 space-y-4 mb-10 text-sm">
                <FeatureItem label="Tài khoản không giới hạn" />
                <FeatureItem label="Phân quyền đội nhóm chi tiết" />
                <FeatureItem label="Hệ thống API tùy chỉnh riêng" />
                <FeatureItem label="Quản lý tài khoản riêng biệt" />
              </div>
              <button className="w-full py-4 rounded-xl border-2 border-[#8b3dff] text-[#8b3dff] dark:border-[#8b3dff] dark:text-[#8b3dff] text-sm font-black hover:bg-[#8b3dff] hover:text-white dark:hover:bg-[#8b3dff] dark:hover:text-white transition-all">
                Liên hệ tư vấn
              </button>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="max-w-[800px] mx-auto px-6 py-24 border-t border-slate-200 dark:border-slate-800">
          <h2 className="text-3xl font-bold mb-12 text-center text-foreground">
            Câu hỏi thường gặp
          </h2>
          <div className="space-y-4">
            <FaqItem
              question="Tôi có thể hủy đăng ký bất cứ lúc nào không?"
              answer="Có, bạn có thể hủy gói dịch vụ của mình bất cứ lúc nào thông qua cài đặt tài khoản mà không mất thêm bất kỳ chi phí phát sinh nào."
              defaultOpen
            />
            <FaqItem
              question="Phương thức thanh toán nào được chấp nhận?"
              answer="Chúng tôi hỗ trợ tất cả các thẻ tín dụng phổ biến (Visa, Mastercard, Amex), chuyển khoản ngân hàng trong nước và các ví điện tử như MoMo, ZaloPay."
            />
            <FaqItem
              question="Dữ liệu của tôi có được bảo mật không?"
              answer="Bảo mật là ưu tiên hàng đầu của chúng tôi. Dữ liệu của bạn được mã hóa và lưu trữ trên các máy chủ đạt tiêu chuẩn quốc tế."
            />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

type FeatureItemProps = {
  label: string;
  strong?: boolean;
  disabled?: boolean;
};

function FeatureItem({ label, strong, disabled }: FeatureItemProps) {
  if (disabled) {
    return (
      <div className="flex items-center gap-3 text-slate-400 dark:text-slate-600 line-through">
        <span className="text-lg" aria-hidden>
          ✕
        </span>
        <span className="text-sm">{label}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 text-slate-700 dark:text-slate-200">
      <span className="text-[#8b3dff] text-lg" aria-hidden>
        ✓
      </span>
      <span className={`text-sm ${strong ? "font-semibold" : "font-medium"}`}>
        {label}
      </span>
    </div>
  );
}

type FaqItemProps = {
  question: string;
  answer: string;
  defaultOpen?: boolean;
};

function FaqItem({ question, answer, defaultOpen }: FaqItemProps) {
  return (
    <details
      className="group border-b border-slate-200 dark:border-slate-800 pb-4 cursor-pointer"
      open={defaultOpen}
    >
      <summary className="flex items-center justify-between text-foreground font-bold py-2 list-none">
        <span>{question}</span>
        <span className="ml-4 inline-flex h-6 w-6 items-center justify-center rounded-full border border-slate-300 text-xs text-slate-600 dark:border-slate-700 dark:text-slate-300 transition-transform group-open:rotate-180">
          ˅
        </span>
      </summary>
      <p className="text-muted-foreground text-sm leading-relaxed mt-2">
        {answer}
      </p>
    </details>
  );
}

