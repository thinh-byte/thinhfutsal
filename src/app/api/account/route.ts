import { NextRequest, NextResponse } from "next/server";
import {
  createSessionToken,
  getSessionUser,
  hashPassword,
  SESSION_COOKIE_NAME,
  verifyPassword,
} from "@/lib/auth";
import { getDb, mapOrderRow } from "@/lib/db";

export async function GET() {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập" },
      { status: 401 }
    );
  }

  const db = getDb();
  const user = db
    .prepare(
      "SELECT id, name, email, role, phone, shipping_address, city, created_at FROM users WHERE id = ?"
    )
    .get(session.id) as
    | {
        id: number;
        name: string;
        email: string;
        role: string;
        phone: string | null;
        shipping_address: string | null;
        city: string | null;
        created_at: string;
      }
    | undefined;

  if (!user) {
    return NextResponse.json(
      { error: "Không tìm thấy tài khoản" },
      { status: 404 }
    );
  }

  const orderRows = db
    .prepare(
      "SELECT * FROM orders WHERE lower(customer_email) = lower(?) ORDER BY id DESC"
    )
    .all(user.email) as Record<string, unknown>[];

  return NextResponse.json({
    user,
    orders: orderRows.map(mapOrderRow),
  });
}

export async function PATCH(request: NextRequest) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập" },
      { status: 401 }
    );
  }

  const body = (await request.json()) as {
    name?: string;
    phone?: string;
    shipping_address?: string;
    city?: string;
    currentPassword?: string;
    newPassword?: string;
  };

  const db = getDb();
  const row = db
    .prepare(
      "SELECT id, name, email, password_hash, role, phone, shipping_address, city FROM users WHERE id = ?"
    )
    .get(session.id) as
    | {
        id: number;
        name: string;
        email: string;
        password_hash: string;
        role: "admin" | "staff" | "customer";
        phone: string | null;
        shipping_address: string | null;
        city: string | null;
      }
    | undefined;

  if (!row) {
    return NextResponse.json(
      { error: "Không tìm thấy tài khoản" },
      { status: 404 }
    );
  }

  let updatedName = row.name;
  let updatedPhone = row.phone;
  let updatedAddress = row.shipping_address;
  let updatedCity = row.city;

  if (body.name !== undefined) {
    const trimmed = body.name.trim();
    if (!trimmed) {
      return NextResponse.json(
        { error: "Họ tên không được để trống" },
        { status: 400 }
      );
    }
    db.prepare("UPDATE users SET name = ? WHERE id = ?").run(trimmed, row.id);
    updatedName = trimmed;
  }

  if (
    body.phone !== undefined ||
    body.shipping_address !== undefined ||
    body.city !== undefined
  ) {
    updatedPhone =
      body.phone !== undefined ? body.phone.trim() || null : row.phone;
    updatedAddress =
      body.shipping_address !== undefined
        ? body.shipping_address.trim() || null
        : row.shipping_address;
    updatedCity =
      body.city !== undefined ? body.city.trim() || null : row.city;

    db.prepare(
      "UPDATE users SET phone = ?, shipping_address = ?, city = ? WHERE id = ?"
    ).run(updatedPhone, updatedAddress, updatedCity, row.id);
  }

  if (body.newPassword !== undefined) {
    if (!body.currentPassword || !verifyPassword(body.currentPassword, row.password_hash)) {
      return NextResponse.json(
        { error: "Mật khẩu hiện tại không đúng" },
        { status: 400 }
      );
    }
    if (body.newPassword.length < 6) {
      return NextResponse.json(
        { error: "Mật khẩu mới phải có ít nhất 6 ký tự" },
        { status: 400 }
      );
    }
    db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(
      hashPassword(body.newPassword),
      row.id
    );
  }

  const token = createSessionToken({
    id: row.id,
    name: updatedName,
    email: row.email,
    role: row.role,
  });

  const response = NextResponse.json({
    user: {
      id: row.id,
      name: updatedName,
      email: row.email,
      role: row.role,
      phone: updatedPhone,
      shipping_address: updatedAddress,
      city: updatedCity,
    },
  });

  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });

  return response;
}
