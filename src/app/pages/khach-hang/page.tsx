import React from "react";
import { Award, RefreshCw, ShieldCheck, Truck } from "lucide-react";

export default function CustomerPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="text-center">
        <h1 className="text-2xl font-black uppercase tracking-wide text-neutral-900 sm:text-3xl">
          CHÍNH SÁCH KHÁCH HÀNG
        </h1>
        <div className="mx-auto mt-2 h-[3px] w-16 bg-[#d70018]" />
        <p className="mt-3 text-sm text-neutral-500">
          Quyền lợi và chính sách bảo hành dành riêng cho khách hàng mua sắm tại hệ thống
        </p>
      </div>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          <ShieldCheck className="h-7 w-7 text-[#d70018]" />
          <h2 className="mt-3 text-base font-black uppercase text-neutral-900">
            Cam kết chính hãng 100%
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            Toàn bộ giày Nike, Adidas, Mizuno, Joma, Asics, Puma, Kamito đều có
            nguồn gốc chính hãng rõ ràng, bảo hành keo trọn đời sử dụng.
          </p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          <RefreshCw className="h-7 w-7 text-[#d70018]" />
          <h2 className="mt-3 text-base font-black uppercase text-neutral-900">
            Đổi size miễn phí trong 7 ngày
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            Hỗ trợ đổi size hoặc đổi mẫu ngang/cao giá hơn trong vòng 7 ngày kể
            từ ngày nhận hàng nếu giày chưa ra sân và còn nguyên tem hộp.
          </p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          <Truck className="h-7 w-7 text-[#d70018]" />
          <h2 className="mt-3 text-base font-black uppercase text-neutral-900">
            Giao hàng toàn quốc &amp; Kiểm tra trước khi trả tiền
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            Miễn phí vận chuyển cho đơn hàng từ 1.000.000₫. Nội thành TP.HCM giao
            hỏa tốc 2 giờ.
          </p>
        </div>
        <div className="rounded-xl border border-neutral-200 bg-white p-6">
          <Award className="h-7 w-7 text-[#d70018]" />
          <h2 className="mt-3 text-base font-black uppercase text-neutral-900">
            Ưu đãi khách hàng thân thiết
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-neutral-600">
            Áp dụng mã <strong className="text-[#d70018]">THINH50K</strong> giảm
            50.000₫ hoặc <strong className="text-[#d70018]">FUTSAL10</strong>{" "}
            giảm 10% cho đơn hàng đủ điều kiện.
          </p>
        </div>
      </div>
    </div>
  );
}
