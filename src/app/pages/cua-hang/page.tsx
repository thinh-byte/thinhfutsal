import React from "react";
import { Clock, MapPin, Phone } from "lucide-react";

const STORES = [
  {
    name: "THF I – Bảy Hiền, Tân Bình",
    address: "Linh Xuân, Thủ Đức",
    hours: "09:00 – 21:00 (Tất cả các ngày trong tuần)",
    phone: "0968851902",
    mst: "79192019064",
  },
  {
    name: "THF II – Tân Định, Quận 1",
    address: "32A Thạch Thị Thanh, P. Tân Định, Q. 1, TP. HCM",
    hours: "09:00 – 21:00 (Tất cả các ngày trong tuần)",
    phone: "0901 710 730",
    mst: "060188016103",
  },
  {
    name: "THF III – Tân Sơn, Gò Vấp",
    address: "48 Phạm Văn Bạch, P. Tân Sơn, Q. Gò Vấp, TP. HCM",
    hours: "09:00 – 21:00 (Tất cả các ngày trong tuần)",
    phone: "0901 710 780",
    mst: "60091004283",
  },
];

const SERVICES = [
  "Tư vấn bán hàng chuyên nghiệp",
  "Hỗ trợ đo chân bằng thiết bị chuyên dụng",
  "Quà tặng khi mua giày (Vớ, Balo)",
  "Thanh toán linh hoạt (Tiền mặt, Thẻ, Chuyển khoản)",
  "Hỗ trợ trả góp 0% lãi suất qua Fundiin (Thủ tục đơn giản)",
  "Dịch vụ giao hàng nhanh chóng (Grab & GHTK)",
];

export default function StoresPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="text-center">
        <h1 className="text-2xl font-black uppercase tracking-wide text-neutral-900 sm:text-3xl">
          HỆ THỐNG CỬA HÀNG
        </h1>
        <div className="mx-auto mt-2 h-[3px] w-16 bg-[#d70018]" />
        <p className="mt-3 text-sm text-neutral-500">
          Trải nghiệm thử giày trực tiếp và được tư vấn đo chân chuẩn form tại cửa hàng
        </p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {STORES.map((s) => (
          <div
            key={s.name}
            className="rounded-xl border border-neutral-200 bg-white p-6 shadow-sm"
          >
            <h2 className="text-sm font-black uppercase text-[#d70018]">
              {s.name}
            </h2>
            <div className="mt-4 space-y-2.5 text-sm text-neutral-700">
              <p className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 text-neutral-500 shrink-0" />
                <span>{s.address}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 text-neutral-500 shrink-0" />
                <span>{s.hours}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 text-neutral-500 shrink-0" />
                <a href={`tel:${s.phone.replace(/\s/g, "")}`} className="font-bold text-[#d70018] hover:underline">
                  {s.phone}
                </a>
              </p>
              <p className="text-xs text-neutral-400 pl-6.5">
                MST: {s.mst}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Services */}
      <div className="mt-10 rounded-xl border border-neutral-200 bg-white p-6">
        <h2 className="text-base font-black uppercase text-neutral-900">
          TRẢI NGHIỆM MUA SẮM TẠI CỬA HÀNG
        </h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {SERVICES.map((item) => (
            <div key={item} className="flex items-center gap-2.5 text-sm text-neutral-700">
              <span className="text-[#d70018] font-bold">▸</span>
              <span>{item}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Legal */}
      <p className="mt-6 text-center text-xs text-neutral-400">
        HỘ KINH DOANH THINHFUTSAL · GPKD số 060091004283 · Mở cửa từ 9h – 21h
      </p>
    </div>
  );
}
