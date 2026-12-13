import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getDb, mapOrderRow, mapProductRow } from "@/lib/db";
import { ALLOWED_ORDER_TRANSITIONS, ORDER_STATUS_LABELS } from "@/lib/format";
import {
  sendOrderDeliveredEmail,
  sendOrderRefundedEmail,
  sendOrderReturnRejectedEmail,
} from "@/lib/mailer";
import type { OrderStatus } from "@/lib/types";

const VALID_STATUSES: OrderStatus[] = [
  "pending",
  "confirmed",
  "shipping",
  "completed",
  "cancelled",
  "return_requested",
  "returned",
  "refunded",
];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireRole(["admin", "staff"]);
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const body = (await request.json()) as { status?: OrderStatus };

    if (!body.status || !VALID_STATUSES.includes(body.status)) {
      return NextResponse.json(
        { error: "Trạng thái đơn hàng không hợp lệ" },
        { status: 400 }
      );
    }

    const db = getDb();
    const existingRow = db
      .prepare("SELECT * FROM orders WHERE id = ?")
      .get(Number(id)) as Record<string, unknown> | undefined;

    if (!existingRow) {
      return NextResponse.json(
        { error: "Không tìm thấy đơn hàng" },
        { status: 404 }
      );
    }

    const previousStatus = String(existingRow.status) as OrderStatus;
    if (body.status !== previousStatus) {
      const allowed = ALLOWED_ORDER_TRANSITIONS[previousStatus] || [];
      if (!allowed.includes(body.status)) {
        return NextResponse.json(
          {
            error: `Không thể chuyển trạng thái từ "${
              ORDER_STATUS_LABELS[previousStatus] || previousStatus
            }" sang "${ORDER_STATUS_LABELS[body.status] || body.status}"`,
          },
          { status: 400 }
        );
      }
    }

    db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(
      body.status,
      Number(id)
    );

    const updated = db
      .prepare("SELECT * FROM orders WHERE id = ?")
      .get(Number(id)) as Record<string, unknown>;

    const order = mapOrderRow(updated);
    const isRestorableTarget =
      body.status === "cancelled" || body.status === "refunded";
    const wasAlreadyRestored =
      previousStatus === "cancelled" || previousStatus === "refunded";

    if (isRestorableTarget && !wasAlreadyRestored) {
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
    }

    if (body.status === "completed" && previousStatus === "shipping") {
      sendOrderDeliveredEmail(order).catch((err) =>
        console.error("Order delivered email error:", err)
      );
    } else if (
      body.status === "completed" &&
      previousStatus === "return_requested"
    ) {
      sendOrderReturnRejectedEmail(order).catch((err) =>
        console.error("Order return rejected email error:", err)
      );
    } else if (body.status === "refunded" && previousStatus !== "refunded") {
      sendOrderRefundedEmail(order).catch((err) =>
        console.error("Order refunded email error:", err)
      );
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error("PATCH /api/orders/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật đơn hàng" },
      { status: 500 }
    );
  }
}
