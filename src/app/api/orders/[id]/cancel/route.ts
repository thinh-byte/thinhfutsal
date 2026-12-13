import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb, mapOrderRow, mapProductRow } from "@/lib/db";

export async function POST(
  _request: NextRequest,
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
    return NextResponse.json(
      { error: "ID đơn hàng không hợp lệ" },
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
      { error: "Bạn không có quyền hủy đơn hàng này" },
      { status: 403 }
    );
  }

  if (order.status !== "pending") {
    return NextResponse.json(
      { error: "Chỉ có thể hủy đơn hàng khi đang ở trạng thái Chờ xác nhận" },
      { status: 400 }
    );
  }

  db.exec("BEGIN");
  try {
    db.prepare("UPDATE orders SET status = 'cancelled' WHERE id = ?").run(orderId);

    for (const item of order.items) {
      const prodRow = db
        .prepare("SELECT * FROM products WHERE id = ?")
        .get(item.productId) as Record<string, unknown> | undefined;
      if (prodRow) {
        const prod = mapProductRow(prodRow);
        const updatedSizes = prod.sizes.map((s) =>
          s.size === item.size ? { ...s, stock: s.stock + item.quantity } : s
        );
        db.prepare("UPDATE products SET sizes_json = ? WHERE id = ?").run(
          JSON.stringify(updatedSizes),
          prod.id
        );
      }
    }

    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  const updated = db
    .prepare("SELECT * FROM orders WHERE id = ?")
    .get(orderId) as Record<string, unknown>;

  return NextResponse.json({ order: mapOrderRow(updated) });
}
