"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, CreditCard, ShieldCheck, Tag, Truck } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatVND } from "@/lib/format";
import type { Order, PaymentMethod } from "@/lib/types";

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState("TP. Hồ Chí Minh");
  const [note, setNote] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponMsg, setCouponMsg] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<Order | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    fetch("/api/account")
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          data: {
            user?: {
              name?: string;
              email?: string;
              phone?: string | null;
              shipping_address?: string | null;
              city?: string | null;
            };
          } | null
        ) => {
          if (!data?.user) return;
          setIsLoggedIn(true);
          if (data.user.name) setCustomerName((prev) => prev || data.user!.name!);
          if (data.user.email) setCustomerEmail((prev) => prev || data.user!.email!);
          if (data.user.phone) setCustomerPhone((prev) => prev || data.user!.phone!);
          if (data.user.shipping_address)
            setShippingAddress((prev) => prev || data.user!.shipping_address!);
          if (data.user.city) setCity(data.user.city);
        }
      )
      .catch(() => {})
      .finally(() => setAuthChecked(true));
  }, []);

  const shippingFee = subtotal >= 1000000 || subtotal === 0 ? 0 : 30000;
  const total = Math.max(0, subtotal - discountAmount + shippingFee);

  const handleApplyCoupon = async () => {
    setCouponMsg(null);
    if (!couponInput.trim()) return;
    try {
      const res = await fetch("/api/coupons/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: couponInput.trim(), subtotal }),
      });
      const data = (await res.json()) as {
        code?: string;
        discountAmount?: number;
        message?: string;
        error?: string;
      };
      if (!res.ok) {
        setAppliedCoupon(null);
        setDiscountAmount(0);
        setCouponMsg({
          type: "err",
          text: data.error || "Mã giảm giá không hợp lệ",
        });
        return;
      }
      setAppliedCoupon(data.code || couponInput.trim().toUpperCase());
      setDiscountAmount(data.discountAmount || 0);
      setCouponMsg({
        type: "ok",
        text: data.message || "Áp dụng mã thành công",
      });
    } catch {
      setCouponMsg({ type: "err", text: "Lỗi kết nối khi kiểm tra mã" });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (items.length === 0) return;

    const normalizedPhone = customerPhone.replace(/[\s.-]/g, "");
    if (customerName.trim().length < 2) {
      setErrorMsg("Vui lòng nhập họ tên đầy đủ (tối thiểu 2 ký tự).");
      return;
    }
    if (!/^0\d{9}$/.test(normalizedPhone)) {
      setErrorMsg("Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0.");
      return;
    }
    if (shippingAddress.trim().length < 5) {
      setErrorMsg("Vui lòng nhập địa chỉ giao hàng chi tiết (tối thiểu 5 ký tự).");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer_name: customerName,
          customer_phone: customerPhone,
          customer_email: customerEmail,
          shipping_address: shippingAddress,
          city,
          note,
          payment_method: paymentMethod,
          coupon_code: appliedCoupon,
          items: items.map((x) => ({
            productId: x.productId,
            size: x.size,
            quantity: x.quantity,
          })),
        }),
      });
      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        setErrorMsg(data.error || "Đặt hàng thất bại, vui lòng thử lại.");
        return;
      }
      setCreatedOrder(data.order);
      clearCart();
    } catch {
      setErrorMsg("Lỗi kết nối máy chủ khi tạo đơn hàng.");
    } finally {
      setSubmitting(false);
    }
  };

  if (createdOrder) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-600" />
          <h1 className="mt-4 text-2xl font-black text-slate-900">
            Đặt hàng thành công!
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Cảm ơn <strong>{createdOrder.customer_name}</strong> đã tin tưởng
            ThinhFutsal. Mã đơn hàng của bạn là:
          </p>
          <div className="mt-4 inline-block rounded-xl bg-slate-900 px-5 py-2 font-mono text-lg font-black tracking-wider text-amber-300">
            {createdOrder.order_code}
          </div>

          <div className="mt-6 rounded-2xl bg-slate-50 p-4 text-left text-sm">
            <p>
              <span className="text-slate-500">Số điện thoại:</span>{" "}
              <strong>{createdOrder.customer_phone}</strong>
            </p>
            <p className="mt-1">
              <span className="text-slate-500">Địa chỉ:</span>{" "}
              <strong>
                {createdOrder.shipping_address}, {createdOrder.city}
              </strong>
            </p>
            <p className="mt-1">
              <span className="text-slate-500">Thanh toán:</span>{" "}
              <strong>{createdOrder.payment_method}</strong>
            </p>
            <p className="mt-1">
              <span className="text-slate-500">Tổng thanh toán:</span>{" "}
              <strong className="text-red-600">
                {formatVND(createdOrder.total)}
              </strong>
            </p>
          </div>

          {createdOrder.payment_method === "BANK_TRANSFER" && (
            <div className="mt-5 rounded-2xl border border-blue-200 bg-blue-50/50 p-4 text-center">
              <p className="text-xs font-bold uppercase text-blue-800">
                Quét mã VietQR để thanh toán chuyển khoản
              </p>
              <img
                src={`https://img.vietqr.io/image/MB-0901377722-compact2.png?amount=${createdOrder.total}&addInfo=${encodeURIComponent(
                  createdOrder.order_code
                )}`}
                alt="VietQR Thanh toán"
                className="mx-auto mt-3 h-48 w-48 rounded-xl border border-blue-200 bg-white p-2 object-contain"
              />
              <p className="mt-2 text-xs text-slate-600">
                Nội dung chuyển khoản:{" "}
                <strong className="font-mono text-slate-900">
                  {createdOrder.order_code}
                </strong>
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/collections"
              className="rounded-xl bg-red-600 px-6 py-3 text-sm font-bold text-white hover:bg-red-700"
            >
              Tiếp tục mua sắm
            </Link>
            <Link
              href="/account"
              className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-bold text-slate-700 hover:bg-slate-100"
            >
              Xem lịch sử đơn hàng
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (authChecked && !isLoggedIn) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-2xl font-black text-slate-900">Yêu cầu đăng nhập</h1>
        <p className="mt-2 text-sm text-slate-500">
          Vui lòng đăng nhập tài khoản để tiến hành đặt hàng và theo dõi đơn hàng.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-block rounded-xl bg-red-600 px-6 py-3 text-sm font-bold text-white hover:bg-red-700"
        >
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center">
        <h1 className="text-2xl font-black text-slate-900">Giỏ hàng trống</h1>
        <p className="mt-2 text-sm text-slate-500">
          Hãy chọn cho mình một đôi giày ưng ý trước khi thanh toán.
        </p>
        <Link
          href="/collections"
          className="mt-5 inline-block rounded-xl bg-red-600 px-6 py-3 text-sm font-bold text-white hover:bg-red-700"
        >
          Xem sản phẩm
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-black uppercase tracking-tight text-slate-900">
        Thanh toán &amp; Giao hàng
      </h1>

      <form onSubmit={handleSubmit} className="mt-6 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-extrabold uppercase text-slate-900">
              1. Thông tin người nhận
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-600">
                  Họ và tên *
                </label>
                <input
                  required
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-red-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">
                  Số điện thoại *
                </label>
                <input
                  required
                  type="tel"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="0909 123 456"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-red-500 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600">
                  Email (tuỳ chọn)
                </label>
                <input
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="email@example.com"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-red-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">
                  Tỉnh / Thành phố *
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm focus:border-red-500 focus:outline-none"
                >
                  <option>TP. Hồ Chí Minh</option>
                  <option>Hà Nội</option>
                  <option>Đà Nẵng</option>
                  <option>Cần Thơ</option>
                  <option>Bình Dương</option>
                  <option>Đồng Nai</option>
                  <option>Tỉnh thành khác</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">
                  Địa chỉ chi tiết *
                </label>
                <input
                  required
                  type="text"
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Số nhà, đường, phường/xã..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:border-red-500 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600">
                  Ghi chú đơn hàng
                </label>
                <textarea
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Ví dụ: Giao giờ hành chính, kiểm tra hàng trước khi thanh toán..."
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-red-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-extrabold uppercase text-slate-900">
              2. Phương thức thanh toán
            </h2>
            <div className="mt-4 space-y-3">
              {[
                {
                  id: "COD" as const,
                  title: "Thanh toán khi nhận hàng (COD)",
                  desc: "Kiểm tra đúng mẫu, đúng size trước khi trả tiền.",
                  icon: Truck,
                },
                {
                  id: "BANK_TRANSFER" as const,
                  title: "Chuyển khoản ngân hàng / VietQR",
                  desc: "Xác nhận đơn tức thì, giao hàng ưu tiên.",
                  icon: ShieldCheck,
                },
                {
                  id: "FUNDIIN" as const,
                  title: "Trả góp 0% qua Fundiin (3 kỳ)",
                  desc: "Duyệt nhanh 30 giây, không cần thẻ tín dụng.",
                  icon: CreditCard,
                },
              ].map((m) => {
                const Icon = m.icon;
                const active = paymentMethod === m.id;
                return (
                  <label
                    key={m.id}
                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                      active
                        ? "border-red-600 bg-red-50/40"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      checked={active}
                      onChange={() => setPaymentMethod(m.id)}
                      className="mt-1 accent-red-600"
                    />
                    <Icon className="mt-0.5 h-5 w-5 text-red-600 shrink-0" />
                    <div>
                      <p className="text-sm font-bold text-slate-900">{m.title}</p>
                      <p className="text-xs text-slate-500">{m.desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        </div>

        {/* Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-extrabold uppercase text-slate-900">
              Đơn hàng ({items.length} sản phẩm)
            </h2>

            <ul className="mt-4 max-h-72 space-y-3 overflow-y-auto divide-y divide-slate-100">
              {items.map((item) => (
                <li
                  key={`${item.productId}-${item.size}`}
                  className="flex items-center gap-3 pt-3 first:pt-0"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-14 w-16 rounded-lg bg-slate-100 object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {item.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Size {item.size} × {item.quantity}
                    </p>
                  </div>
                  <span className="text-sm font-bold text-slate-900">
                    {formatVND(item.price * item.quantity)}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-5 border-t border-slate-200 pt-4">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Mã giảm giá (THINH50K, FUTSAL10)"
                    className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-sm uppercase focus:border-red-500 focus:outline-none"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold uppercase text-white hover:bg-slate-800"
                >
                  Áp dụng
                </button>
              </div>
              {couponMsg && (
                <p
                  className={`mt-1.5 text-xs font-medium ${
                    couponMsg.type === "ok"
                      ? "text-emerald-600"
                      : "text-red-600"
                  }`}
                >
                  {couponMsg.text}
                </p>
              )}
            </div>

            <div className="mt-5 space-y-2 border-t border-slate-200 pt-4 text-sm">
              <div className="flex justify-between text-slate-600">
                <span>Tạm tính</span>
                <span>{formatVND(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold">
                  <span>Giảm giá ({appliedCoupon})</span>
                  <span>-{formatVND(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-slate-600">
                <span>Phí vận chuyển</span>
                <span>{shippingFee === 0 ? "Miễn phí" : formatVND(shippingFee)}</span>
              </div>
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-black text-slate-900">
                <span>Tổng cộng</span>
                <span className="text-xl text-red-600">{formatVND(total)}</span>
              </div>
            </div>

            {errorMsg && (
              <div className="mt-4 rounded-xl bg-red-50 p-3 text-xs font-semibold text-red-600">
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-5 w-full rounded-xl bg-red-600 py-3.5 text-sm font-black uppercase tracking-wide text-white shadow-sm hover:bg-red-700 disabled:opacity-50"
            >
              {submitting ? "Đang xử lý đơn hàng..." : "Hoàn tất đặt hàng"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
