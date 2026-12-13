"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, KeyRound, LogIn, ShieldCheck, UserPlus } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register" | "forgot">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpSecondsLeft, setOtpSecondsLeft] = useState(0);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!otpSent || otpSecondsLeft <= 0) return;
    const timer = setInterval(() => {
      setOtpSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [otpSent, otpSecondsLeft]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const err = params.get("error");
    if (err === "google_not_configured") {
      setError(
        "Chưa cấu hình Google OAuth (cần thêm GOOGLE_CLIENT_ID và GOOGLE_CLIENT_SECRET vào .env.local)."
      );
    } else if (err === "google_failed") {
      setError("Đăng nhập bằng Google thất bại. Vui lòng thử lại.");
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (mode === "forgot") {
        if (!otpSent) {
          const res = await fetch("/api/auth/forgot-password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "send_otp", email }),
          });
          const data = (await res.json()) as {
            error?: string;
            message?: string;
            devOtp?: string;
          };
          if (!res.ok) {
            setError(data.error || "Không thể gửi mã OTP");
            return;
          }
          setOtpSent(true);
          setOtpVerified(false);
          setOtpSecondsLeft(300);
          setSuccess(
            data.devOtp
              ? `${data.message} (Mã OTP test: ${data.devOtp})`
              : data.message || "Đã gửi mã OTP!"
          );
          return;
        }

        if (!otpVerified) {
          const res = await fetch("/api/auth/forgot-password", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ action: "verify_otp", email, otp }),
          });
          const data = (await res.json()) as { error?: string; message?: string };
          if (!res.ok) {
            setError(data.error || "Mã OTP không hợp lệ");
            return;
          }
          setOtpVerified(true);
          setSuccess(data.message || "Xác nhận OTP thành công! Vui lòng nhập mật khẩu mới.");
          return;
        }

        const res = await fetch("/api/auth/forgot-password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "reset_password",
            email,
            otp,
            newPassword: password,
          }),
        });
        const data = (await res.json()) as { error?: string; message?: string };
        if (!res.ok) {
          setError(data.error || "Không thể đặt lại mật khẩu");
          return;
        }
        setSuccess(data.message || "Đổi mật khẩu thành công!");
        setPassword("");
        setOtp("");
        setOtpSent(false);
        setOtpVerified(false);
        setMode("login");
        return;
      }

      if (mode === "register") {
        if (name.trim().length < 2 || name.trim().length > 50) {
          setError("Họ và tên phải từ 2 đến 50 ký tự");
          return;
        }
        if (password.length < 6 || !/(?=.*[A-Za-z])(?=.*\d)/.test(password)) {
          setError("Mật khẩu phải tối thiểu 6 ký tự, gồm cả chữ cái và số");
          return;
        }
        if (password !== confirmPassword) {
          setError("Mật khẩu xác nhận không khớp");
          return;
        }
      }

      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const payload =
        mode === "login" ? { email, password } : { name, email, password };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as {
        error?: string;
        user?: { role: string };
      };

      if (!res.ok) {
        setError(data.error || "Có lỗi xảy ra");
        return;
      }

      if (data.user?.role === "admin" || data.user?.role === "staff") {
        router.push("/admin");
      } else {
        router.push("/");
      }
      router.refresh();
    } catch {
      setError("Không thể kết nối máy chủ");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (demoEmail: string, demoPass: string) => {
    setMode("login");
    setEmail(demoEmail);
    setPassword(demoPass);
    setError("");
  };

  return (
    <div className="min-h-[82vh] bg-gradient-to-br from-neutral-100 via-white to-red-50/40 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md overflow-hidden rounded-3xl border border-neutral-200 bg-white shadow-xl">
        {/* Form Panel */}
        <div className="p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-xl font-black uppercase tracking-tight text-neutral-900">
                {mode === "login"
                  ? "Đăng nhập"
                  : mode === "register"
                  ? "Đăng ký tài khoản"
                  : "Quên mật khẩu"}
              </h1>
              <p className="text-xs text-neutral-500 mt-0.5">
                {mode === "login"
                  ? "Nhập thông tin tài khoản của bạn"
                  : mode === "register"
                  ? "Tạo tài khoản khách hàng mới"
                  : "Nhập email và mật khẩu mới để khôi phục"}
              </p>
            </div>
            <Link
              href="/"
              className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500 hover:text-neutral-900"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Trang chủ
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-neutral-100 p-1 mb-5">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
              }}
              className={`rounded-lg py-2 text-xs font-bold uppercase tracking-wide transition ${
                mode === "login"
                  ? "bg-white text-neutral-900 shadow-sm"
                  : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
              }}
              className={`rounded-lg py-2 text-xs font-bold uppercase tracking-wide transition ${
                mode === "register"
                  ? "bg-white text-neutral-900 shadow-sm"
                  : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              Đăng ký
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs font-semibold text-emerald-700">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === "register" && (
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  Họ và tên
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nguyễn Văn A"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-[#d70018] focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="mb-1 block text-xs font-bold text-neutral-700">
                Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@thinhshop.vn"
                className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-[#d70018] focus:outline-none"
              />
            </div>

            {mode === "forgot" && otpSent && !otpVerified && (
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="block text-xs font-bold text-neutral-700">
                    Mã OTP (6 số)
                  </label>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums ${
                      otpSecondsLeft > 0
                        ? "bg-red-50 text-[#d70018]"
                        : "bg-neutral-100 text-neutral-400"
                    }`}
                  >
                    {otpSecondsLeft > 0
                      ? `Còn lại ${String(Math.floor(otpSecondsLeft / 60)).padStart(2, "0")}:${String(
                          otpSecondsLeft % 60
                        ).padStart(2, "0")}`
                      : "Mã OTP đã hết hạn"}
                  </span>
                </div>
                <div className="grid grid-cols-6 gap-2">
                  {[0, 1, 2, 3, 4, 5].map((idx) => (
                    <input
                      key={idx}
                      id={`otp-box-${idx}`}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={otp[idx] || ""}
                      onChange={(e) => {
                        const val = e.target.value.replace(/\D/g, "");
                        const chars = otp.padEnd(6, " ").split("");
                        chars[idx] = val.slice(-1) || " ";
                        const nextOtp = chars.join("").trimEnd();
                        setOtp(nextOtp);
                        if (val && idx < 5) {
                          document.getElementById(`otp-box-${idx + 1}`)?.focus();
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Backspace" && !otp[idx] && idx > 0) {
                          document.getElementById(`otp-box-${idx - 1}`)?.focus();
                        }
                      }}
                      onPaste={(e) => {
                        e.preventDefault();
                        const pasted = e.clipboardData
                          .getData("text")
                          .replace(/\D/g, "")
                          .slice(0, 6);
                        if (pasted) {
                          setOtp(pasted);
                          const focusIdx = Math.min(pasted.length, 5);
                          document.getElementById(`otp-box-${focusIdx}`)?.focus();
                        }
                      }}
                      className={`h-12 w-full rounded-xl border text-center text-lg font-black transition focus:border-[#d70018] focus:ring-2 focus:ring-red-100 focus:outline-none ${
                        otp[idx]
                          ? "border-[#d70018] bg-red-50/30 text-neutral-900"
                          : "border-neutral-300 bg-white text-neutral-900"
                      }`}
                    />
                  ))}
                </div>
              </div>
            )}

            {(mode !== "forgot" || otpVerified) && (
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="block text-xs font-bold text-neutral-700">
                    {mode === "forgot" ? "Mật khẩu mới (tối thiểu 6 ký tự)" : "Mật khẩu"}
                  </label>
                  {mode === "login" && (
                    <button
                      type="button"
                      onClick={() => {
                        setMode("forgot");
                        setOtpSent(false);
                        setOtpVerified(false);
                        setOtp("");
                        setError("");
                        setSuccess("");
                        setPassword("");
                      }}
                      className="text-[11px] font-semibold text-[#d70018] hover:underline"
                    >
                      Quên mật khẩu?
                    </button>
                  )}
                </div>
                <input
                  type="password"
                  required
                  minLength={mode === "forgot" ? 6 : undefined}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-[#d70018] focus:outline-none"
                />
              </div>
            )}

            {mode === "register" && (
              <div>
                <label className="mb-1 block text-xs font-bold text-neutral-700">
                  Xác nhận mật khẩu
                </label>
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Nhập lại mật khẩu"
                  className="w-full rounded-xl border border-neutral-300 px-3.5 py-2.5 text-sm focus:border-[#d70018] focus:outline-none"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#d70018] py-3 text-xs font-black uppercase tracking-wider text-white shadow-sm transition hover:bg-neutral-900 disabled:opacity-60"
            >
              {mode === "login" ? (
                <>
                  <LogIn className="h-4 w-4" />
                  {loading ? "Đang đăng nhập..." : "Đăng nhập"}
                </>
              ) : mode === "register" ? (
                <>
                  <UserPlus className="h-4 w-4" />
                  {loading ? "Đang tạo tài khoản..." : "Đăng ký"}
                </>
              ) : !otpSent ? (
                <>
                  <KeyRound className="h-4 w-4" />
                  {loading ? "Đang gửi OTP..." : "Gửi mã OTP"}
                </>
              ) : !otpVerified ? (
                <>
                  <KeyRound className="h-4 w-4" />
                  {loading ? "Đang kiểm tra..." : "Xác nhận OTP"}
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" />
                  {loading ? "Đang cập nhật..." : "Đổi mật khẩu"}
                </>
              )}
            </button>
          </form>

          <div className="mt-4">
            <div className="relative flex items-center justify-center my-3">
              <span className="border-t border-neutral-200 w-full" />
              <span className="bg-white px-2.5 text-[11px] font-semibold uppercase text-neutral-400">
                Hoặc
              </span>
              <span className="border-t border-neutral-200 w-full" />
            </div>

            <a
              href="/api/auth/google"
              className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-neutral-300 bg-white py-2.5 text-xs font-bold text-neutral-800 shadow-sm transition hover:bg-neutral-50"
            >
              <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="#4285F4"
                  d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                />
                <path
                  fill="#34A853"
                  d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                />
                <path
                  fill="#EA4335"
                  d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z"
                />
              </svg>
              Đăng nhập bằng Google
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
