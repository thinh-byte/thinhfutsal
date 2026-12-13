import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { formatVND } from "@/lib/format";

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      code?: string;
      subtotal?: number;
    };

    const code = (body.code || "").trim().toUpperCase();
    const subtotal = Number(body.subtotal || 0);

    if (!code) {
      return NextResponse.json(
        { error: "Vui lòng nhập mã giảm giá" },
        { status: 400 }
      );
    }

    const db = getDb();
    const coupon = db
      .prepare("SELECT * FROM coupons WHERE code = ? AND active = 1")
      .get(code) as
      | {
          code: string;
          discount_type: "percent" | "fixed";
          discount_value: number;
          min_order: number;
        }
      | undefined;

    if (!coupon) {
      return NextResponse.json(
        { error: "Mã giảm giá không tồn tại hoặc đã hết hạn" },
        { status: 404 }
      );
    }

    if (subtotal < coupon.min_order) {
      return NextResponse.json(
        {
          error: `Đơn hàng tối thiểu ${formatVND(
            coupon.min_order
          )} để áp dụng mã ${coupon.code}`,
        },
        { status: 400 }
      );
    }

    const discountAmount =
      coupon.discount_type === "percent"
        ? Math.min(subtotal, Math.round((subtotal * coupon.discount_value) / 100))
        : Math.min(subtotal, coupon.discount_value);

    return NextResponse.json({
      code: coupon.code,
      discountAmount,
      message: `Áp dụng mã ${coupon.code} thành công (-${formatVND(
        discountAmount
      )})`,
    });
  } catch (error) {
    console.error("POST /api/coupons/validate error:", error);
    return NextResponse.json(
      { error: "Không thể kiểm tra mã giảm giá" },
      { status: 500 }
    );
  }
}
