"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Filter, RotateCcw, SlidersHorizontal, Tag, X } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import { CATEGORY_LABELS, formatVND } from "@/lib/format";
import type { Product } from "@/lib/types";

interface InitialFilters {
  q?: string;
  category?: string;
  brand?: string;
  sole?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
}

const BRANDS = [
  "all",
  "Nike",
  "Mizuno",
  "Adidas",
  "Joma",
  "Asics",
  "Kamito",
  "Kelme",
  "Puma",
  "Zocker",
];
const SOLES = ["all", "TF", "IC", "FG", "ACC"];
const SIZES = [
  "",
  "38",
  "38.5",
  "39",
  "39.5",
  "40",
  "40.5",
  "41",
  "41.5",
  "42",
  "42.5",
  "43",
  "44",
];
const MAX_PRICE_CEILING = 10000000;
const PRODUCTS_PER_PAGE = 24;

export default function CollectionsClient({
  products,
  initialFilters,
}: {
  products: Product[];
  initialFilters: InitialFilters;
}) {
  const [search, setSearch] = useState(initialFilters.q || "");
  const [category, setCategory] = useState(initialFilters.category || "all");
  const [brand, setBrand] = useState(initialFilters.brand || "all");
  const [sole, setSole] = useState(initialFilters.sole || "all");
  const [size, setSize] = useState("");
  const [onSaleOnly, setOnSaleOnly] = useState(false);
  const [minPrice, setMinPrice] = useState<number>(
    Number(initialFilters.minPrice || 0)
  );
  const [maxPrice, setMaxPrice] = useState<number>(
    Number(initialFilters.maxPrice || MAX_PRICE_CEILING)
  );
  const [sort, setSort] = useState(initialFilters.sort || "newest");
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setSearch(initialFilters.q || "");
    setCategory(initialFilters.category || "all");
    setBrand(initialFilters.brand || "all");
    setSole(initialFilters.sole || "all");
    setMinPrice(Number(initialFilters.minPrice || 0));
    setMaxPrice(Number(initialFilters.maxPrice || MAX_PRICE_CEILING));
    setSort(initialFilters.sort || "newest");
    setPage(1);
  }, [initialFilters]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = products.filter((p) => {
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.brand.toLowerCase().includes(q) &&
        !p.sole_type.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (category !== "all" && p.category !== category) return false;
      if (brand !== "all" && p.brand.toLowerCase() !== brand.toLowerCase()) {
        return false;
      }
      if (sole !== "all" && p.sole_type.toLowerCase() !== sole.toLowerCase()) {
        return false;
      }
      if (size && !p.sizes.some((s) => s.size === size && s.stock > 0)) {
        return false;
      }
      if (onSaleOnly && p.discount_percent <= 0) return false;
      if (minPrice > 0 && p.price < minPrice) return false;
      if (maxPrice < MAX_PRICE_CEILING && p.price > maxPrice) return false;
      return true;
    });

    if (sort === "price_asc") {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sort === "price_desc") {
      return [...list].sort((a, b) => b.price - a.price);
    }
    if (sort === "discount_desc") {
      return [...list].sort((a, b) => b.discount_percent - a.discount_percent);
    }
    return list;
  }, [
    products,
    search,
    category,
    brand,
    sole,
    size,
    onSaleOnly,
    minPrice,
    maxPrice,
    sort,
  ]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PRODUCTS_PER_PAGE));
  const safePage = Math.min(page, totalPages);
  const pagedProducts = filtered.slice(
    (safePage - 1) * PRODUCTS_PER_PAGE,
    safePage * PRODUCTS_PER_PAGE
  );

  const changePage = (nextPage: number) => {
    setPage(nextPage);
    document
      .getElementById("collections-top")
      ?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const resetFilters = () => {
    setSearch("");
    setCategory("all");
    setBrand("all");
    setSole("all");
    setSize("");
    setOnSaleOnly(false);
    setMinPrice(0);
    setMaxPrice(MAX_PRICE_CEILING);
    setSort("newest");
    setPage(1);
  };

  const activeChips: Array<{ label: string; onClear: () => void }> = [];
  if (search.trim()) {
    activeChips.push({
      label: `Từ khóa: "${search.trim()}"`,
      onClear: () => {
        setSearch("");
        setPage(1);
      },
    });
  }
  if (category !== "all") {
    activeChips.push({
      label: CATEGORY_LABELS[category] || category,
      onClear: () => {
        setCategory("all");
        setPage(1);
      },
    });
  }
  if (brand !== "all") {
    activeChips.push({
      label: `Hãng: ${brand}`,
      onClear: () => {
        setBrand("all");
        setPage(1);
      },
    });
  }
  if (sole !== "all") {
    activeChips.push({
      label: `Đế: ${sole}`,
      onClear: () => {
        setSole("all");
        setPage(1);
      },
    });
  }
  if (size) {
    activeChips.push({
      label: `Size ${size}`,
      onClear: () => {
        setSize("");
        setPage(1);
      },
    });
  }
  if (onSaleOnly) {
    activeChips.push({
      label: "Đang giảm giá",
      onClear: () => {
        setOnSaleOnly(false);
        setPage(1);
      },
    });
  }
  if (minPrice > 0 || maxPrice < MAX_PRICE_CEILING) {
    activeChips.push({
      label: `Giá: ${formatVND(minPrice)} – ${
        maxPrice >= MAX_PRICE_CEILING ? "Trở lên" : formatVND(maxPrice)
      }`,
      onClear: () => {
        setMinPrice(0);
        setMaxPrice(MAX_PRICE_CEILING);
        setPage(1);
      },
    });
  }

  const priceHeading =
    minPrice === 0 && maxPrice === 1000000
      ? "Giày Đá Bóng Dưới 1 Triệu"
      : minPrice === 1000000 && maxPrice === 2000000
      ? "Giày Đá Bóng Từ 1 Đến 2 Triệu"
      : minPrice === 2000000 && maxPrice === 3000000
      ? "Giày Đá Bóng Từ 2 Đến 3 Triệu"
      : minPrice === 3000000 && maxPrice >= MAX_PRICE_CEILING
      ? "Giày Đá Bóng Trên 3 Triệu"
      : null;

  const startIdx =
    filtered.length === 0 ? 0 : (safePage - 1) * PRODUCTS_PER_PAGE + 1;
  const endIdx = Math.min(filtered.length, safePage * PRODUCTS_PER_PAGE);

  return (
    <div id="collections-top" className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-slate-900">
            {priceHeading ||
              (category !== "all"
                ? CATEGORY_LABELS[category] || "Sản phẩm"
                : "Tất cả sản phẩm")}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Hiển thị{" "}
            <strong>
              {startIdx}–{endIdx}
            </strong>{" "}
            trong <strong>{filtered.length}</strong> sản phẩm chính hãng
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFiltersOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-800 lg:hidden"
          >
            <Filter className="h-4 w-4 text-red-600" />
            Bộ lọc {activeChips.length > 0 ? `(${activeChips.length})` : ""}
          </button>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-slate-500" />
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-800 focus:border-red-500 focus:outline-none"
            >
              <option value="newest">Mới nhất</option>
              <option value="price_asc">Giá: Thấp đến Cao</option>
              <option value="price_desc">Giá: Cao đến Thấp</option>
              <option value="discount_desc">Giảm giá nhiều nhất</option>
            </select>
          </div>
        </div>
      </div>

      {/* Active Filter Chips */}
      {activeChips.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-500">Đang lọc:</span>
          {activeChips.map((chip) => (
            <button
              key={chip.label}
              type="button"
              onClick={chip.onClear}
              className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              {chip.label}
              <X className="h-3 w-3" />
            </button>
          ))}
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-semibold text-slate-500 underline hover:text-red-600"
          >
            Xóa tất cả
          </button>
        </div>
      )}

      <div className="mt-6 grid gap-8 lg:grid-cols-4">
        {/* Sidebar Filters */}
        <aside
          className={`${
            mobileFiltersOpen ? "block" : "hidden"
          } lg:block lg:sticky lg:top-28 space-y-5 rounded-2xl border border-slate-200 bg-white p-5 h-fit`}
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-bold uppercase text-slate-900">
              <Filter className="h-4 w-4 text-red-600" /> Bộ lọc
            </span>
            <button
              onClick={resetFilters}
              className="flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-red-600"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Đặt lại
            </button>
          </div>

          <div>
            <label className="text-xs font-bold uppercase text-slate-500">
              Từ khóa
            </label>
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Tìm tên giày..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:border-red-500 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => {
              setOnSaleOnly((v) => !v);
              setPage(1);
            }}
            className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-bold transition ${
              onSaleOnly
                ? "border-red-500 bg-red-50 text-red-700"
                : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
            }`}
          >
            <span className="flex items-center gap-1.5">
              <Tag className="h-3.5 w-3.5" />
              Chỉ hiện sản phẩm giảm giá
            </span>
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                onSaleOnly ? "bg-red-600" : "bg-slate-300"
              }`}
            />
          </button>

          <div>
            <p className="text-xs font-bold uppercase text-slate-500">
              Khoảng giá
            </p>
            <div className="mt-2 space-y-1.5 text-sm">
              {[
                { label: "Tất cả mức giá", min: 0, max: MAX_PRICE_CEILING },
                { label: "Dưới 1 triệu", min: 0, max: 1000000 },
                { label: "Từ 1 - 2 triệu", min: 1000000, max: 2000000 },
                { label: "Từ 2 - 3 triệu", min: 2000000, max: 3000000 },
                { label: "Trên 3 triệu", min: 3000000, max: MAX_PRICE_CEILING },
              ].map((opt) => {
                const active = minPrice === opt.min && maxPrice === opt.max;
                return (
                  <label
                    key={opt.label}
                    className="flex cursor-pointer items-center gap-2 text-slate-700"
                  >
                    <input
                      type="radio"
                      name="priceRange"
                      checked={active}
                      onChange={() => {
                        setMinPrice(opt.min);
                        setMaxPrice(opt.max);
                        setPage(1);
                      }}
                      className="accent-red-600"
                    />
                    <span className={active ? "font-bold text-red-600" : ""}>
                      {opt.label}
                    </span>
                  </label>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase text-slate-500">
              Danh mục sân
            </p>
            <div className="mt-2 space-y-1.5 text-sm">
              {[
                { val: "all", label: "Tất cả" },
                { val: "san-co-nhan-tao", label: "Cỏ nhân tạo (TF)" },
                { val: "futsal-ic", label: "Futsal (IC)" },
                { val: "san-co-tu-nhien", label: "Cỏ tự nhiên (FG)" },
                { val: "phu-kien", label: "Phụ kiện" },
              ].map((opt) => (
                <label
                  key={opt.val}
                  className="flex cursor-pointer items-center gap-2 text-slate-700"
                >
                  <input
                    type="radio"
                    name="category"
                    checked={category === opt.val}
                    onChange={() => {
                      setCategory(opt.val);
                      setPage(1);
                    }}
                    className="accent-red-600"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase text-slate-500">
              Thương hiệu
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {BRANDS.map((b) => (
                <button
                  key={b}
                  onClick={() => {
                    setBrand(b);
                    setPage(1);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    brand.toLowerCase() === b.toLowerCase()
                      ? "bg-red-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {b === "all" ? "Tất cả" : b}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase text-slate-500">Loại đế</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SOLES.map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    setSole(s);
                    setPage(1);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    sole === s
                      ? "bg-slate-900 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {s === "all" ? "Tất cả" : s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase text-slate-500">
              Size còn hàng
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {SIZES.map((sz) => (
                <button
                  key={sz || "all"}
                  onClick={() => {
                    setSize(sz);
                    setPage(1);
                  }}
                  className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                    size === sz
                      ? "bg-red-600 text-white"
                      : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                  }`}
                >
                  {sz || "Mọi size"}
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Product Grid & Pagination */}
        <div className="lg:col-span-3 space-y-6">
          {pagedProducts.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <p className="text-base font-semibold text-slate-700">
                Không tìm thấy sản phẩm phù hợp với bộ lọc.
              </p>
              <button
                onClick={resetFilters}
                className="mt-4 rounded-xl bg-red-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-red-700"
              >
                Xóa bộ lọc
              </button>
            </div>
          ) : (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {pagedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex flex-wrap items-center justify-center gap-1.5 pt-4">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => changePage(safePage - 1)}
                    className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Trước
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (pNum) => (
                      <button
                        key={pNum}
                        type="button"
                        onClick={() => changePage(pNum)}
                        className={`min-w-[36px] rounded-xl px-3 py-2 text-xs font-bold transition ${
                          pNum === safePage
                            ? "bg-[#d70018] text-white shadow-sm"
                            : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                        }`}
                      >
                        {pNum}
                      </button>
                    )
                  )}
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => changePage(safePage + 1)}
                    className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                  >
                    Sau
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
