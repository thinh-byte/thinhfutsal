"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { KeyRound, Package, User as UserIcon } from "lucide-react";
import { formatVND, ORDER_STATUS_LABELS } from "@/lib/format";
import type { Order, User } from "@/lib/types";

export default function AccountPage() {
  const [user, setUser] = useState<User | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"orders" | "profile" | "password">(
    "orders"
  );
  const [orderFilter, setOrderFilter] = useState<
    "all" | "pending" | "active" | "completed" | "returns" | "cancelled"
  >("all");

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [city, setCity] = useState("TP. Hồ Chí Minh");
  const [profileMsg, setProfileMsg] = useState("");
  const [profileErr, setProfileErr] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [passMsg, setPassMsg] = useState("");
  const [passErr, setPassErr] = useState("");
  const [savingPass, setSavingPass] = useState(false);

  const [returningOrderId, setReturningOrderId] = useState<number | null>(null);
  const [returnReason, setReturnReason] = useState("");
  const [submittingReturn, setSubmittingReturn] = useState(false);

  useEffect(() => {
    fetch("/api/account")
      .then(async (res) => {
        if (!res.ok) return null;
        return (await res.json()) as { user: User; orders: Order[] };
      })
      .then((data) => {
        if (data) {
          setUser(data.user);
          setName(data.user.name);
          setPhone(data.user.phone || "");
          setShippingAddress(data.user.shipping_address || "");
          setCity(data.user.city || "TP. Hồ Chí Minh");
          setOrders(data.orders);
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMsg("");
    setProfileErr("");
    setSavingProfile(true);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          shipping_address: shippingAddress,
          city,
        }),
      });
      const data = (await res.json()) as { user?: User; error?: string };
      if (!res.ok) {
        setProfileErr(data.error || "Không thể cập nhật thông tin");
        return;
      }
      if (data.user) setUser(data.user);
      setProfileMsg("Đã cập nhật thông tin cá nhân & địa chỉ mặc định!");
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassMsg("");
    setPassErr("");
    setSavingPass(true);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setPassErr(data.error || "Không thể đổi mật khẩu");
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setPassMsg("Đã đổi mật khẩu thành công!");
    } finally {
      setSavingPass(false);
    }
  };

  const handleCancelOrder = async (orderId: number, orderCode: string) => {
    if (!confirm(`Bạn có chắc muốn hủy đơn hàng ${orderCode}?`)) return;
    const res = await fetch(`/api/orders/${orderId}/cancel`, {
      method: "POST",
    });
    const data = (await res.json()) as { order?: Order; error?: string };
    if (!res.ok) {
      alert(data.error || "Không thể hủy đơn hàng");
      return;
    }
    if (data.order) {
      setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order! : o)));
    }
  };

  const handleReturnRequest = async (orderId: number) => {
    if (returnReason.trim().length < 5) {
      alert("Vui lòng nhập lý do trả hàng (tối thiểu 5 ký tự)");
      return;
    }
    setSubmittingReturn(true);
    try {
      const res = await fetch(`/api/orders/${orderId}/return`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: returnReason.trim() }),
      });
      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok) {
        alert(data.error || "Không thể gửi yêu cầu trả hàng");
        return;
      }
      if (data.order) {
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId ? data.order! : o))
        );
      }
      setReturningOrderId(null);
      setReturnReason("");
    } finally {
      setSubmittingReturn(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center text-sm text-slate-500">
        Đang tải thông tin tài khoản...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-xl font-black text-slate-900">Bạn chưa đăng nhập</h1>
        <p className="mt-2 text-sm text-slate-500">
          Vui lòng đăng nhập để quản lý tài khoản và xem lịch sử đơn hàng.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-block rounded-xl bg-red-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-red-700"
        >
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-slate-900">
            Quản lý tài khoản
          </h1>
          <p className="text-sm text-slate-500">
            {user.email} • Vai trò:{" "}
            <span className="font-bold uppercase text-red-600">{user.role}</span>
          </p>
        </div>
        <Link
          href="/"
          className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold uppercase text-slate-700 hover:bg-slate-100"
        >
          Về trang cửa hàng
        </Link>
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2 border-b border-slate-200">
        <button
          type="button"
          onClick={() => setActiveTab("orders")}
          className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-bold transition ${
            activeTab === "orders"
              ? "border-[#d70018] text-[#d70018]"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          <Package className="h-4 w-4" />
          Đơn hàng của tôi ({orders.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("profile")}
          className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-bold transition ${
            activeTab === "profile"
              ? "border-[#d70018] text-[#d70018]"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          <UserIcon className="h-4 w-4" />
          Thông tin &amp; Địa chỉ
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("password")}
          className={`flex items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-bold transition ${
            activeTab === "password"
              ? "border-[#d70018] text-[#d70018]"
              : "border-transparent text-slate-500 hover:text-slate-900"
          }`}
        >
          <KeyRound className="h-4 w-4" />
          Đổi mật khẩu
        </button>
      </div>

      {activeTab === "orders" && (
        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div className="flex items-center gap-2">
              <Package className="h-5 w-5 text-red-600" />
              <h2 className="text-base font-bold text-slate-900">
                Lịch sử đơn hàng ({orders.length})
              </h2>
            </div>

            <div className="flex flex-wrap gap-1.5 text-xs font-bold">
              {(
                [
                  ["all", "Tất cả"],
                  ["pending", "Chờ xác nhận"],
                  ["active", "Đang xử lý / Giao"],
                  ["completed", "Hoàn thành"],
                  ["returns", "Trả hàng / Hoàn tiền"],
                  ["cancelled", "Đã hủy"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setOrderFilter(key)}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    orderFilter === key
                      ? "bg-[#d70018] text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {(() => {
            const filtered = orders.filter((o) => {
              if (orderFilter === "all") return true;
              if (orderFilter === "pending") return o.status === "pending";
              if (orderFilter === "active")
                return o.status === "confirmed" || o.status === "shipping";
              if (orderFilter === "completed") return o.status === "completed";
              if (orderFilter === "returns")
                return (
                  o.status === "return_requested" ||
                  o.status === "returned" ||
                  o.status === "refunded"
                );
              if (orderFilter === "cancelled") return o.status === "cancelled";
              return true;
            });

            if (filtered.length === 0) {
              return (
                <p className="py-6 text-center text-sm text-slate-500">
                  Không có đơn hàng nào trong mục này.
                </p>
              );
            }

            return (
              <div className="space-y-4">
                {filtered.map((o) => {
              const statusBadge =
                o.status === "completed"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : o.status === "refunded"
                  ? "bg-sky-50 text-sky-700 border-sky-200"
                  : o.status === "returned"
                  ? "bg-indigo-50 text-indigo-700 border-indigo-200"
                  : o.status === "return_requested"
                  ? "bg-orange-50 text-orange-700 border-orange-200"
                  : o.status === "cancelled"
                  ? "bg-red-50 text-red-700 border-red-200"
                  : o.status === "shipping"
                  ? "bg-purple-50 text-purple-700 border-purple-200"
                  : o.status === "confirmed"
                  ? "bg-blue-50 text-blue-700 border-blue-200"
                  : "bg-amber-50 text-amber-700 border-amber-200";

              return (
                <div
                  key={o.id}
                  className="overflow-hidden rounded-xl border border-slate-200 bg-slate-50/40 transition-all duration-300 hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-black text-slate-900 whitespace-nowrap">
                        {o.order_code}
                      </span>
                      <span className="text-xs text-slate-500 whitespace-nowrap">
                        {o.created_at}
                      </span>
                    </div>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap ${statusBadge}`}
                    >
                      {ORDER_STATUS_LABELS[o.status] || o.status}
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 bg-white px-4">
                    {o.items.map((item, idx) => (
                      <div
                        key={`${o.id}-${item.productId}-${item.size}-${idx}`}
                        className="flex items-center justify-between gap-3 py-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {item.image && (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-12 w-12 shrink-0 rounded-lg border border-slate-200 object-cover"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-xs font-bold text-slate-900">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-slate-500">
                              Size {item.size} × {item.quantity}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 text-xs font-bold text-slate-800">
                          {formatVND(item.price * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 bg-slate-50 px-4 py-2.5 text-xs">
                    <span className="text-slate-500">
                      Giao tới: <strong className="text-slate-700">{o.shipping_address}, {o.city}</strong>
                    </span>
                    <div className="flex items-center gap-3">
                      {o.status === "pending" && (
                        <button
                          type="button"
                          onClick={() => handleCancelOrder(o.id, o.order_code)}
                          className="rounded-lg border border-red-300 bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-700 hover:bg-red-100"
                        >
                          Hủy đơn hàng
                        </button>
                      )}
                      {o.status === "completed" && returningOrderId !== o.id && (
                        <button
                          type="button"
                          onClick={() => {
                            setReturningOrderId(o.id);
                            setReturnReason("");
                          }}
                          className="rounded-lg border border-orange-300 bg-orange-50 px-2.5 py-1 text-[11px] font-bold text-orange-700 hover:bg-orange-100"
                        >
                          Yêu cầu trả hàng / Hoàn tiền
                        </button>
                      )}
                      <span className="font-bold text-slate-700">
                        Tổng tiền:{" "}
                        <strong className="text-sm font-black text-[#d70018]">
                          {formatVND(o.total)}
                        </strong>
                      </span>
                    </div>
                  </div>

                  {o.return_reason && (
                    <div className="border-t border-orange-100 bg-orange-50/60 px-4 py-2 text-xs text-orange-800">
                      <strong>Lý do trả hàng:</strong> {o.return_reason}
                    </div>
                  )}

                  {returningOrderId === o.id && (
                    <div className="border-t border-slate-200 bg-white p-4 space-y-2">
                      <label className="block text-xs font-bold text-slate-700">
                        Lý do trả hàng / hoàn tiền
                      </label>
                      <input
                        type="text"
                        value={returnReason}
                        onChange={(e) => setReturnReason(e.target.value)}
                        placeholder="Ví dụ: Giày không vừa size, lỗi keo..."
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs focus:border-slate-900 focus:outline-none"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={submittingReturn}
                          onClick={() => handleReturnRequest(o.id)}
                          className="rounded-lg bg-[#d70018] px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-60"
                        >
                          {submittingReturn ? "Đang gửi..." : "Gửi yêu cầu"}
                        </button>
                        <button
                          type="button"
                          onClick={() => setReturningOrderId(null)}
                          className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                        >
                          Hủy
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
              </div>
            );
          })()}
        </div>
      )}

      {activeTab === "profile" && (
        <form
          onSubmit={handleUpdateProfile}
          className="mt-6 max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-md"
        >
          <div className="flex items-center gap-2 mb-4">
            <UserIcon className="h-5 w-5 text-red-600" />
            <h2 className="text-base font-bold text-slate-900">
              Thông tin cá nhân &amp; Địa chỉ mặc định
            </h2>
          </div>

          {profileMsg && (
            <p className="mb-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
              {profileMsg}
            </p>
          )}
          {profileErr && (
            <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {profileErr}
            </p>
          )}

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Email
              </label>
              <input
                type="email"
                value={user.email}
                disabled
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm text-slate-500"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Họ và tên
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Số điện thoại
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0909..."
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Tỉnh / Thành phố
                </label>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="TP. Hồ Chí Minh"
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Địa chỉ giao hàng mặc định
              </label>
              <input
                type="text"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
                placeholder="Số nhà, tên đường, phường/xã..."
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-red-600 disabled:opacity-60"
            >
              {savingProfile ? "Đang lưu..." : "Lưu thông tin"}
            </button>
          </div>
        </form>
      )}

      {activeTab === "password" && (
        <form
          onSubmit={handleChangePassword}
          className="mt-6 max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition-all duration-300 hover:shadow-md"
        >
          <div className="flex items-center gap-2 mb-4">
            <KeyRound className="h-5 w-5 text-red-600" />
            <h2 className="text-base font-bold text-slate-900">Đổi mật khẩu</h2>
          </div>

          {passMsg && (
            <p className="mb-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
              {passMsg}
            </p>
          )}
          {passErr && (
            <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {passErr}
            </p>
          )}

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mật khẩu hiện tại
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Mật khẩu mới (tối thiểu 6 ký tự)
              </label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm focus:border-slate-900 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              disabled={savingPass}
              className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold uppercase text-white hover:bg-red-600 disabled:opacity-60"
            >
              {savingPass ? "Đang cập nhật..." : "Đổi mật khẩu"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
