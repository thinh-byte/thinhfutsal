import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { hashPassword } from "@/lib/auth";
import { getDb } from "@/lib/db";

async function sendOtpEmail(to: string, otp: string): Promise<boolean> {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) {
    return false;
  }

  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });

  await transporter.sendMail({
    from: `"ThinhFutsal" <${user}>`,
    to,
    subject: "Mã OTP khôi phục mật khẩu - ThinhFutsal",
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto;padding:20px;border:1px solid #e5e7eb;border-radius:12px">
        <h2 style="color:#d70018;margin:0 0 12px">ThinhFutsal — Khôi phục mật khẩu</h2>
        <p>Mã OTP xác nhận của bạn là:</p>
        <div style="font-size:28px;font-weight:900;letter-spacing:6px;color:#111;background:#f3f4f6;padding:12px 16px;border-radius:8px;text-align:center;margin:16px 0">
          ${otp}
        </div>
        <p style="color:#6b7280;font-size:13px">Mã có hiệu lực trong 5 phút. Nếu bạn không yêu cầu đổi mật khẩu, vui lòng bỏ qua email này.</p>
      </div>
    `,
  });

  return true;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      action?: "send_otp" | "verify_otp" | "reset_password";
      email?: string;
      otp?: string;
      newPassword?: string;
    };

    const email = body.email?.trim().toLowerCase();
    if (!email) {
      return NextResponse.json(
        { error: "Vui lòng nhập email" },
        { status: 400 }
      );
    }

    const db = getDb();
    const user = db
      .prepare("SELECT id FROM users WHERE email = ?")
      .get(email) as { id: number } | undefined;

    if (!user) {
      return NextResponse.json(
        { error: "Không tìm thấy tài khoản với email này" },
        { status: 404 }
      );
    }

    if (body.action === "send_otp") {
      const otp = String(Math.floor(100000 + Math.random() * 900000));
      const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes

      db.prepare(
        `INSERT INTO password_resets (email, otp, expires_at)
         VALUES (?, ?, ?)
         ON CONFLICT(email) DO UPDATE SET
           otp = excluded.otp,
           expires_at = excluded.expires_at`
      ).run(email, otp, expiresAt);

      const sent = await sendOtpEmail(email, otp);
      if (!sent) {
        console.log(`[OTP] Password reset OTP for ${email}: ${otp}`);
      }

      return NextResponse.json({
        ok: true,
        message: `Đã gửi mã OTP 6 số tới ${email} .`,
        devOtp: !sent && process.env.NODE_ENV !== "production" ? otp : undefined,
      });
    }

    if (body.action === "verify_otp") {
      const otp = body.otp?.trim() || "";
      const resetRow = db
        .prepare("SELECT otp, expires_at FROM password_resets WHERE email = ?")
        .get(email) as { otp: string; expires_at: number } | undefined;

      if (!resetRow || resetRow.otp !== otp) {
        return NextResponse.json(
          { error: "Mã OTP không đúng" },
          { status: 400 }
        );
      }

      if (resetRow.expires_at < Date.now()) {
        return NextResponse.json(
          { error: "Mã OTP đã hết hạn. Vui lòng gửi lại mã mới." },
          { status: 400 }
        );
      }

      return NextResponse.json({
        ok: true,
        message: "Xác nhận OTP thành công! Vui lòng nhập mật khẩu mới.",
      });
    }

    if (body.action === "reset_password") {
      const otp = body.otp?.trim() || "";
      const newPassword = body.newPassword || "";

      if (!otp || newPassword.length < 6) {
        return NextResponse.json(
          { error: "Vui lòng nhập mã OTP và mật khẩu mới tối thiểu 6 ký tự" },
          { status: 400 }
        );
      }

      const resetRow = db
        .prepare("SELECT otp, expires_at FROM password_resets WHERE email = ?")
        .get(email) as { otp: string; expires_at: number } | undefined;

      if (!resetRow || resetRow.otp !== otp) {
        return NextResponse.json(
          { error: "Mã OTP không đúng" },
          { status: 400 }
        );
      }

      if (resetRow.expires_at < Date.now()) {
        return NextResponse.json(
          { error: "Mã OTP đã hết hạn. Vui lòng gửi lại mã mới." },
          { status: 400 }
        );
      }

      db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
        hashPassword(newPassword),
        user.id
      );
      db.prepare("DELETE FROM password_resets WHERE email = ?").run(email);

      return NextResponse.json({
        ok: true,
        message: "Đổi mật khẩu thành công! Bạn có thể đăng nhập ngay.",
      });
    }

    return NextResponse.json(
      { error: "Yêu cầu không hợp lệ" },
      { status: 400 }
    );
  } catch (error) {
    console.error("POST /api/auth/forgot-password error:", error);
    return NextResponse.json(
      { error: "Không thể xử lý yêu cầu" },
      { status: 500 }
    );
  }
}
