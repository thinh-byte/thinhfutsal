import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

const ARTICLES = [
  {
    title: "Rò rỉ Adidas Adipure Pro TF và League TF: Huyền thoại sắp đổ bộ",
    excerpt:
      "Dòng giày da mềm kinh điển Adipure chính thức trở lại phiên bản sân cỏ nhân tạo TF với phối màu Trắng/Vàng Chanh, mang lại cảm giác chạm bóng cổ điển kết hợp trọng lượng nhẹ.",
    date: "28/11/2026",
    tag: "TIN MỚI",
    image: "/images/news/news-1.jpg",
    href: "/collections?q=Adipure",
  },
  {
    title: "Top 5 chiến dịch truyền thông đỉnh cao nhất lịch sử giày đá bóng thế giới",
    excerpt:
      "Nhìn lại những chiến dịch ra mắt giày kinh điển từ Nike, Adidas đã thay đổi hoàn toàn văn hóa bóng đá đường phố, Futsal và sân cỏ.",
    date: "24/11/2026",
    tag: "GÓC NHÌN",
    image: "/images/news/news-2.jpg",
    href: "/collections",
  },
  {
    title: "ThinhFutsal bàn giao hơn 20 đôi Vapor 17 Pro TF \"Vinicius Signature\" cho LIX FC",
    excerpt:
      "Phiên bản Cam Laser VJR với bộ đệm Air Zoom đàn hồi tiếp tục là lựa chọn hàng đầu cho các cầu thủ tốc độ trên mặt sân cỏ nhân tạo.",
    date: "20/11/2026",
    tag: "SỰ KIỆN",
    image: "/images/news/news-3.jpg",
    href: "/collections?q=Vapor",
  },
  {
    title: "Cận cảnh dòng Nike Mercurial mới nhất trên sân cỏ nhân tạo",
    excerpt:
      "Đánh giá chi tiết upper Flyknit, độ ôm form chân thon - trung bình và khả năng bám sân của bộ đế đinh dăm thế hệ mới.",
    date: "15/11/2026",
    tag: "ĐÁNH GIÁ",
    image: "/images/news/news-4.jpg",
    href: "/collections?brand=Nike",
  },
];

export default function NewsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <div className="text-center">
        <h1 className="text-2xl font-black uppercase tracking-wide text-neutral-900 sm:text-3xl">
          TIN TỨC GIÀY ĐÁ BÓNG
        </h1>
        <div className="mx-auto mt-2 h-[3px] w-16 bg-[#d70018]" />
        <p className="mt-3 text-sm text-neutral-500">
          Cập nhật các mẫu giày mới ra mắt, đánh giá chi tiết và mẹo chọn giày chuẩn form
        </p>
      </div>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-2">
        {ARTICLES.map((post) => (
          <Link
            key={post.title}
            href={post.href}
            className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <div className="aspect-[16/9] overflow-hidden bg-neutral-100">
              <img
                src={post.image}
                alt={post.title}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col p-5">
              <div className="flex items-center gap-3 text-xs">
                <span className="rounded bg-[#d70018] px-2 py-0.5 font-bold text-white">
                  {post.tag}
                </span>
                <span className="font-semibold text-neutral-400">{post.date}</span>
              </div>
              <h2 className="mt-2 text-lg font-extrabold leading-snug text-neutral-900 group-hover:text-[#d70018]">
                {post.title}
              </h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-neutral-600">
                {post.excerpt}
              </p>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold uppercase text-[#d70018]">
                Xem sản phẩm liên quan <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
