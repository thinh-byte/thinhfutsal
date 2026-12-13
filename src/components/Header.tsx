"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Search,
  ShoppingBag,
  User,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatVND } from "@/lib/format";
import type { Product, UserRole } from "@/lib/types";

interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: UserRole;
}

interface NavSubItem {
  label: string;
  href: string;
}

interface NavItem {
  label: string;
  href: string;
  highlight?: boolean;
  children?: NavSubItem[];
}

const NAV_ITEMS: NavItem[] = [
  { label: "TRANG CHỦ", href: "/" },
  { label: "TẤT CẢ SẢN PHẨM", href: "/collections", highlight: true },
  {
    label: "GIÀY SÂN CỎ NHÂN TẠO",
    href: "/collections?category=san-co-nhan-tao",
    children: [
      { label: "Tất cả giày TF", href: "/collections?category=san-co-nhan-tao" },
      { label: "Nike Cỏ Nhân Tạo (TF)", href: "/collections?category=san-co-nhan-tao&brand=Nike" },
      { label: "Adidas Cỏ Nhân Tạo (TF)", href: "/collections?category=san-co-nhan-tao&brand=Adidas" },
      { label: "Mizuno Cỏ Nhân Tạo (TF)", href: "/collections?category=san-co-nhan-tao&brand=Mizuno" },
      { label: "Asics Cỏ Nhân Tạo (TF)", href: "/collections?category=san-co-nhan-tao&brand=Asics" },
      { label: "Kamito Cỏ Nhân Tạo (TF)", href: "/collections?category=san-co-nhan-tao&brand=Kamito" },
      { label: "Kelme Cỏ Nhân Tạo (TF)", href: "/collections?category=san-co-nhan-tao&brand=Kelme" },
    ],
  },
  {
    label: "GIÀY FUTSAL",
    href: "/collections?category=futsal-ic",
    children: [
      { label: "Tất cả giày Futsal (IC)", href: "/collections?category=futsal-ic" },
      { label: "Joma Futsal (IC)", href: "/collections?category=futsal-ic&brand=Joma" },
      { label: "Nike Futsal (IC)", href: "/collections?category=futsal-ic&brand=Nike" },
      { label: "Mizuno Futsal (IC)", href: "/collections?category=futsal-ic&brand=Mizuno" },
      { label: "Adidas Futsal (IC)", href: "/collections?category=futsal-ic&brand=Adidas" },
    ],
  },
  {
    label: "HOT SALES",
    href: "/collections?sort=discount_desc",
    highlight: true,
    children: [
      { label: "Giảm giá nhiều nhất", href: "/collections?sort=discount_desc" },
      { label: "Giày dưới 1 triệu", href: "/collections?maxPrice=1000000" },
      { label: "Giày từ 1 - 2 triệu", href: "/collections?maxPrice=2000000" },
    ],
  },
  {
    label: "PHỤ KIỆN",
    href: "/collections?category=phu-kien",
    children: [
      { label: "Tất cả phụ kiện", href: "/collections?category=phu-kien" },
      { label: "Tất / Vớ chống trượt", href: "/collections?category=phu-kien&q=V%E1%BB%9B" },
      { label: "Dầu xoa bóp & Băng keo", href: "/collections?category=phu-kien&q=D%E1%BA%A7u" },
      { label: "Túi đựng giày", href: "/collections?category=phu-kien&q=T%C3%BAi" },
    ],
  },
  { label: "TIN TỨC GIÀY", href: "/news" },
  { label: "KHÁCH HÀNG", href: "/pages/khach-hang" },
  { label: "TUYỂN DỤNG", href: "/pages/tuyen-dung" },
  { label: "LIÊN HỆ", href: "/pages/lien-he" },
];

export default function Header() {
  const { totalItems, openCart } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((d: { user: AuthUser | null }) => setUser(d.user))
      .catch(() => setUser(null));
  }, [pathname]);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    window.location.reload();
  };

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }

    const timer = setTimeout(async () => {
      try {
        const res = await fetch(
          `/api/products?q=${encodeURIComponent(trimmed)}`
        );
        if (res.ok) {
          const data = (await res.json()) as { products: Product[] };
          setSuggestions(data.products.slice(0, 5));
        }
      } catch {
        // ignore search errors
      }
    }, 220);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowDropdown(false);
    router.push(
      query.trim()
        ? `/collections?q=${encodeURIComponent(query.trim())}`
        : "/collections"
    );
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? "bg-white/90 backdrop-blur-md shadow-[0_8px_24px_rgba(0,0,0,0.09)]"
          : "bg-white shadow-[0_2px_10px_rgba(0,0,0,0.06)]"
      }`}
    >

      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5">
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 transition-transform duration-200 hover:scale-[1.03]"
        >
          <svg
            viewBox="0 0 40 40"
            className="h-10 w-10 shrink-0"
            aria-hidden="true"
          >
            <circle cx="20" cy="20" r="19" fill="#18181b" />
            <path
              d="M6 25 C12 13, 24 8, 35 12 C28 19, 20 26, 10 32 Z"
              fill="#d70018"
            />
            <path
              d="M12 31 C19 22, 27 16, 36 16 C34 25, 25 35, 14 35 Z"
              fill="#ffffff"
              opacity="0.92"
            />
          </svg>
          <div className="leading-none text-center">
            <span className="block text-[17px] font-black tracking-tight text-neutral-900">
              THINH<span className="text-[#d70018]">FUTSAL</span>
            </span>
            <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.28em] text-neutral-500">
              — FUTSAL —
            </span>
          </div>
        </Link>

        <div className="relative flex-1 max-w-2xl">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              value={query}
              onFocus={() => setShowDropdown(true)}
              onBlur={() => setTimeout(() => setShowDropdown(false), 180)}
              onChange={(e) => {
                setQuery(e.target.value);
                setShowDropdown(true);
              }}
              placeholder="Bạn đang tìm gì? (Nike Vapor, Mizuno, Adidas, Joma, Asics...)"
              className="w-full rounded-md border border-neutral-200 bg-[#f4f4f4] py-2 pl-4 pr-11 text-sm text-neutral-900 placeholder:text-neutral-500 focus:border-[#d70018] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-neutral-700 hover:text-[#d70018]"
              aria-label="Tìm kiếm"
            >
              <Search className="h-4 w-4" />
            </button>
          </form>

          {showDropdown && suggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xl">
              {suggestions.map((item) => (
                <Link
                  key={item.id}
                  href={`/products/${item.slug}`}
                  className="flex items-center gap-3 border-b border-neutral-100 px-4 py-2.5 last:border-b-0 hover:bg-neutral-50"
                >
                  <img
                    src={item.images[0]}
                    alt={item.name}
                    className="h-12 w-14 rounded bg-[#f7f7f7] object-contain p-1"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-neutral-900">
                      {item.name}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {item.brand} • Đế {item.sole_type}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-[#d70018]">
                    {formatVND(item.price)}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center gap-5 shrink-0">
          <div className="group relative">
            <Link
              href={
                user
                  ? user.role === "admin" || user.role === "staff"
                    ? "/admin"
                    : "/account"
                  : "/login"
              }
              className="flex items-center justify-center rounded-full p-1.5 text-neutral-800 transition-all duration-200 hover:scale-105 hover:bg-neutral-100 hover:text-[#d70018]"
              aria-label="Tài khoản"
              title={user ? `${user.name} (${user.role})` : "Đăng nhập / Đăng ký"}
            >
              <User className="h-6 w-6 stroke-[1.75]" />
            </Link>
            <div className="invisible absolute right-0 top-full z-50 w-56 translate-y-2 rounded-lg border border-neutral-200 bg-white py-1.5 opacity-0 shadow-xl transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
              {user ? (
                <>
                  <div className="border-b border-neutral-100 px-3.5 py-2">
                    <p className="truncate text-xs font-bold text-neutral-900">
                      {user.name}
                    </p>
                    <p className="truncate text-[11px] text-neutral-500">
                      {user.email}
                    </p>
                    <span className="mt-1 inline-block rounded bg-neutral-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-neutral-700">
                      {user.role}
                    </span>
                  </div>
                  {(user.role === "admin" || user.role === "staff") && (
                    <Link
                      href="/admin"
                      className="block px-3.5 py-2 text-xs font-semibold text-neutral-700 hover:bg-red-50 hover:text-[#d70018]"
                    >
                      Quản trị cửa hàng
                    </Link>
                  )}
                  <Link
                    href="/account"
                    className="block px-3.5 py-2 text-xs font-semibold text-neutral-700 hover:bg-red-50 hover:text-[#d70018]"
                  >
                    Quản lý tài khoản
                  </Link>
                  <Link
                    href="/pages/khach-hang"
                    className="block px-3.5 py-2 text-xs font-semibold text-neutral-700 hover:bg-red-50 hover:text-[#d70018]"
                  >
                    Chính sách khách hàng
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="block w-full border-t border-neutral-100 px-3.5 py-2 text-left text-xs font-semibold text-red-600 hover:bg-red-50"
                  >
                    Đăng xuất
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="block px-3.5 py-2 text-xs font-semibold text-neutral-700 hover:bg-red-50 hover:text-[#d70018]"
                  >
                    Đăng nhập
                  </Link>
                  <Link
                    href="/login"
                    className="block px-3.5 py-2 text-xs font-semibold text-neutral-700 hover:bg-red-50 hover:text-[#d70018]"
                  >
                    Đăng ký tài khoản
                  </Link>
                  <Link
                    href="/pages/khach-hang"
                    className="block border-t border-neutral-100 px-3.5 py-2 text-xs font-semibold text-neutral-700 hover:bg-red-50 hover:text-[#d70018]"
                  >
                    Chính sách khách hàng
                  </Link>
                </>
              )}
            </div>
          </div>

          <button
            onClick={openCart}
            className="relative flex items-center justify-center rounded-full p-1.5 text-neutral-800 transition-all duration-200 hover:scale-105 hover:bg-neutral-100 hover:text-[#d70018]"
            aria-label="Giỏ hàng"
            title="Giỏ hàng"
          >
            <ShoppingBag className="h-6 w-6 stroke-[1.75]" />
            <span
              className={`absolute -right-1.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#d70018] px-1 text-[10px] font-bold leading-none text-white transition-transform duration-200 ${
                totalItems > 0 ? "scale-100" : "scale-90 opacity-85"
              }`}
            >
              {totalItems}
            </span>
          </button>
        </div>
      </div>

      {/* Category Menu Bar */}
      <nav className="border-t border-neutral-100 bg-transparent">
        <div className="mx-auto flex max-w-7xl items-center justify-start gap-0.5 overflow-x-auto px-4 lg:overflow-visible lg:justify-center">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href.split("?")[0]);
            return (
              <div key={item.label} className="group relative shrink-0">
                <Link
                  href={item.href}
                  className={`relative flex items-center gap-1 whitespace-nowrap px-2.5 py-2.5 text-[11.5px] font-bold tracking-tight transition-colors duration-200 after:absolute after:bottom-0 after:left-0 after:h-[2px] after:w-full after:origin-left after:bg-[#d70018] after:transition-transform after:duration-200 ${
                    isActive
                      ? "after:scale-x-100"
                      : "after:scale-x-0 group-hover:after:scale-x-100"
                  } ${
                    item.highlight || isActive
                      ? "text-[#d70018]"
                      : "text-neutral-800 hover:text-[#d70018]"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.children && (
                    <ChevronDown className="h-3 w-3 opacity-75 transition-transform duration-200 group-hover:rotate-180" />
                  )}
                </Link>

                {item.children && (
                  <div className="invisible absolute left-0 top-full z-50 min-w-[210px] translate-y-2 rounded-b-lg border border-neutral-200 bg-white py-1.5 opacity-0 shadow-xl transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100">
                    {item.children.map((sub) => (
                      <Link
                        key={sub.href}
                        href={sub.href}
                        className="block px-4 py-2 text-xs font-semibold text-neutral-700 transition-colors hover:bg-red-50 hover:pl-5 hover:text-[#d70018]"
                      >
                        {sub.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
