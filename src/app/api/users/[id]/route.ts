import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getDb } from "@/lib/db";
import type { UserRole } from "@/lib/types";

const VALID_ROLES: UserRole[] = ["admin", "staff", "customer"];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const userId = Number(id);
  if (!Number.isInteger(userId) || userId <= 0) {
    return NextResponse.json({ error: "ID không hợp lệ" }, { status: 400 });
  }

  const body = (await request.json()) as { role?: UserRole };
  if (!body.role || !VALID_ROLES.includes(body.role)) {
    return NextResponse.json(
      { error: "Vai trò không hợp lệ" },
      { status: 400 }
    );
  }

  if (userId === auth.user.id && body.role !== "admin") {
    return NextResponse.json(
      { error: "Không thể tự hạ quyền tài khoản đang đăng nhập" },
      { status: 400 }
    );
  }

  const db = getDb();
  const result = db
    .prepare("UPDATE users SET role = ? WHERE id = ?")
    .run(body.role, userId);

  if (result.changes === 0) {
    return NextResponse.json(
      { error: "Không tìm thấy người dùng" },
      { status: 404 }
    );
  }

  const updated = db
    .prepare("SELECT id, name, email, role, created_at FROM users WHERE id = ?")
    .get(userId);

  return NextResponse.json({ user: updated });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  const { id } = await context.params;
  const userId = Number(id);
  if (!Number.isInteger(userId) || userId <= 0) {
    return NextResponse.json({ error: "ID không hợp lệ" }, { status: 400 });
  }

  if (userId === auth.user.id) {
    return NextResponse.json(
      { error: "Không thể tự xóa tài khoản đang đăng nhập" },
      { status: 400 }
    );
  }

  const db = getDb();
  const result = db.prepare("DELETE FROM users WHERE id = ?").run(userId);

  if (result.changes === 0) {
    return NextResponse.json(
      { error: "Không tìm thấy người dùng" },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
