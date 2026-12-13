import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  hashPassword,
  SESSION_COOKIE_NAME,
} from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
    };

    const name = body.name?.trim() || "";
    const email = body.email?.trim().toLowerCase() || "";
    const password = body.password || "";

    if (name.length < 2 || name.length > 50) {
      return NextResponse.json(
        { error: "Họ và tên phải từ 2 đến 50 ký tự" },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Email không đúng định dạng" },
        { status: 400 }
      );
    }

    if (password.length < 6 || !/(?=.*[A-Za-z])(?=.*\d)/.test(password)) {
      return NextResponse.json(
        { error: "Mật khẩu phải tối thiểu 6 ký tự, gồm cả chữ cái và số" },
        { status: 400 }
      );
    }

    const db = getDb();
    const existing = db
      .prepare("SELECT id FROM users WHERE email = ?")
      .get(email);
    if (existing) {
      return NextResponse.json(
        { error: "Email này đã được đăng ký" },
        { status: 409 }
      );
    }

    const result = db
      .prepare(
        "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'customer')"
      )
      .run(name, email, hashPassword(password));

    const userId = Number(result.lastInsertRowid);
    const token = createSessionToken({
      id: userId,
      name,
      email,
      role: "customer",
    });

    const response = NextResponse.json(
      {
        user: {
          id: userId,
          name,
          email,
          role: "customer",
        },
      },
      { status: 201 }
    );

    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("POST /api/auth/register error:", error);
    return NextResponse.json(
      { error: "Đăng ký thất bại" },
      { status: 500 }
    );
  }
}
