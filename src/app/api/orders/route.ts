import { NextRequest, NextResponse } from "next/server";
import { getSessionUser, requireRole } from "@/lib/auth";
import { getDb, mapOrderRow, mapProductRow } from "@/lib/db";
import { sendOrderConfirmationEmail } from "@/lib/mailer";
import type { CartItem, PaymentMethod } from "@/lib/types";

export async function GET() {
  try {
    const auth = await requireRole(["admin", "staff"]);
    if (auth.error) return auth.error;

    const db = getDb();
    const rows = db
      .prepare("SELECT * FROM orders ORDER BY id DESC")
      .all() as Record<string, unknown>[];
    const orders = rows.map(mapOrderRow);
    return NextResponse.json({ orders });
  } catch (error) {
    console.error("GET /api/orders error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách đơn hàng" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionUser();
    if (!session) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập để đặt hàng" },
        { status: 401 }
      );
    }

    const body = (await request.json()) as {
      customer_name?: string;
      customer_phone?: string;
      customer_email?: string;
      shipping_address?: string;
      city?: string;
      note?: string;
      payment_method?: PaymentMethod;
      coupon_code?: string;
      items?: { productId: number; size: string; quantity: number }[];
    };

    const customerName = body.customer_name?.trim() || "";
    const customerPhone = (body.customer_phone || "").replace(/[\s.-]/g, "");
    const shippingAddress = body.shipping_address?.trim() || "";
    const city = body.city?.trim() || "";
    const paymentMethod = body.payment_method || "COD";

    if (
      customerName.length < 2 ||
      !city ||
      !body.items ||
      body.items.length === 0
    ) {
      return NextResponse.json(
        { error: "Vui lòng điền đầy đủ thông tin giao hàng và giỏ hàng" },
        { status: 400 }
      );
    }

    if (!/^0\d{9}$/.test(customerPhone)) {
      return NextResponse.json(
        { error: "Số điện thoại phải gồm 10 chữ số và bắt đầu bằng số 0" },
        { status: 400 }
      );
    }

    if (shippingAddress.length < 5) {
      return NextResponse.json(
        { error: "Địa chỉ giao hàng quá ngắn (tối thiểu 5 ký tự)" },
        { status: 400 }
      );
    }

    if (!["COD", "BANK_TRANSFER", "FUNDIIN"].includes(paymentMethod)) {
      return NextResponse.json(
        { error: "Phương thức thanh toán không hợp lệ" },
        { status: 400 }
      );
    }

    // Merge duplicate (productId, size) items so stock check cannot be bypassed
    const mergedMap = new Map<
      string,
      { productId: number; size: string; quantity: number }
    >();
    for (const rawItem of body.items) {
      const pid = Number(rawItem.productId);
      const size = String(rawItem.size || "").trim();
      const qty = Math.floor(Number(rawItem.quantity));
      if (!Number.isInteger(pid) || pid <= 0 || !size || !Number.isFinite(qty) || qty < 1) {
        return NextResponse.json(
          { error: "Dữ liệu sản phẩm trong giỏ hàng không hợp lệ" },
          { status: 400 }
        );
      }
      const key = `${pid}::${size}`;
      const prev = mergedMap.get(key);
      if (prev) {
        prev.quantity += qty;
      } else {
        mergedMap.set(key, { productId: pid, size, quantity: qty });
      }
    }

    const db = getDb();
    let subtotal = 0;
    const verifiedItems: CartItem[] = [];

    for (const reqItem of mergedMap.values()) {
      const qty = reqItem.quantity;
      const row = db
        .prepare("SELECT * FROM products WHERE id = ?")
        .get(reqItem.productId) as Record<string, unknown> | undefined;

      if (!row) {
        return NextResponse.json(
          { error: `Sản phẩm #${reqItem.productId} không tồn tại` },
          { status: 400 }
        );
      }

      const product = mapProductRow(row);
      const sizeEntry = product.sizes.find((s) => s.size === reqItem.size);
      if (!sizeEntry || sizeEntry.stock < qty) {
        return NextResponse.json(
          {
            error: `Sản phẩm "${product.name}" (Size ${reqItem.size}) chỉ còn ${
              sizeEntry?.stock ?? 0
            } đôi trong kho`,
          },
          { status: 400 }
        );
      }

      subtotal += product.price * qty;
      verifiedItems.push({
        productId: product.id,
        slug: product.slug,
        name: product.name,
        brand: product.brand,
        sole_type: product.sole_type,
        size: reqItem.size,
        price: product.price,
        original_price: product.original_price,
        image: product.images[0] || "",
        quantity: qty,
      });
    }

    let discountAmount = 0;
    let appliedCoupon: string | null = null;
    if (body.coupon_code?.trim()) {
      const code = body.coupon_code.trim().toUpperCase();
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
          { error: `Mã giảm giá "${code}" không hợp lệ hoặc đã hết hạn` },
          { status: 400 }
        );
      }
      if (subtotal < coupon.min_order) {
        return NextResponse.json(
          {
            error: `Đơn hàng chưa đạt mức tối thiểu để áp dụng mã "${code}"`,
          },
          { status: 400 }
        );
      }

      appliedCoupon = coupon.code;
      discountAmount =
        coupon.discount_type === "percent"
          ? Math.round((subtotal * coupon.discount_value) / 100)
          : coupon.discount_value;
      discountAmount = Math.min(discountAmount, subtotal);
    }

    const shippingFee = subtotal >= 1000000 ? 0 : 30000;
    const total = Math.max(0, subtotal - discountAmount + shippingFee);
    const orderCode = `TS-${new Date()
      .toISOString()
      .slice(2, 7)
      .replace("-", "")}-${Math.floor(1000 + Math.random() * 9000)}`;

    const orderEmail = session.email;

    db.exec("BEGIN");
    try {
      for (const item of verifiedItems) {
        const row = db
          .prepare("SELECT * FROM products WHERE id = ?")
          .get(item.productId) as Record<string, unknown>;
        const product = mapProductRow(row);
        const updatedSizes = product.sizes.map((s) =>
          s.size === item.size
            ? { ...s, stock: Math.max(0, s.stock - item.quantity) }
            : s
        );
        db.prepare("UPDATE products SET sizes_json = ? WHERE id = ?").run(
          JSON.stringify(updatedSizes),
          product.id
        );
      }

      const info = db
        .prepare(
          `
        INSERT INTO orders (
          order_code, customer_name, customer_phone, customer_email,
          shipping_address, city, note, payment_method, coupon_code,
          subtotal, discount_amount, shipping_fee, total, status, items_json
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending', ?)
      `
        )
        .run(
          orderCode,
          customerName,
          customerPhone,
          orderEmail,
          shippingAddress,
          city,
          body.note?.trim() || null,
          paymentMethod,
          appliedCoupon,
          subtotal,
          discountAmount,
          shippingFee,
          total,
          JSON.stringify(verifiedItems)
        );

      db.exec("COMMIT");

      if (session) {
        db.prepare(
          "UPDATE users SET phone = ?, shipping_address = ?, city = ? WHERE id = ?"
        ).run(customerPhone, shippingAddress, city, session.id);
      }

      const created = db
        .prepare("SELECT * FROM orders WHERE id = ?")
        .get(Number(info.lastInsertRowid)) as Record<string, unknown>;

      const order = mapOrderRow(created);
      sendOrderConfirmationEmail(order).catch((err) =>
        console.error("Order confirmation email error:", err)
      );

      return NextResponse.json({ order }, { status: 201 });
    } catch (txErr) {
      db.exec("ROLLBACK");
      throw txErr;
    }
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Không thể tạo đơn hàng" },
      { status: 500 }
    );
  }
}
