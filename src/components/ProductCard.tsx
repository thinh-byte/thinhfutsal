"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatVND } from "@/lib/format";
import type { Product } from "@/lib/types";

export default function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart();
  const availableSizes = product.sizes.filter((s) => s.stock > 0);
  const [selectedSize, setSelectedSize] = useState(
    availableSizes[0]?.size || product.sizes[0]?.size || "41"
  );

  const handleQuickAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!selectedSize) return;
    const stock =
      product.sizes.find((s) => s.size === selectedSize)?.stock ?? 0;
    if (stock <= 0) return;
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
        maxStock: stock,
      },
      1
    );
  };

  return (
    <div className="group flex flex-col overflow-hidden rounded-lg border border-neutral-100 bg-white transition-all duration-300 hover:-translate-y-1 hover:border-neutral-200 hover:shadow-lg">
      <Link
        href={`/products/${product.slug}`}
        className="relative block aspect-square overflow-hidden bg-[#f8f8f8]"
      >
        <img
          src={product.images[0]}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
        {product.discount_percent > 0 && (
          <span className="absolute left-2 top-2 rounded-sm bg-[#d70018] px-2.5 py-1 text-xs font-black tracking-wide text-white shadow-md">
            -{product.discount_percent}%
          </span>
        )}
        {product.badge && (
          <span
            style={{
              backgroundColor: product.badge.toUpperCase().includes("MỚI")
                ? "#f5e614"
                : "#d70018",
              color: product.badge.toUpperCase().includes("MỚI")
                ? "#111111"
                : "#ffffff",
            }}
            className="absolute right-2 top-2 rounded-sm px-2.5 py-1 text-[11px] font-black uppercase tracking-wide shadow-md"
          >
            {product.badge}
          </span>
        )}
        <span className="absolute bottom-2 right-2 rounded bg-white/90 px-1.5 py-0.5 text-[10px] font-bold text-neutral-700 shadow-sm">
          {product.sole_type}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-3">
        <Link
          href={`/products/${product.slug}`}
          className="line-clamp-2 min-h-[2.4rem] text-[13px] font-semibold leading-snug text-neutral-900 hover:text-[#d70018]"
        >
          {product.name}
        </Link>

        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-[14px] font-extrabold text-[#d70018]">
            {formatVND(product.price)}
          </span>
          {product.original_price > product.price && (
            <span className="text-xs text-neutral-400 line-through">
              {formatVND(product.original_price)}
            </span>
          )}
        </div>

        <div className="mt-2 flex flex-wrap gap-1">
          {product.sizes.slice(0, 5).map((s) => {
            const out = s.stock <= 0;
            const active = selectedSize === s.size;
            return (
              <button
                key={s.size}
                type="button"
                disabled={out}
                onClick={() => setSelectedSize(s.size)}
                className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold transition ${
                  out
                    ? "cursor-not-allowed border-neutral-100 bg-neutral-50 text-neutral-300 line-through"
                    : active
                    ? "border-[#d70018] bg-red-50 text-[#d70018]"
                    : "border-neutral-200 text-neutral-600 hover:border-neutral-400"
                }`}
              >
                {s.size}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleQuickAdd}
          disabled={availableSizes.length === 0}
          className="mt-3 flex w-full items-center justify-center gap-1.5 rounded bg-[#111111] py-2 text-[11px] font-bold uppercase tracking-wide text-white transition-all duration-200 hover:bg-[#d70018] active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-neutral-300"
        >
          <ShoppingBag className="h-3.5 w-3.5" />
          {availableSizes.length === 0 ? "Hết hàng" : "Thêm vào giỏ"}
        </button>
      </div>
    </div>
  );
}
