import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  const { code } = await context.params;
  const upperCode = decodeURIComponent(code).toUpperCase();
  const body = (await request.json()) as { active?: boolean };

  const db = getDb();
  const res = db
    .prepare("UPDATE coupons SET active = ? WHERE code = ?")
    .run(body.active ? 1 : 0, upperCode);

  if (res.changes === 0) {
    return NextResponse.json(
      { error: "Không tìm thấy mã giảm giá" },
      { status: 404 }
    );
  }

  const row = db
    .prepare("SELECT * FROM coupons WHERE code = ?")
    .get(upperCode) as {
    code: string;
    discount_type: "percent" | "fixed";
    discount_value: number;
    min_order: number;
    active: number;
  };

  return NextResponse.json({
    coupon: { ...row, active: Boolean(row.active) },
  });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ code: string }> }
) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  const { code } = await context.params;
  const upperCode = decodeURIComponent(code).toUpperCase();

  const db = getDb();
  const res = db.prepare("DELETE FROM coupons WHERE code = ?").run(upperCode);

  if (res.changes === 0) {
    return NextResponse.json(
      { error: "Không tìm thấy mã giảm giá" },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true });
}
