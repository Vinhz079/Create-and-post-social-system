import Header from "@/components/header";
import Link from "next/link";
import Image from "next/image";

export default function Home() {
  return (
    <>
      <Header />
      <main className="bg-white text-slate-900">
        {/* Hero Section */}
        <section className="relative pt-12 pb-20 lg:pt-20 lg:pb-32 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#8B5CF6] text-white text-sm font-semibold mb-6 border border-[#A855F7]/40">
                {/* <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#8B5CF6] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#8B5CF6]" />
                </span> */}
                Giải pháp quản lý mạng xã hội tối ưu
              </div>
              <h1 className="text-4xl md:text-6xl  font-bold tracking-tight text-slate-900 mb-6 leading-tight">
                Quản lý mọi nền tảng <br className="hidden md:block" />
                <span className="text-[#8B5CF6]">chỉ trong một khung hình</span>
              </h1>
              <p className="text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed">
                Lên lịch, đăng bài và quản lý tài sản truyền thông trên Facebook, Instagram và Threads một cách
                mượt mà nhất. Tiết kiệm 70% thời gian vận hành nội dung.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-4">
                <Link
                  href="/login"
                  className="px-8 py-4 bg-[#8B5CF6] text-white rounded-xl font-bold text-lg hover:scale-[1.02] transition-transform shadow-lg shadow-purple-200 flex items-center justify-center gap-2"
                >
                  Bắt đầu ngay
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      d="M13 7l5 5m0 0l-5 5m5-5H6"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </Link>
                <Link
                  href={"/pricing" as any}
                  className="px-8 py-4 bg-white border border-slate-200 text-slate-700 rounded-xl font-bold text-lg hover:bg-slate-50 transition-all flex items-center justify-center gap-2"
                >
                  Xem bản demo
                </Link>
              </div>
            </div>

            {/* Dashboard Preview Mockup */}
            <div className="mt-16 lg:mt-20 relative mx-auto max-w-5xl">
              <div className="bg-slate-50 rounded-2xl shadow-2xl border border-slate-100 overflow-hidden p-2">
                <div className="relative w-full h-auto aspect-[16/9]">
                  <Image
                    src="/images/UI-main1.png"
                    alt="Social Manager Dashboard Interface"
                    className="rounded-xl border border-slate-200 shadow-sm object-cover"
                    fill
                    priority
                  />
                </div>
              </div>
              <div className="absolute -z-10 -top-10 -right-10 w-64 h-64 bg-[#8B5CF6] opacity-5 blur-[100px] rounded-full" />
              <div className="absolute -z-10 -bottom-10 -left-10 w-64 h-64 bg-[#F97316] opacity-5 blur-[100px] rounded-full" />
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 lg:py-24 bg-slate-50" id="features">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Tối ưu hóa quy trình làm việc</h2>
              <p className="text-lg text-slate-600">
                Mọi công cụ bạn cần để xây dựng cộng đồng trực tuyến vững mạnh.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="bg-white p-8 rounded-2xl border border-slate-100 hover:shadow-xl transition-shadow group">
                <div className="w-14 h-14 bg-purple-50 rounded-xl flex items-center justify-center mb-6 group-hover:bg-[#8B5CF6] group-hover:text-white transition-all text-[#8B5CF6]">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      d="M8 7h12m0 0l-4-4m4 4-4 4m0 6H4m0 0l4 4m-4-4 4-4"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Đăng bài đa nền tảng</h3>
                <p className="text-slate-600 leading-relaxed">
                  Soạn thảo một lần, đăng lên Facebook, Instagram và Threads đồng thời. Tùy chỉnh nội dung riêng biệt
                  cho từng kênh trong cùng một trình soạn thảo.
                </p>
              </div>

              <div className="bg-white p-8 rounded-2xl border border-slate-100 hover:shadow-xl transition-shadow group">
                <div className="w-14 h-14 bg-orange-50 rounded-xl flex items-center justify-center mb-6 group-hover:bg-[#F97316] group-hover:text-white transition-all text-[#F97316]">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Lịch nội dung tập trung</h3>
                <p className="text-slate-600 leading-relaxed">
                  Cái nhìn toàn cảnh về chiến dịch nội dung theo tuần và tháng. Dễ dàng kéo thả để thay đổi lịch đăng
                  bài, tối ưu hóa thời điểm tương tác cao nhất.
                </p>
              </div>

              <div className="bg-white p-8 rounded-2xl border border-slate-100 hover:shadow-xl transition-shadow group">
                <div className="w-14 h-14 bg-blue-50 rounded-xl flex items-center justify-center mb-6 group-hover:bg-blue-600 group-hover:text-white transition-all text-blue-600">
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      d="M4 16 8.586 11.414a2 2 0 0 1 2.828 0L16 16m-2-2 1.586-1.586a2 2 0 0 1 2.828 0L20 14m-6-6h.01M6 20h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2z"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-slate-900 mb-3">Thư viện Media thông minh</h3>
                <p className="text-slate-600 leading-relaxed">
                  Lưu trữ và quản lý hình ảnh, video chuyên nghiệp. Tìm kiếm nhanh chóng bằng AI và gắn tag phân loại
                  để tái sử dụng nội dung hiệu quả.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Platform Integration Section */}
        <section className="py-20 border-t border-slate-100 overflow-hidden">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-12">
              <div className="md:w-1/2">
                <h2 className="text-3xl font-bold mb-6">
                  Tích hợp mượt mà với những nền tảng lớn nhất
                </h2>
                <p className="text-lg text-slate-600 mb-8">
                  Chúng tôi làm việc chặt chẽ với các đối tác API để đảm bảo bài viết của bạn luôn được đăng tải đúng
                  hạn và đúng định dạng nhất.
                </p>
                <ul className="space-y-4">
                  <li className="flex items-center gap-3 font-medium text-slate-700">
                    <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        d="M5 13l4 4L19 7"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Tự động tối ưu kích thước ảnh cho Instagram
                  </li>
                  <li className="flex items-center gap-3 font-medium text-slate-700">
                    <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        d="M5 13l4 4L19 7"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Hỗ trợ đăng Threads (văn bản &amp; hình ảnh)
                  </li>
                  <li className="flex items-center gap-3 font-medium text-slate-700">
                    <svg className="w-5 h-5 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        d="M5 13l4 4L19 7"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    Quản lý bình luận Facebook trực tiếp
                  </li>
                </ul>
              </div>
              <div className="md:w-1/2 flex justify-center items-center relative">
                <div className="grid grid-cols-2 gap-6">
                  <div className="w-32 h-32 bg-white shadow-xl rounded-3xl flex items-center justify-center p-6 border border-slate-50">
                    {/* <Image
                      src="/images/UI-main.png"
                      alt="Facebook"
                      width={128}
                      height={128}
                      className="w-full h-auto object-contain"
                    />
                  </div>
                  <div className="w-32 h-32 bg-white shadow-xl rounded-3xl flex items-center justify-center p-6 border border-slate-50 mt-8">
                    <Image
                      src="/images/UI-main.png"
                      alt="Instagram"
                      width={128}
                      height={128}
                      className="w-full h-auto object-contain"
                    />
                  </div>
                  <div className="w-32 h-32 bg-white shadow-xl rounded-3xl flex items-center justify-center p-6 border border-slate-50 -mt-8">
                    <Image
                      src="/images/UI-main.png"
                      alt="Threads"
                      width={128}
                      height={128}
                      className="w-full h-auto object-contain"
                    /> */}
                  </div>
                  <div className="w-32 h-32 bg-white shadow-xl rounded-3xl flex items-center justify-center p-6 border border-slate-50">
                    <div className="text-slate-300 font-bold text-3xl">+</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA / Support Section */}
        <section className="py-20" id="support">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-slate-900 rounded-[2rem] p-8 md:p-16 text-center text-white relative overflow-hidden">
              <div className="relative z-10">
                <h2 className="text-3xl md:text-5xl font-bold mb-6">
                  Sẵn sàng để đột phá mạng xã hội?
                </h2>
                <p className="text-slate-400 text-lg mb-10 max-w-2xl mx-auto">
                  Gia nhập cùng hàng ngàn Content Creator đang sử dụng SocialManager để tối ưu hóa công việc hàng ngày.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Link
                    href="/login"
                    className="bg-[#8B5CF6] hover:bg-[#7C3AED] text-white font-bold px-10 py-4 rounded-xl transition-all shadow-lg shadow-purple-500/30"
                  >
                    Bắt đầu dùng thử 14 ngày
                  </Link>
                  <Link
                    href={"/contact" as any}
                    className="bg-white/10 hover:bg-white/20 text-white font-bold px-10 py-4 rounded-xl transition-all border border-white/20"
                  >
                    Liên hệ tư vấn
                  </Link>
                </div>
                <p className="mt-6 text-sm text-slate-500 italic">
                  Không yêu cầu thẻ tín dụng • Hủy bất cứ lúc nào
                </p>
              </div>
              <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-purple-500/10 blur-[100px] rounded-full" />
              <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-orange-500/10 blur-[100px] rounded-full" />
            </div>
          </div>
        </section>

        {/* Floating Support Button */}
        <button
          type="button"
          className="fixed bottom-8 right-8 w-14 h-14 bg-[#8B5CF6] text-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition-transform z-40 group"
        >
          <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-5l-5 5v-5z"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="absolute right-16 bg-white text-slate-900 px-3 py-1 rounded-lg text-sm font-bold shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap border border-slate-100">
            Hỗ trợ trực tuyến
          </span>
        </button>
      </main>
    </>
  );
}
