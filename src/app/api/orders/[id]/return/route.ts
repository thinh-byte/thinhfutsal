import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb, mapOrderRow } from "@/lib/db";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionUser();
  if (!session) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập" },
      { status: 401 }
    );
  }

  const { id } = await context.params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return NextResponse.json({ error: "ID đơn hàng không hợp lệ" }, { status: 400 });
  }

  const body = (await request.json()) as { reason?: string };
  const reason = body.reason?.trim() || "";
  if (reason.length < 5) {
    return NextResponse.json(
      { error: "Vui lòng nhập lý do trả hàng (tối thiểu 5 ký tự)" },
      { status: 400 }
    );
  }

  const db = getDb();
  const row = db
    .prepare("SELECT * FROM orders WHERE id = ?")
    .get(orderId) as Record<string, unknown> | undefined;

  if (!row) {
    return NextResponse.json(
      { error: "Không tìm thấy đơn hàng" },
      { status: 404 }
    );
  }

  const order = mapOrderRow(row);
  if (
    !order.customer_email ||
    order.customer_email.toLowerCase() !== session.email.toLowerCase()
  ) {
    return NextResponse.json(
      { error: "Bạn không có quyền thao tác trên đơn hàng này" },
      { status: 403 }
    );
  }

  if (order.status !== "completed") {
    return NextResponse.json(
      { error: "Chỉ có thể yêu cầu trả hàng với đơn đã hoàn thành" },
      { status: 400 }
    );
  }

  const createdMs = new Date(order.created_at.replace(" ", "T") + "Z").getTime();
  if (Number.isFinite(createdMs)) {
    const daysElapsed = (Date.now() - createdMs) / (1000 * 60 * 60 * 24);
    if (daysElapsed > 7) {
      return NextResponse.json(
        { error: "Đã quá thời hạn 7 ngày hỗ trợ đổi trả cho đơn hàng này" },
        { status: 400 }
      );
    }
  }

  db.prepare(
    "UPDATE orders SET status = 'return_requested', return_reason = ? WHERE id = ?"
  ).run(reason, orderId);

  const updated = db
    .prepare("SELECT * FROM orders WHERE id = ?")
    .get(orderId) as Record<string, unknown>;

  return NextResponse.json({ order: mapOrderRow(updated) });
}
