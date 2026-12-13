import React from "react";
import { Briefcase, CheckCircle2 } from "lucide-react";

const JOBS = [
  {
    title: "Nhân viên Tư vấn Bán hàng (Full-time / Part-time)",
    location: "Quận 3 & Gò Vấp, TP.HCM",
    salary: "8.000.000₫ – 12.000.000₫ + Thưởng doanh số",
    reqs: [
      "Yêu thích bóng đá, am hiểu các dòng giày TF / IC là lợi thế",
      "Giao tiếp thân thiện, nhiệt tình tư vấn size cho khách",
      "Làm việc theo ca linh hoạt",
    ],
  },
  {
    title: "Nhân viên Content & Quay dựng Video Ngắn (TikTok / Reels)",
    location: "Quận 3, TP.HCM",
    salary: "10.000.000₫ – 15.000.000₫",
    reqs: [
      "Có khả năng quay dựng video review giày, unbox sản phẩm",
      "Nắm bắt nhanh xu hướng bóng đá phủi & Futsal",
    ],
  },
];

export default function CareersPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="text-center">
        <h1 className="text-2xl font-black uppercase tracking-wide text-neutral-900 sm:text-3xl">
          TUYỂN DỤNG
        </h1>
        <div className="mx-auto mt-2 h-[3px] w-16 bg-[#d70018]" />
        <p className="mt-3 text-sm text-neutral-500">
          Gia nhập đội ngũ đam mê bóng đá và giày thể thao chính hãng
        </p>
      </div>

      <div className="mt-8 space-y-5">
        {JOBS.map((job) => (
          <div
            key={job.title}
            className="rounded-xl border border-neutral-200 bg-white p-6"
          >
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Briefcase className="h-5 w-5 text-[#d70018]" />
                <h2 className="text-base font-black text-neutral-900">
                  {job.title}
                </h2>
              </div>
              <span className="rounded bg-red-50 px-3 py-1 text-xs font-bold text-[#d70018]">
                {job.salary}
              </span>
            </div>
            <p className="mt-1 text-xs font-semibold text-neutral-500">
              Địa điểm: {job.location}
            </p>
            <ul className="mt-4 space-y-1.5 text-sm text-neutral-700">
              {job.reqs.map((r) => (
                <li key={r} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
