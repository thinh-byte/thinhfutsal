import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb } from "@/lib/db";

export async function GET() {
  try {
    const db = getDb();
    const reviews = db
      .prepare("SELECT * FROM reviews ORDER BY id DESC LIMIT 12")
      .all();
    return NextResponse.json({ reviews });
  } catch (error) {
    console.error("GET /api/reviews error:", error);
    return NextResponse.json(
      { error: "Không thể tải đánh giá khách hàng" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập để viết đánh giá" },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      rating?: number;
      product_name?: string;
      comment?: string;
    };

    const rating = Math.round(Number(body.rating || 5));
    const productName = body.product_name?.trim() || "";
    const comment = body.comment?.trim() || "";

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Số sao đánh giá phải từ 1 đến 5" },
        { status: 400 }
      );
    }
    if (productName.length < 2 || productName.length > 100) {
      return NextResponse.json(
        { error: "Vui lòng nhập tên sản phẩm đã mua (2-100 ký tự)" },
        { status: 400 }
      );
    }
    if (comment.length < 5 || comment.length > 300) {
      return NextResponse.json(
        { error: "Nội dung đánh giá phải từ 5 đến 300 ký tự" },
        { status: 400 }
      );
    }

    const db = getDb();
    const info = db
      .prepare(
        "INSERT INTO reviews (user_id, author_name, rating, product_name, comment) VALUES (?, ?, ?, ?, ?)"
      )
      .run(session.id, session.name, rating, productName, comment);

    const created = db
      .prepare("SELECT * FROM reviews WHERE id = ?")
      .get(Number(info.lastInsertRowid));

    return NextResponse.json({ review: created }, { status: 201 });
  } catch (error) {
    console.error("POST /api/reviews error:", error);
    return NextResponse.json(
      { error: "Không thể gửi đánh giá" },
      { status: 500 }
    );
  }
}
