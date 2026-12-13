import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM coupons ORDER BY code ASC")
    .all() as Array<{
    code: string;
    discount_type: "percent" | "fixed";
    discount_value: number;
    min_order: number;
    active: number;
  }>;

  return NextResponse.json({
    coupons: rows.map((r) => ({ ...r, active: Boolean(r.active) })),
  });
}

export async function POST(request: NextRequest) {
  const auth = await requireRole(["admin"]);
  if (auth.error) return auth.error;

  const body = (await request.json()) as {
    code?: string;
    discount_type?: "percent" | "fixed";
    discount_value?: number;
    min_order?: number;
  };

  const code = body.code?.trim().toUpperCase() || "";
  const discountType = body.discount_type === "percent" ? "percent" : "fixed";
  const discountValue = Math.max(1, Math.round(Number(body.discount_value || 0)));
  const minOrder = Math.max(0, Math.round(Number(body.min_order || 0)));

  if (!/^[A-Z0-9_-]{3,20}$/.test(code)) {
    return NextResponse.json(
      { error: "Mã giảm giá gồm 3-20 ký tự chữ hoa, số, - hoặc _" },
      { status: 400 }
    );
  }
  if (discountType === "percent" && discountValue > 100) {
    return NextResponse.json(
      { error: "Giảm giá theo % không thể vượt quá 100%" },
      { status: 400 }
    );
  }

  const db = getDb();
  const existing = db
    .prepare("SELECT code FROM coupons WHERE code = ?")
    .get(code);
  if (existing) {
    return NextResponse.json(
      { error: "Mã giảm giá này đã tồn tại" },
      { status: 409 }
    );
  }

  db.prepare(
    "INSERT INTO coupons (code, discount_type, discount_value, min_order, active) VALUES (?, ?, ?, ?, 1)"
  ).run(code, discountType, discountValue, minOrder);

  return NextResponse.json(
    {
      coupon: {
        code,
        discount_type: discountType,
        discount_value: discountValue,
        min_order: minOrder,
        active: true,
      },
    },
    { status: 201 }
  );
}
