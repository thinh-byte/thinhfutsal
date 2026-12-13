"use client";

import React, { useState } from "react";
import { CheckCircle2, Mail, MapPin, Phone } from "lucide-react";

const STORES = [
  { name: "THF I", phone: "0968851902", address: "Linh Xuân, Thủ Đức" },
  { name: "THF II", phone: "0901 710 730", address: "32A Thạch Thị Thanh, P. Tân Định, Q. 1, TP. HCM" },
  { name: "THF III", phone: "0901 710 780", address: "48 Phạm Văn Bạch, P. Tân Sơn, Q. Gò Vấp, TP. HCM" },
];

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="text-center">
        <h1 className="text-2xl font-black uppercase tracking-wide text-neutral-900 sm:text-3xl">
          LIÊN HỆ VỚI CHÚNG TÔI
        </h1>
        <div className="mx-auto mt-2 h-[3px] w-16 bg-[#d70018]" />
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {/* Contact Info */}
        <div className="space-y-5 rounded-xl border border-neutral-200 bg-white p-6">
          <h2 className="text-base font-black uppercase text-neutral-900">
            Thông tin hỗ trợ
          </h2>

          <p className="flex items-center gap-3 text-sm text-neutral-700">
            <Mail className="h-4 w-4 text-[#d70018] shrink-0" />
            <span>Email: <a href="mailto:support@thinhfutsal.vn" className="font-semibold hover:text-[#d70018]">support@thinhfutsal.vn</a></span>
          </p>

          <div className="space-y-3">
            {STORES.map((s) => (
              <div key={s.name}>
                <p className="text-xs font-bold text-[#d70018] uppercase">{s.name}</p>
                <p className="flex items-start gap-2.5 text-sm text-neutral-700 mt-1">
                  <MapPin className="mt-0.5 h-4 w-4 text-neutral-400 shrink-0" />
                  <span>{s.address}</span>
                </p>
                <p className="flex items-center gap-2.5 text-sm text-neutral-700 mt-1">
                  <Phone className="h-4 w-4 text-neutral-400 shrink-0" />
                  <a href={`tel:${s.phone.replace(/\s/g,"")}`} className="font-bold text-[#d70018] hover:underline">{s.phone}</a>
                </p>
              </div>
            ))}
          </div>

          <div className="rounded-lg bg-neutral-50 p-3 text-xs text-neutral-500">
            <p className="font-semibold">Giờ làm việc: 09:00 – 21:00</p>
            <p>Tất cả các ngày trong tuần (kể cả lễ, Tết)</p>
          </div>
        </div>

        {/* Contact Form */}
        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          {sent ? (
            <div className="flex h-full flex-col items-center justify-center py-6 text-center">
              <CheckCircle2 className="h-12 w-12 text-emerald-600" />
              <p className="mt-3 text-base font-bold text-neutral-900">
                Đã gửi tin nhắn thành công!
              </p>
              <p className="mt-1 text-xs text-neutral-500">
                Đội ngũ tư vấn sẽ liên hệ lại bạn trong thời gian sớm nhất.
              </p>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSent(true);
              }}
              className="space-y-3"
            >
              <h2 className="text-base font-black uppercase text-neutral-900">
                Gửi tin nhắn tư vấn
              </h2>
              <input
                required
                type="text"
                placeholder="Họ và tên *"
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#d70018] focus:outline-none"
              />
              <input
                required
                type="tel"
                placeholder="Số điện thoại *"
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#d70018] focus:outline-none"
              />
              <select className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm focus:border-[#d70018] focus:outline-none">
                <option value="">-- Chủ đề tư vấn --</option>
                <option>Tư vấn chọn size giày</option>
                <option>Hỏi về sản phẩm cụ thể</option>
                <option>Chính sách đổi trả, bảo hành</option>
                <option>Đặt hàng số lượng lớn</option>
                <option>Khác</option>
              </select>
              <textarea
                required
                rows={3}
                placeholder="Nội dung cần tư vấn (chọn size, mẫu giày, bảo hành...)"
                className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-[#d70018] focus:outline-none"
              />
              <button
                type="submit"
                className="w-full rounded-lg bg-[#d70018] py-2.5 text-xs font-bold uppercase text-white hover:bg-red-700"
              >
                Gửi tin nhắn
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
