"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatVND } from "@/lib/format";

const FREE_SHIP_THRESHOLD = 1000000;

export default function CartDrawer() {
  const {
    items,
    isOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    totalItems,
  } = useCart();

  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  if (!isOpen) return null;

  const remainingForFreeShip = Math.max(0, FREE_SHIP_THRESHOLD - subtotal);
  const progress = Math.min(100, (subtotal / FREE_SHIP_THRESHOLD) * 100);
  const totalSavings = items.reduce(
    (sum, i) =>
      sum + Math.max(0, (i.original_price || i.price) - i.price) * i.quantity,
    0
  );
  const estimatedShip = subtotal >= FREE_SHIP_THRESHOLD ? 0 : 30000;

  const copyCoupon = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 1600);
    } catch {}
  };

  return (
    <div className="fixed inset-0 z-[60] flex justify-end bg-slate-950/45 backdrop-blur-sm">
      <div
        className="fixed inset-0"
        onClick={closeCart}
        aria-hidden="true"
      />

      <aside className="animate-fade-in-up relative z-10 flex h-full w-full max-w-[430px] flex-col bg-white shadow-[-20px_0_60px_rgba(0,0,0,0.18)] sm:m-3 sm:h-[calc(100vh-1.5rem)] sm:rounded-3xl sm:overflow-hidden">
        {/* Sleek Minimalist Header */}
        <div className="flex items-center justify-between border-b border-neutral-100 bg-white/90 px-6 py-4 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-neutral-950 text-white shadow-sm">
              <ShoppingBag className="h-4.5 w-4.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-black tracking-tight text-neutral-950">
                  Giỏ hàng
                </h2>
                <span className="rounded-full bg-[#d70018] px-2 py-0.5 text-[11px] font-black text-white">
                  {totalItems}
                </span>
              </div>
              <p className="text-[11px] text-neutral-400">
                ThinhFutsal • Chính hãng 100%
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {items.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  if (confirm("Xóa toàn bộ sản phẩm trong giỏ hàng?")) {
                    clearCart();
                  }
                }}
                className="rounded-full px-3 py-1.5 text-[11px] font-bold text-neutral-400 transition hover:bg-red-50 hover:text-[#d70018]"
              >
                Xóa hết
              </button>
            )}
            <button
              type="button"
              onClick={closeCart}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-neutral-100 text-neutral-600 transition hover:bg-neutral-200 hover:text-neutral-950"
              aria-label="Đóng giỏ hàng"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Modern Freeship Pill Banner */}
        <div className="border-b border-neutral-100 bg-neutral-50/70 px-6 py-3">
          <div className="flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 font-semibold text-neutral-700">
              {remainingForFreeShip === 0 ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-500" />
                  <span className="text-emerald-700">
                    Miễn phí vận chuyển toàn quốc
                  </span>
                </>
              ) : (
                <>
                  <Truck className="h-4 w-4 shrink-0 text-[#d70018]" />
                  <span>
                    Thêm{" "}
                    <strong className="text-[#d70018]">
                      {formatVND(remainingForFreeShip)}
                    </strong>{" "}
                    để Freeship
                  </span>
                </>
              )}
            </div>
            <span className="text-[10px] font-bold tabular-nums text-neutral-400">
              {Math.round(progress)}%
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-neutral-200">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                remainingForFreeShip === 0
                  ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                  : "bg-gradient-to-r from-orange-400 to-[#d70018]"
              }`}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="flex h-20 w-20 items-center justify-center rounded-3xl bg-neutral-100">
                <ShoppingBag className="h-9 w-9 text-neutral-400" />
              </div>
              <p className="mt-4 text-base font-black text-neutral-900">
                Chưa có sản phẩm nào
              </p>
              <p className="mt-1 max-w-[240px] text-xs leading-relaxed text-neutral-500">
                Hãy chọn đôi giày đá bóng yêu thích và thêm vào giỏ để đặt hàng ngay.
              </p>
              <Link
                href="/collections"
                onClick={closeCart}
                className="mt-5 inline-flex items-center gap-2 rounded-full bg-neutral-950 px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#d70018]"
              >
                Khám phá giày ngay
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-neutral-100">
              {items.map((item) => {
                const atMax =
                  item.maxStock !== undefined &&
                  item.maxStock > 0 &&
                  item.quantity >= item.maxStock;
                const discountPct =
                  item.original_price > item.price
                    ? Math.round(
                        ((item.original_price - item.price) /
                          item.original_price) *
                          100
                      )
                    : 0;

                return (
                  <li
                    key={`${item.productId}-${item.size}`}
                    className="group flex gap-3.5 py-4 first:pt-1 last:pb-1"
                  >
                    <Link
                      href={`/products/${item.slug}`}
                      onClick={closeCart}
                      className="relative h-22 w-22 shrink-0 overflow-hidden rounded-2xl bg-neutral-100 ring-1 ring-neutral-200/70"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      {discountPct > 0 && (
                        <span className="absolute left-1.5 top-1.5 rounded-full bg-[#d70018] px-1.5 py-0.5 text-[9px] font-black text-white">
                          -{discountPct}%
                        </span>
                      )}
                    </Link>

                    <div className="flex flex-1 flex-col justify-between min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            href={`/products/${item.slug}`}
                            onClick={closeCart}
                            className="line-clamp-2 text-[13px] font-bold leading-snug text-neutral-900 transition hover:text-[#d70018]"
                          >
                            {item.name}
                          </Link>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-500">
                            <span className="rounded-md bg-neutral-100 px-2 py-0.5 font-bold text-neutral-800">
                              Size {item.size}
                            </span>
                            <span>{item.sole_type}</span>
                            {atMax && (
                              <span className="rounded-md bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                                Tối đa kho
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.productId, item.size)}
                          className="rounded-full p-1.5 text-neutral-300 transition hover:bg-red-50 hover:text-[#d70018]"
                          aria-label="Xóa sản phẩm"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-3 flex items-end justify-between gap-2">
                        <div>
                          <span className="block text-sm font-black tracking-tight text-neutral-950">
                            {formatVND(item.price * item.quantity)}
                          </span>
                          {item.original_price > item.price && (
                            <span className="block text-[10px] text-neutral-400 line-through">
                              {formatVND(item.original_price * item.quantity)}
                            </span>
                          )}
                        </div>

                        <div className="inline-flex items-center rounded-full border border-neutral-200 bg-neutral-50 p-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.size,
                                item.quantity - 1
                              )
                            }
                            className="flex h-6 w-6 items-center justify-center rounded-full text-neutral-600 transition hover:bg-white hover:text-neutral-950 hover:shadow-xs"
                            aria-label="Giảm số lượng"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-extrabold tabular-nums text-neutral-900">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={atMax}
                            onClick={() =>
                              updateQuantity(
                                item.productId,
                                item.size,
                                item.quantity + 1
                              )
                            }
                            className="flex h-6 w-6 items-center justify-center rounded-full text-neutral-600 transition hover:bg-white hover:text-neutral-950 hover:shadow-xs disabled:cursor-not-allowed disabled:opacity-35"
                            aria-label="Tăng số lượng"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Modern Footer Checkout Card */}
        {items.length > 0 && (
          <div className="border-t border-neutral-100 bg-neutral-50/90 px-6 py-5 backdrop-blur-md">
            {/* Click-to-copy coupon pills */}
            <div className="mb-3.5 flex items-center justify-between gap-2 rounded-2xl border border-neutral-200/80 bg-white px-3.5 py-2">
              <span className="text-[11px] font-semibold text-neutral-500">
                Mã ưu đãi:
              </span>
              <div className="flex items-center gap-1.5">
                {["THINH50K", "FUTSAL10"].map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() => copyCoupon(code)}
                    className="inline-flex items-center gap-1 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 font-mono text-[10px] font-black text-neutral-800 transition hover:border-[#d70018] hover:bg-red-50 hover:text-[#d70018]"
                    title="Bấm để sao chép mã"
                  >
                    {code}
                    {copiedCode === code ? (
                      <Check className="h-2.5 w-2.5 text-emerald-600" />
                    ) : (
                      <Copy className="h-2.5 w-2.5 text-neutral-400" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5 text-xs">
              {totalSavings > 0 && (
                <div className="flex items-center justify-between text-emerald-700">
                  <span className="font-medium">Tiết kiệm so với giá gốc</span>
                  <span className="font-bold">-{formatVND(totalSavings)}</span>
                </div>
              )}
              <div className="flex items-center justify-between text-neutral-500">
                <span>Phí vận chuyển</span>
                <span className="font-semibold text-neutral-800">
                  {estimatedShip === 0 ? "Miễn phí" : formatVND(estimatedShip)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-1.5">
                <span className="text-sm font-bold text-neutral-900">
                  Tổng tạm tính
                </span>
                <span className="text-xl font-black tracking-tight text-[#d70018]">
                  {formatVND(subtotal)}
                </span>
              </div>
            </div>

            <Link
              href="/checkout"
              onClick={closeCart}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#111111] via-[#1f1f1f] to-[#d70018] py-3.5 text-xs font-black uppercase tracking-wider text-white shadow-lg transition hover:opacity-95 active:scale-[0.98]"
            >
              Thanh toán ngay • {formatVND(subtotal)}
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
