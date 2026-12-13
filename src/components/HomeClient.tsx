"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import ProductCard from "@/components/ProductCard";
import type { CustomerReview, Product, User } from "@/lib/types";

const HERO_SLIDES = [
  {
    title: "Bộ sưu tập Giày Đá Bóng Mới Nhất",
    href: "/collections",
    image: "https://cdn.hstatic.net/themes/200000278317/1001502894/14/slideshow_1.webp",
  },
  {
    title: "Giày Sân Cỏ Nhân Tạo (TF) Chính Hãng",
    href: "/collections?category=san-co-nhan-tao",
    image: "https://cdn.hstatic.net/themes/200000278317/1001502894/14/slideshow_2.webp",
  },
  {
    title: "Giày Futsal (IC) Sân Trong Nhà",
    href: "/collections?category=futsal-ic",
    image: "https://cdn.hstatic.net/themes/200000278317/1001502894/14/slideshow_3.webp",
  },
  {
    title: "Ưu Đãi Đặc Biệt Tại Cửa Hàng",
    href: "/collections?sort=discount_desc",
    image: "https://cdn.hstatic.net/themes/200000278317/1001502894/14/slideshow_4.webp",
  },
  {
    title: "Giày Đá Bóng Chính Hãng",
    href: "/collections",
    image: "https://cdn.hstatic.net/themes/200000278317/1001502894/14/slideshow_5.webp",
  },
  {
    title: "Khuyến Mãi Hot Sales",
    href: "/collections?sort=discount_desc",
    image: "https://cdn.hstatic.net/themes/200000278317/1001502894/14/slideshow_6.webp",
  },
];

const PRICE_BUCKETS = [
  {
    label: "Dưới 1 Triệu",
    href: "/collections?maxPrice=1000000",
    image: "/images/layout/newcoll-1.webp",
  },
  {
    label: "1 - 2 Triệu",
    href: "/collections?minPrice=1000000&maxPrice=2000000",
    image: "/images/layout/newcoll-2.webp",
  },
  {
    label: "2 - 3 Triệu",
    href: "/collections?minPrice=2000000&maxPrice=3000000",
    image: "/images/layout/newcoll-3.webp",
  },
  {
    label: "Trên 3 Triệu",
    href: "/collections?minPrice=3000000",
    image: "/images/layout/newcoll-4.webp",
  },
];

const SUB_CATEGORIES = [
  {
    title: "GIÀY ĐÁ BÓNG SÂN CỎ NHÂN TẠO",
    href: "/collections?category=san-co-nhan-tao",
    image: "/images/layout/find-1.webp",
  },
  {
    title: "GIÀY ĐÁ BÓNG SÂN FUTSAL",
    href: "/collections?category=futsal-ic",
    image: "/images/layout/find-2.webp",
  },
  {
    title: "BỘ QUẦN ÁO THI ĐẤU",
    href: "/collections?category=phu-kien&q=%C3%81O",
    image: "/images/layout/find-3.webp",
  },
  {
    title: "TRÁI BÓNG THI ĐẤU",
    href: "/collections?category=phu-kien&q=B%C3%B3ng",
    image: "/images/layout/find-4.webp",
  },
  {
    title: "GIÀY SÂN CỎ NHÂN TẠO NIKE",
    href: "/collections?category=san-co-nhan-tao&brand=Nike",
    image: "/images/layout/find-5.webp",
  },
  {
    title: "GIÀY SÂN CỎ NHÂN TẠO ADIDAS",
    href: "/collections?category=san-co-nhan-tao&brand=Adidas",
    image: "/images/layout/find-6.webp",
  },
  {
    title: "GIÀY SÂN CỎ NHÂN TẠO MIZUNO",
    href: "/collections?category=san-co-nhan-tao&brand=Mizuno",
    image: "/images/layout/find-7.webp",
  },
  {
    title: "GIÀY SÂN CỎ NHÂN TẠO PUMA",
    href: "/collections?category=san-co-nhan-tao&brand=Puma",
    image: "/images/layout/find-8.webp",
  },
  {
    title: "GIÀY ĐÁ BÓNG GIÁ RẺ",
    href: "/collections?category=san-co-nhan-tao&maxPrice=1000000&sort=price_asc",
    image: "/images/layout/find-9.webp",
  },
  {
    title: "GIÀY ĐÁ BÓNG TRẺ EM",
    href: "/collections?q=JR",
    image: "/images/layout/find-10.webp",
  },
  {
    title: "PHỤ KIỆN CHÍNH HÃNG",
    href: "/collections?category=phu-kien",
    image: "/images/layout/find-11.webp",
  },
  {
    title: "PHỤ KIỆN THINHFUTSAL",
    href: "/collections?category=phu-kien&sort=price_asc",
    image: "/images/layout/find-12.webp",
  },
];

/* Brand tabs matching the real site's "GIÀY ĐÁ BÓNG ĐƯỢC ƯA CHUỘNG" section */
const BRAND_TABS = [
  { label: "Tất cả", filter: "" },
  { label: "Nike Tiempo", filter: "TIEMPO" },
  { label: "Mizuno", filter: "Mizuno" },
  { label: "Mercurial Vapor", filter: "VAPOR" },
  { label: "Joma", filter: "Joma" },
  { label: "Adidas", filter: "Adidas" },
  { label: "Zocker", filter: "Zocker" },
  { label: "Kamito", filter: "Kamito" },
];

const SHOE_NEWS = [
  {
    title: "Rò rỉ Adidas Adipure Pro TF và League TF: Huyền thoại sắp đổ bộ",
    excerpt:
      "Dòng giày da mềm kinh điển Adipure chính thức trở lại phiên bản sân cỏ nhân tạo TF với phối màu Trắng/Vàng Chanh.",
    date: "28/11/2026",
    image: "/images/news/news-1.jpg",
    href: "/collections?q=Adipure",
  },
  {
    title:
      "Top 5 chiến dịch truyền thông đỉnh cao nhất lịch sử giày đá bóng thế giới",
    excerpt:
      "Nhìn lại những chiến dịch ra mắt giày kinh điển từ Nike, Adidas đã thay đổi văn hóa bóng đá đường phố và sân cỏ.",
    date: "24/11/2026",
    image: "/images/news/news-2.jpg",
    href: "/collections",
  },
  {
    title:
      "ThinhFutsal bàn giao hơn 20 đôi Vapor 17 Pro TF \"Vinicius Signature\" cho LIX FC",
    excerpt:
      "Phiên bản Cam Laser VJR với bộ đệm Air Zoom đàn hồi tiếp tục là lựa chọn hàng đầu cho các cầu thủ tốc độ.",
    date: "20/11/2026",
    image: "/images/news/news-3.jpg",
    href: "/collections?q=Vapor",
  },
  {
    title: "Cận cảnh dòng Nike Mercurial mới nhất trên sân cỏ nhân tạo",
    excerpt:
      "Đánh giá chi tiết upper Flyknit, độ ôm form và khả năng bám sân của bộ đế đinh dăm thế hệ mới.",
    date: "15/11/2026",
    image: "/images/news/news-4.jpg",
    href: "/collections?brand=Nike",
  },
];

const STORE_SERVICES = [
  "Tư vấn bán hàng chuyên nghiệp",
  "Hỗ trợ đo chân bằng thiết bị chuyên dụng",
  "Quà tặng khi mua giày (Vớ, Balo)",
  "Thanh toán linh hoạt (Tiền mặt, Thẻ, Chuyển khoản)",
  "Hỗ trợ trả góp 0% lãi suất qua Fundiin (Thủ tục đơn giản)",
  "Dịch vụ giao hàng nhanh chóng (Grab & GHTK)",
];

const CUSTOMER_REVIEWS = [
  {
    name: "Anh Minh Đức",
    avatar: "MĐ",
    rating: 5,
    text: "Giày chính hãng 100%, nhân viên tư vấn size rất nhiệt tình. Mình mua Nike Vapor 17 TF rất ưng ý!",
    product: "Nike Mercurial Vapor 17 Pro TF",
  },
  {
    name: "Bạn Thanh Tùng",
    avatar: "TT",
    rating: 5,
    text: "Đội bóng mình đặt 15 đôi Joma, ship COD check hàng trước khi trả tiền, rất uy tín. Sẽ ủng hộ tiếp!",
    product: "Joma Top Flex IN",
  },
  {
    name: "Anh Hoàng Nam",
    avatar: "HN",
    rating: 5,
    text: "Lần đầu mua giày online, được tư vấn đo chân chuẩn size. Mizuno đẹp hơn hình, bảo hành keo trọn đời luôn.",
    product: "Mizuno Morelia Sala Elite TF",
  },
  {
    name: "Bạn Phúc Nguyên",
    avatar: "PN",
    rating: 5,
    text: "Giày Adidas Predator mua cho con trai, giao nhanh trong 2 tiếng. Nhân viên gọi xác nhận size rất chu đáo.",
    product: "Adidas Predator 26 League TF",
  },
];

function TitleLine({ title }: { title: string }) {
  return (
    <div className="text-center">
      <h2 className="inline-block text-lg font-black uppercase tracking-wider text-neutral-900 sm:text-2xl">
        {title}
      </h2>
      <div className="mx-auto mt-2 h-[3px] w-16 bg-[#d70018]" />
    </div>
  );
}

function RevealSection({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-700 ease-out ${
        visible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
      } ${className}`}
    >
      {children}
    </div>
  );
}

export default function HomeClient({ products }: { products: Product[] }) {
  const [slideIdx, setSlideIdx] = useState(0);
  const [activeBrand, setActiveBrand] = useState("Tất cả");
  const [secondsLeft, setSecondsLeft] = useState(5 * 3600 + 42 * 60 + 18);
  const [showTopBtn, setShowTopBtn] = useState(false);
  const [reviews, setReviews] = useState<CustomerReview[]>(() =>
    CUSTOMER_REVIEWS.map((r, i) => ({
      id: -(i + 1),
      user_id: null,
      author_name: r.name,
      rating: r.rating,
      product_name: r.product,
      comment: r.text,
      created_at: "",
    }))
  );
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [revRating, setRevRating] = useState(5);
  const [revProduct, setRevProduct] = useState(
    products[0]?.name || "Nike Mercurial Vapor 17 Pro TF"
  );
  const [revComment, setRevComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);
  const [reviewErr, setReviewErr] = useState("");

  useEffect(() => {
    fetch("/api/reviews")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { reviews?: CustomerReview[] } | null) => {
        if (d?.reviews && d.reviews.length > 0) setReviews(d.reviews);
      })
      .catch(() => {});

    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((d: { user: User | null }) => setCurrentUser(d.user))
      .catch(() => {});
  }, []);

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewErr("");
    setSubmittingReview(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          rating: revRating,
          product_name: revProduct,
          comment: revComment,
        }),
      });
      const data = (await res.json()) as {
        review?: CustomerReview;
        error?: string;
      };
      if (!res.ok || !data.review) {
        setReviewErr(data.error || "Không thể gửi đánh giá");
        return;
      }
      setReviews((prev) => [data.review!, ...prev]);
      setRevComment("");
      setRevRating(5);
      setShowReviewForm(false);
    } catch {
      setReviewErr("Lỗi kết nối máy chủ");
    } finally {
      setSubmittingReview(false);
    }
  };

  useEffect(() => {
    const onScroll = () => setShowTopBtn(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 5 * 3600));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const slider = setInterval(() => {
      setSlideIdx((i) => (i + 1) % HERO_SLIDES.length);
    }, 5500);
    return () => clearInterval(slider);
  }, []);

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, "0");
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, "0");
  const secs = String(secondsLeft % 60).padStart(2, "0");

  const mustBuySkus = ["IV2368-800", "P1GD263525", "HQ2254", "2682"];
  const matchedMustBuy = mustBuySkus
    .map((sku) => products.find((p) => p.name.includes(sku)))
    .filter((p): p is Product => Boolean(p));
  const mustBuyProducts =
    matchedMustBuy.length === 4 ? matchedMustBuy : products.slice(0, 4);
  const flashSaleProducts = products
    .filter((p) => p.is_flash_sale || p.discount_percent > 0)
    .slice(0, 8);

  const activeTab = BRAND_TABS.find((t) => t.label === activeBrand);
  const popularProducts = !activeTab?.filter
    ? products.slice(4, 12)
    : products
        .filter(
          (p) =>
            p.brand.toLowerCase().includes(activeTab.filter.toLowerCase()) ||
            p.name.toLowerCase().includes(activeTab.filter.toLowerCase())
        )
        .slice(0, 8);

  return (
    <div className="bg-white">
      {/* 1. Slideshow */}
      <section className="relative w-full overflow-hidden bg-neutral-100">
        <div className="grid">
          {HERO_SLIDES.map((s, idx) => (
            <Link
              key={s.image}
              href={s.href}
              aria-hidden={idx !== slideIdx}
              className={`col-start-1 row-start-1 block w-full transition-all duration-700 ease-out ${
                idx === slideIdx
                  ? "z-10 opacity-100 scale-100"
                  : "z-0 opacity-0 scale-[1.01] pointer-events-none"
              }`}
            >
              <img
                src={s.image}
                alt={s.title}
                className="block w-full h-auto"
              />
            </Link>
          ))}
        </div>

        <button
          onClick={() =>
            setSlideIdx((i) => (i - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)
          }
          className="absolute left-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/45 p-2 text-white backdrop-blur-xs transition hover:scale-110 hover:bg-black/75"
          aria-label="Slide trước"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          onClick={() => setSlideIdx((i) => (i + 1) % HERO_SLIDES.length)}
          className="absolute right-3 top-1/2 z-20 -translate-y-1/2 rounded-full bg-black/45 p-2 text-white backdrop-blur-xs transition hover:scale-110 hover:bg-black/75"
          aria-label="Slide sau"
        >
          <ChevronRight className="h-5 w-5" />
        </button>

        <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-2">
          {HERO_SLIDES.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setSlideIdx(idx)}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === slideIdx ? "w-7 bg-[#d70018]" : "w-2 bg-white/70 hover:bg-white"
              }`}
              aria-label={`Chọn slide ${idx + 1}`}
            />
          ))}
        </div>
      </section>

      {/* 2. BỘ SƯU TẬP NỔI BẬT: THFC x HUMMEL + featured products */}
      <RevealSection>
      <section className="mx-auto max-w-7xl px-4 pt-10">
        <TitleLine title="BỘ SƯU TẬP NỔI BẬT" />
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <Link
            href="/collections?category=phu-kien&q=%C3%81O"
            className="group overflow-hidden rounded-lg border border-neutral-200 bg-neutral-950"
          >
            <img
              src="/images/layout/homie-kit-1.jpg"
              alt="Trang phục thi đấu Homie FC - Navy"
              className="aspect-[16/11] w-full object-contain transition duration-300 group-hover:scale-105"
            />
          </Link>
          <Link
            href="/collections?category=phu-kien&q=%C3%81O"
            className="group overflow-hidden rounded-lg border border-neutral-200 bg-[#f4f7f9]"
          >
            <img
              src="/images/layout/homie-kit-2.jpg"
              alt="Áo Polo Homie FC - Màu Kem"
              className="aspect-[16/11] w-full object-contain transition duration-300 group-hover:scale-105"
            />
          </Link>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {mustBuyProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>
      </RevealSection>

      {/* 3. HOTSALE */}
      {flashSaleProducts.length > 0 && (
        <RevealSection>
        <section className="mx-auto max-w-7xl px-4 pt-12 pb-2">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-neutral-200 pb-3">
            <div className="flex items-center gap-2">
              <Flame className="h-6 w-6 animate-pulse text-[#d70018]" />
              <h2 className="text-xl font-black uppercase tracking-wide text-[#d70018] sm:text-2xl">
                HOTSALE
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-neutral-700" />
                <span className="text-xs font-bold uppercase text-neutral-700">
                  Kết thúc sau:
                </span>
                <div className="flex items-center gap-1 font-mono text-sm font-black">
                  <span className="rounded bg-[#111111] px-2 py-1 text-white">
                    {hrs}
                  </span>
                  <span>:</span>
                  <span className="rounded bg-[#111111] px-2 py-1 text-white">
                    {mins}
                  </span>
                  <span>:</span>
                  <span className="rounded bg-[#111111] px-2 py-1 text-white">
                    {secs}
                  </span>
                </div>
              </div>
              <Link
                href="/collections?sort=discount_desc"
                className="inline-flex items-center gap-1 text-xs font-bold uppercase text-[#d70018] hover:underline"
              >
                Xem tất cả Hot Sale
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {flashSaleProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
        </RevealSection>
      )}

      {/* 4. GIÀY THEO GIÁ */}
      <RevealSection>
      <section className="mx-auto max-w-7xl px-4 pt-12">
        <TitleLine title="GIÀY THEO GIÁ" />
        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {PRICE_BUCKETS.map((b) => (
            <Link
              key={b.label}
              href={b.href}
              className="group overflow-hidden rounded-lg border border-neutral-200 bg-white transition hover:shadow-md"
            >
              <img
                src={b.image}
                alt={b.label}
                className="w-full object-cover transition duration-300 group-hover:scale-105"
              />
            </Link>
          ))}
        </div>
      </section>
      </RevealSection>

      {/* 4. BẠN ĐANG CẦN TÌM? */}
      <RevealSection>
      <section className="mx-auto max-w-7xl px-4 pt-12">
        <TitleLine title="BẠN ĐANG CẦN TÌM?" />
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {SUB_CATEGORIES.map((cat) => (
            <Link
              key={cat.title}
              href={cat.href}
              className="group block overflow-hidden bg-white"
            >
              <div className="aspect-[16/7] overflow-hidden bg-neutral-100">
                <img
                  src={cat.image}
                  alt={cat.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <p className="mt-2 text-left text-[12px] font-medium uppercase tracking-wide text-[#0f5c9c] group-hover:text-[#d70018]">
                {cat.title}
              </p>
            </Link>
          ))}
        </div>
      </section>
      </RevealSection>

      {/* 5. GIÀY ĐÁ BÓNG ĐƯỢC ƯA CHUỘNG */}
      <RevealSection>
      <section className="mx-auto max-w-7xl px-4 pt-12">
        <TitleLine title="GIÀY ĐÁ BÓNG ĐƯỢC ƯA CHUỘNG" />

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {BRAND_TABS.map((tab) => (
            <button
              key={tab.label}
              onClick={() => setActiveBrand(tab.label)}
              className={`rounded-md px-4 py-1.5 text-xs font-bold uppercase transition ${
                activeBrand === tab.label
                  ? "bg-[#d70018] text-white"
                  : "border border-neutral-200 bg-white text-neutral-700 hover:border-neutral-900"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {popularProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-7 text-center">
          <Link
            href={
              activeTab?.filter
                ? `/collections?brand=${encodeURIComponent(activeTab.filter)}`
                : "/collections"
            }
            className="inline-flex items-center gap-2 rounded-md border border-neutral-900 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-neutral-900 transition hover:bg-neutral-900 hover:text-white"
          >
            {activeTab?.filter
              ? `Xem tất cả giày ${activeTab.label}`
              : `Xem tất cả (${products.length} sản phẩm)`}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
      </RevealSection>

      {/* 6. TRẢI NGHIỆM MUA SẮM TẠI CỬA HÀNG */}
      <RevealSection>
      <section className="mx-auto max-w-7xl px-4 pt-14">
        <TitleLine title="TRẢI NGHIỆM MUA SẮM TẠI CỬA HÀNG" />
        <div className="mt-6 rounded-2xl border border-neutral-200 bg-gradient-to-br from-[#111111] to-[#1a1a1a] p-6 sm:p-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {STORE_SERVICES.map((item) => (
              <div
                key={item}
                className="flex items-start gap-3 rounded-xl bg-white/5 px-4 py-3"
              >
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#d70018]" />
                <span className="text-sm text-slate-200">{item}</span>
              </div>
            ))}
          </div>

          {/* Store locations */}
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {[
              { name: "THF I", addr: "27 Đường D52, P. Bảy Hiền, Q. Tân Bình", phone: "0968851902" },
              { name: "THF II", addr: "32A Thạch Thị Thanh, P. Tân Định, Q. 1", phone: "0901 710 730" },
              { name: "THF III", addr: "48 Phạm Văn Bạch, P. Tân Sơn, Q. Gò Vấp", phone: "0901 710 780" },
            ].map((s) => (
              <div key={s.name} className="rounded-xl bg-white/5 px-4 py-3">
                <p className="text-xs font-bold text-[#d70018]">{s.name}</p>
                <p className="mt-1 flex items-start gap-1.5 text-xs text-slate-400">
                  <MapPin className="mt-0.5 h-3 w-3 shrink-0" />
                  {s.addr}
                </p>
                <p className="mt-1 text-xs font-semibold text-slate-300">
                  Hotline: {s.phone}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 text-center">
            <Link
              href="/pages/cua-hang"
              className="inline-flex items-center gap-2 rounded-lg bg-[#d70018] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-red-700"
            >
              Xem chi tiết cửa hàng
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>
      </RevealSection>

      {/* 8. KHÁCH HÀNG CỦA TF */}
      <RevealSection>
      <section className="mx-auto max-w-7xl px-4 pt-12">
        <TitleLine title="KHÁCH HÀNG CỦA TF" />

        <div className="mt-4 flex justify-center">
          <button
            type="button"
            onClick={() => setShowReviewForm((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#d70018]/40 bg-red-50 px-4 py-1.5 text-xs font-bold text-[#d70018] transition hover:bg-[#d70018] hover:text-white"
          >
            <MessageCircle className="h-3.5 w-3.5" />
            {showReviewForm ? "Đóng form đánh giá" : "Viết đánh giá của bạn"}
          </button>
        </div>

        {showReviewForm && (
          <div className="mx-auto mt-4 max-w-xl rounded-2xl border border-neutral-200 bg-neutral-50 p-5 shadow-xs">
            {!currentUser ? (
              <div className="text-center text-xs text-neutral-600">
                <p>Vui lòng đăng nhập tài khoản để gửi đánh giá &amp; bình luận.</p>
                <Link
                  href="/login"
                  className="mt-3 inline-block rounded-xl bg-[#d70018] px-5 py-2 font-bold text-white hover:bg-neutral-900"
                >
                  Đăng nhập ngay
                </Link>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-neutral-800">
                    Đánh giá bởi: <span className="text-[#d70018]">{currentUser.name}</span>
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRevRating(star)}
                        className="p-0.5 transition hover:scale-110"
                        aria-label={`${star} sao`}
                      >
                        <Star
                          className={`h-5 w-5 ${
                            star <= revRating
                              ? "fill-amber-400 text-amber-400"
                              : "text-neutral-300"
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {reviewErr && (
                  <p className="rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
                    {reviewErr}
                  </p>
                )}

                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">
                    Sản phẩm đã mua
                  </label>
                  <input
                    type="text"
                    required
                    value={revProduct}
                    onChange={(e) => setRevProduct(e.target.value)}
                    placeholder="Ví dụ: Nike Mercurial Vapor 17 Pro TF"
                    className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs focus:border-[#d70018] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-neutral-700">
                    Cảm nhận của bạn
                  </label>
                  <textarea
                    rows={2}
                    required
                    minLength={5}
                    maxLength={300}
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="Chia sẻ trải nghiệm về chất lượng giày, form chân, dịch vụ..."
                    className="w-full rounded-xl border border-neutral-300 bg-white px-3 py-2 text-xs focus:border-[#d70018] focus:outline-none"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setShowReviewForm(false)}
                    className="rounded-xl border border-neutral-300 bg-white px-4 py-2 text-xs font-bold text-neutral-700"
                  >
                    Hủy
                  </button>
                  <button
                    type="submit"
                    disabled={submittingReview}
                    className="rounded-xl bg-[#d70018] px-5 py-2 text-xs font-bold uppercase text-white hover:bg-neutral-900 disabled:opacity-60"
                  >
                    {submittingReview ? "Đang gửi..." : "Gửi đánh giá"}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {reviews.slice(0, 8).map((review) => {
            const initials = review.author_name
              .trim()
              .split(/\s+/)
              .slice(-2)
              .map((w) => w[0]?.toUpperCase() || "")
              .join("");
            return (
              <div
                key={review.id}
                className="flex flex-col rounded-xl border border-neutral-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#d70018] text-sm font-bold text-white">
                    {initials || "KH"}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-bold text-neutral-900">
                      {review.author_name}
                    </p>
                    <div className="flex gap-0.5">
                      {Array.from({ length: review.rating }).map((_, i) => (
                        <Star
                          key={i}
                          className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <p className="mt-3 flex-1 text-xs leading-relaxed text-neutral-600">
                  &ldquo;{review.comment}&rdquo;
                </p>
                <p className="mt-2 text-[11px] font-semibold text-[#d70018]">
                  Sản phẩm: {review.product_name}
                </p>
              </div>
            );
          })}
        </div>
      </section>
      </RevealSection>

      {/* 9. TIN TỨC GIÀY */}
      <RevealSection>
      <section className="mx-auto max-w-7xl px-4 pt-12">
        <TitleLine title="TIN TỨC GIÀY" />
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {SHOE_NEWS.map((post) => (
            <Link
              key={post.title}
              href={post.href}
              className="group flex flex-col overflow-hidden rounded-lg border border-neutral-200 bg-white transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="aspect-[16/10] overflow-hidden bg-neutral-100">
                <img
                  src={post.image}
                  alt={post.title}
                  className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col p-4">
                <span className="text-[11px] font-semibold text-neutral-400">
                  {post.date}
                </span>
                <h3 className="mt-1 line-clamp-2 text-sm font-bold leading-snug text-neutral-900 group-hover:text-[#d70018]">
                  {post.title}
                </h3>
                <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-neutral-500">
                  {post.excerpt}
                </p>
                <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold uppercase text-[#d70018]">
                  Xem thêm <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
      </RevealSection>

      {/* 10. Trust badges bottom bar */}
      <RevealSection>
      <section className="mx-auto max-w-7xl px-4 pt-12 pb-8">
        <div className="grid gap-4 rounded-2xl border border-neutral-200 bg-neutral-50 p-5 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 text-emerald-600 shrink-0" />
            <div>
              <p className="text-sm font-bold text-neutral-900">Chính hãng 100%</p>
              <p className="text-xs text-neutral-500">Bảo hành keo trọn đời</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Truck className="h-8 w-8 text-sky-600 shrink-0" />
            <div>
              <p className="text-sm font-bold text-neutral-900">Freeship từ 1 triệu</p>
              <p className="text-xs text-neutral-500">Giao hàng toàn quốc</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Star className="h-8 w-8 text-amber-500 shrink-0" />
            <div>
              <p className="text-sm font-bold text-neutral-900">Đổi size miễn phí</p>
              <p className="text-xs text-neutral-500">Trong 7 ngày đầu tiên</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <MapPin className="h-8 w-8 text-[#d70018] shrink-0" />
            <div>
              <p className="text-sm font-bold text-neutral-900">3 cửa hàng TP.HCM</p>
              <p className="text-xs text-neutral-500">Thử giày trực tiếp 9h–21h</p>
            </div>
          </div>
        </div>
      </section>
      </RevealSection>

      {/* Floating quick actions */}
      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
        <a
          href="tel:0968851902"
          title="Gọi Hotline 0968851902"
          aria-label="Gọi Hotline"
          className="relative flex h-11 w-11 items-center justify-center rounded-full bg-emerald-600 text-white shadow-lg transition hover:scale-110 hover:bg-emerald-700"
        >
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-50" />
          <Phone className="relative h-5 w-5" />
        </a>
        <a
          href="https://zalo.me/1014503601731336265"
          target="_blank"
          rel="noopener noreferrer"
          title="Chat Zalo tư vấn"
          aria-label="Chat Zalo"
          className="flex h-11 w-11 items-center justify-center rounded-full bg-sky-500 text-white shadow-lg transition hover:scale-110 hover:bg-sky-600"
        >
          <MessageCircle className="h-5 w-5" />
        </a>
      </div>

      {showTopBtn && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          title="Lên đầu trang"
          aria-label="Lên đầu trang"
          className="animate-fade-in-up fixed bottom-5 left-5 z-40 flex h-11 w-11 items-center justify-center rounded-full bg-[#111111] text-white shadow-lg transition hover:scale-110 hover:bg-[#d70018]"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      )}
    </div>
  );
}
