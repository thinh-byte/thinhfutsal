"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { CATEGORY_LABELS, formatVND } from "@/lib/format";
import ProductCard from "@/components/ProductCard";
import type { Product } from "@/lib/types";

export default function ProductDetailClient({
  product,
  related,
}: {
  product: Product;
  related: Product[];
}) {
  const { addItem } = useCart();
  const router = useRouter();
  const availableSizes = product.sizes.filter((s) => s.stock > 0);
  const [selectedSize, setSelectedSize] = useState(
    availableSizes[0]?.size || product.sizes[0]?.size || ""
  );
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const currentStock =
    product.sizes.find((s) => s.size === selectedSize)?.stock ?? 0;

  const handleAdd = (goCheckout: boolean) => {
    if (!selectedSize || currentStock <= 0) return;
    addItem(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        sole_type: product.sole_type,
        size: selectedSize,
        price: product.price,
        original_price: product.original_price,
        image: product.images[0] || "",
        maxStock: currentStock,
      },
      quantity
    );
    if (goCheckout) {
      router.push("/checkout");
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-slate-500">
        <Link href="/" className="hover:text-red-600">
          Trang chủ
        </Link>
        <span>/</span>
        <Link
          href={`/collections?category=${product.category}`}
          className="hover:text-red-600"
        >
          {CATEGORY_LABELS[product.category] || product.category}
        </Link>
        <span>/</span>
        <span className="font-semibold text-slate-800">{product.name}</span>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="relative aspect-[5/4] overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
            <img
              src={product.images[activeImage] || product.images[0]}
              alt={product.name}
              className="h-full w-full object-cover"
            />
            {product.discount_percent > 0 && (
              <span className="absolute left-4 top-4 rounded-xl bg-red-600 px-3 py-1 text-xs font-extrabold text-white shadow">
                GIẢM {product.discount_percent}%
              </span>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="mt-3 flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImage(idx)}
                  className={`h-20 w-24 overflow-hidden rounded-xl border-2 ${
                    activeImage === idx
                      ? "border-red-600"
                      : "border-slate-200 opacity-75 hover:opacity-100"
                  }`}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-bold uppercase text-white">
              {product.brand}
            </span>
            <span className="rounded-lg bg-red-50 px-2.5 py-1 text-xs font-bold text-red-600">
              Đế {product.sole_type}
            </span>
            {product.badge && (
              <span className="rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-800">
                {product.badge}
              </span>
            )}
          </div>

          <h1 className="mt-3 text-2xl font-black tracking-tight text-slate-900 sm:text-3xl">
            {product.name}
          </h1>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-black text-red-600">
              {formatVND(product.price)}
            </span>
            {product.original_price > product.price && (
              <span className="text-base text-slate-400 line-through">
                {formatVND(product.original_price)}
              </span>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            {product.description}
          </p>

          {/* Size Selector */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-bold text-slate-900">
                Chọn Size:{" "}
                <span className="text-red-600">
                  {selectedSize} {currentStock > 0 ? `(Còn ${currentStock} đôi)` : "(Hết hàng)"}
                </span>
              </span>
              <span className="flex items-center gap-1 text-xs font-semibold text-slate-500">
                <Ruler className="h-3.5 w-3.5" /> Chuẩn size EU
              </span>
            </div>

            <div className="mt-2.5 flex flex-wrap gap-2">
              {product.sizes.map((s) => {
                const out = s.stock <= 0;
                const active = selectedSize === s.size;
                return (
                  <button
                    key={s.size}
                    disabled={out}
                    onClick={() => {
                      setSelectedSize(s.size);
                      setQuantity(1);
                    }}
                    className={`min-w-[3.2rem] rounded-xl border px-3.5 py-2 text-sm font-bold transition ${
                      out
                        ? "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-300 line-through"
                        : active
                        ? "border-red-600 bg-red-600 text-white shadow-sm"
                        : "border-slate-300 bg-white text-slate-800 hover:border-slate-900"
                    }`}
                  >
                    {s.size}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + Actions */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="flex items-center rounded-xl border border-slate-300 bg-white">
              <button
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="p-3 text-slate-700 hover:bg-slate-100 rounded-l-xl"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-bold">
                {quantity}
              </span>
              <button
                onClick={() =>
                  setQuantity((q) => Math.min(Math.max(1, currentStock), q + 1))
                }
                className="p-3 text-slate-700 hover:bg-slate-100 rounded-r-xl"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              onClick={() => handleAdd(false)}
              disabled={currentStock <= 0}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-slate-900 bg-white px-5 py-3 text-sm font-bold uppercase text-slate-900 hover:bg-slate-900 hover:text-white disabled:opacity-40"
            >
              <ShoppingBag className="h-4 w-4" />
              Thêm vào giỏ
            </button>

            <button
              onClick={() => handleAdd(true)}
              disabled={currentStock <= 0}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold uppercase text-white shadow-sm hover:bg-red-700 disabled:opacity-40"
            >
              Mua ngay
            </button>
          </div>

          {/* Guarantees */}
          <div className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:grid-cols-2">
            <div className="flex items-center gap-2.5 text-xs text-slate-700">
              <ShieldCheck className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>Chính hãng 100%, bảo hành keo trọn đời</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-700">
              <Truck className="h-4 w-4 text-sky-600 shrink-0" />
              <span>Freeship đơn từ 1.000.000₫ toàn quốc</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-700">
              <CheckCircle2 className="h-4 w-4 text-red-600 shrink-0" />
              <span>Đổi size miễn phí trong 7 ngày</span>
            </div>
            <div className="flex items-center gap-2.5 text-xs text-slate-700">
              <CreditCard className="h-4 w-4 text-amber-600 shrink-0" />
              <span>Hỗ trợ trả góp 0% qua Fundiin</span>
            </div>
          </div>

          {/* Technical Specs */}
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5">
            <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-900">
              Thông số kỹ thuật
            </h2>
            <dl className="mt-3 divide-y divide-slate-100 text-sm">
              {product.specs.upper && (
                <div className="flex justify-between py-2">
                  <dt className="text-slate-500">Upper (Thân giày)</dt>
                  <dd className="font-semibold text-slate-900">{product.specs.upper}</dd>
                </div>
              )}
              {product.specs.sole && (
                <div className="flex justify-between py-2">
                  <dt className="text-slate-500">Mặt đế</dt>
                  <dd className="font-semibold text-slate-900">{product.specs.sole}</dd>
                </div>
              )}
              {product.specs.weight && (
                <div className="flex justify-between py-2">
                  <dt className="text-slate-500">Trọng lượng</dt>
                  <dd className="font-semibold text-slate-900">{product.specs.weight}</dd>
                </div>
              )}
              {product.specs.fit && (
                <div className="flex justify-between py-2">
                  <dt className="text-slate-500">Form giày</dt>
                  <dd className="font-semibold text-slate-900">{product.specs.fit}</dd>
                </div>
              )}
              {product.specs.origin && (
                <div className="flex justify-between py-2">
                  <dt className="text-slate-500">Xuất xứ</dt>
                  <dd className="font-semibold text-slate-900">{product.specs.origin}</dd>
                </div>
              )}
            </dl>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-xl font-black uppercase tracking-tight text-slate-900">
            Sản phẩm tương tự
          </h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
