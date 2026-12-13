import React from "react";
import Link from "next/link";
import {
  ChevronRight,
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Youtube,
} from "lucide-react";

const CATEGORIES = [
  { label: "Giày Sân Cỏ Nhân Tạo (TF)", href: "/collections?category=san-co-nhan-tao" },
  { label: "Giày Futsal Sân Trong Nhà (IC)", href: "/collections?category=futsal-ic" },
  { label: "Giày Sân Cỏ Tự Nhiên (FG)", href: "/collections?category=san-co-tu-nhien" },
  { label: "Tất chống trượt & Phụ kiện", href: "/collections?category=phu-kien" },
  { label: "HOT SALES – Giảm giá nhiều nhất", href: "/collections?sort=discount_desc" },
];

const POLICIES = [
  { label: "Chính sách bảo hành", href: "/pages/khach-hang" },
  { label: "Chính sách bảo mật", href: "/pages/khach-hang" },
  { label: "Đổi trả & hoàn tiền", href: "/pages/khach-hang" },
  { label: "Hướng dẫn thanh toán", href: "/pages/khach-hang" },
  { label: "Tuyển dụng & Liên hệ", href: "/pages/lien-he" },
];

export default function Footer() {
  return (
    <footer className="mt-10 border-t border-slate-800 bg-[#070b14] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        {/* Column 1: Brand */}
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d70018] font-black text-white text-xs shadow-sm">
              THF
            </div>
            <span className="text-lg font-black tracking-tight text-white">
              Thinh<span className="text-[#d70018]">Futsal</span>
            </span>
          </div>

          <p className="mt-3 text-xs leading-relaxed text-slate-400">
            Hệ thống chuyên giày đá bóng chính hãng sân cỏ nhân tạo (TF), Futsal (IC) và sân 11 người (FG) từ Nike, Adidas, Mizuno, Puma, Joma, Kamito.
          </p>

          <div className="mt-4">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              GIỜ MỞ CỬA CỬA HÀNG:
            </span>
            <div className="mt-1.5 inline-flex items-center gap-2 rounded-lg border border-slate-800 bg-[#0d1322] px-3 py-1.5 text-xs font-semibold text-emerald-400">
              <span className="h-2 w-2 rounded-full bg-emerald-400" />
              09:00 – 21:00 (Thứ 2 – Chủ Nhật)
            </div>
          </div>

          <div className="mt-4 flex items-center gap-2.5">
            <a
              href="https://www.facebook.com/thanhhungfutsal"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-[#0d1322] text-slate-300 transition hover:border-blue-500 hover:text-white"
              aria-label="Facebook"
            >
              <Facebook className="h-4 w-4" />
            </a>
            <a
              href="https://www.instagram.com/thanhhungfutsal"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-[#0d1322] text-slate-300 transition hover:border-pink-500 hover:text-white"
              aria-label="Instagram"
            >
              <Instagram className="h-4 w-4" />
            </a>
            <a
              href="https://www.youtube.com/@thanhhungfutsal"
              target="_blank"
              rel="noopener noreferrer"
              className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-800 bg-[#0d1322] text-slate-300 transition hover:border-red-500 hover:text-white"
              aria-label="YouTube"
            >
              <Youtube className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Column 2: Categories */}
        <div>
          <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            Danh Mục Nổi Bật
          </h4>
          <ul className="mt-4 space-y-2.5 text-xs">
            {CATEGORIES.map((c) => (
              <li key={c.label}>
                <Link
                  href={c.href}
                  className="inline-flex items-center gap-1.5 text-slate-400 transition hover:text-white"
                >
                  <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
                  {c.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 3: Policies */}
        <div>
          <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
            <span className="h-2 w-2 rounded-full bg-indigo-500" />
            Quy Định &amp; Hỗ Trợ
          </h4>
          <ul className="mt-4 space-y-2.5 text-xs">
            {POLICIES.map((p) => (
              <li key={p.label}>
                <Link
                  href={p.href}
                  className="inline-flex items-center gap-1.5 text-slate-400 transition hover:text-white"
                >
                  <ChevronRight className="h-3.5 w-3.5 text-slate-600" />
                  {p.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Column 4: Contact & Payment */}
        <div>
          <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-white">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            Thông Tin Liên Hệ
          </h4>
          <ul className="mt-4 space-y-2.5 text-xs text-slate-400">
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-blue-400" />
              <span>Linh Xuân, Thủ Đức</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              <span className="font-semibold text-white">0968851902</span>
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 shrink-0 text-amber-400" />
              <span>contact@thinhfutsal.vn</span>
            </li>
          </ul>

          <div className="mt-5">
            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
              THANH TOÁN AN TOÀN QUA:
            </span>
            <div className="mt-2 flex flex-wrap gap-1.5 text-[11px] font-semibold text-slate-200">
              <span className="rounded-md border border-slate-700 bg-[#0d1322] px-2.5 py-1">
                COD
              </span>
              <span className="rounded-md border border-slate-700 bg-[#0d1322] px-2.5 py-1">
                VietQR
              </span>
              <span className="rounded-md border border-slate-700 bg-[#0d1322] px-2.5 py-1">
                Fundiin 0%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Copyright */}
      <div className="border-t border-slate-800/80 bg-[#050810]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-3.5 text-[11px] text-slate-500">
          <span>© 2026 ThinhFutsal — Giày Đá Bóng Chính Hãng.</span>
          <div className="flex items-center gap-3">
            <Link href="/pages/khach-hang" className="hover:text-slate-300">
              Điều khoản dịch vụ
            </Link>
            <span>•</span>
            <Link href="/pages/khach-hang" className="hover:text-slate-300">
              Chính sách bảo mật
            </Link>
            <span>•</span>
            <Link href="/pages/lien-he" className="hover:text-slate-300">
              Hỗ trợ kỹ thuật
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
