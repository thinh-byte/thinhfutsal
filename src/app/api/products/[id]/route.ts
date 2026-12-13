import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getDb, mapProductRow } from "@/lib/db";
import {
  isValidImageUrl,
  MIN_PRODUCT_PRICE,
  validateProductSizes,
} from "@/lib/productValidation";
import type { CartItem, ProductSize } from "@/lib/types";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const db = getDb();

    const row = /^\d+$/.test(id)
      ? (db.prepare("SELECT * FROM products WHERE id = ?").get(Number(id)) as
          | Record<string, unknown>
          | undefined)
      : (db.prepare("SELECT * FROM products WHERE slug = ?").get(id) as
          | Record<string, unknown>
          | undefined);

    if (!row) {
      return NextResponse.json(
        { error: "Không tìm thấy sản phẩm" },
        { status: 404 }
      );
    }

    return NextResponse.json({ product: mapProductRow(row) });
  } catch (error) {
    console.error("GET /api/products/[id] error:", error);
    return NextResponse.json(
      { error: "Lỗi khi lấy thông tin sản phẩm" },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireRole(["admin"]);
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const db = getDb();
    const existing = db
      .prepare("SELECT * FROM products WHERE id = ?")
      .get(Number(id)) as Record<string, unknown> | undefined;

    if (!existing) {
      return NextResponse.json(
        { error: "Không tìm thấy sản phẩm" },
        { status: 404 }
      );
    }

    const current = mapProductRow(existing);
    const body = (await request.json()) as {
      name?: string;
      price?: number;
      original_price?: number;
      badge?: string | null;
      is_flash_sale?: boolean;
      is_featured?: boolean;
      images?: string[];
      sizes?: ProductSize[];
      description?: string;
    };

    const nextName =
      body.name !== undefined ? body.name.trim() : current.name;
    if (nextName.length < 3 || nextName.length > 150) {
      return NextResponse.json(
        { error: "Tên sản phẩm phải từ 3 đến 150 ký tự" },
        { status: 400 }
      );
    }

    const dupName = db
      .prepare(
        "SELECT id FROM products WHERE lower(name) = lower(?) AND id != ?"
      )
      .get(nextName, current.id) as { id: number } | undefined;
    if (dupName) {
      return NextResponse.json(
        { error: "Đã tồn tại sản phẩm khác có tên này" },
        { status: 409 }
      );
    }

    const price =
      body.price !== undefined
        ? Math.round(Number(body.price))
        : current.price;
    if (!Number.isFinite(price) || price < MIN_PRODUCT_PRICE) {
      return NextResponse.json(
        { error: `Giá bán phải từ ${MIN_PRODUCT_PRICE.toLocaleString("vi-VN")}đ trở lên` },
        { status: 400 }
      );
    }

    const originalPrice =
      body.original_price !== undefined
        ? Math.round(Number(body.original_price))
        : current.original_price;
    if (!Number.isFinite(originalPrice) || originalPrice < price) {
      return NextResponse.json(
        { error: "Giá gốc phải lớn hơn hoặc bằng giá bán" },
        { status: 400 }
      );
    }

    let nextImages = current.images;
    if (body.images !== undefined) {
      const cleaned = body.images.map((u) => u.trim()).filter(Boolean);
      if (cleaned.length === 0) {
        return NextResponse.json(
          { error: "Sản phẩm phải có ít nhất 1 ảnh" },
          { status: 400 }
        );
      }
      for (const img of cleaned) {
        if (!isValidImageUrl(img)) {
          return NextResponse.json(
            { error: "Link ảnh phải bắt đầu bằng http://, https:// hoặc /" },
            { status: 400 }
          );
        }
      }
      nextImages = cleaned;
    }

    const nextSizes = body.sizes ?? current.sizes;
    const sizeErr = validateProductSizes(nextSizes);
    if (sizeErr) {
      return NextResponse.json({ error: sizeErr }, { status: 400 });
    }

    const discountPercent =
      originalPrice > price
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : 0;

    db.prepare(
      `
      UPDATE products
      SET name = ?, price = ?, original_price = ?, discount_percent = ?,
          badge = ?, is_flash_sale = ?, is_featured = ?, images_json = ?, sizes_json = ?, description = ?
      WHERE id = ?
    `
    ).run(
      nextName,
      price,
      originalPrice,
      discountPercent,
      body.badge !== undefined ? body.badge : current.badge,
      body.is_flash_sale !== undefined
        ? body.is_flash_sale
          ? 1
          : 0
        : current.is_flash_sale
        ? 1
        : 0,
      body.is_featured !== undefined
        ? body.is_featured
          ? 1
          : 0
        : current.is_featured
        ? 1
        : 0,
      JSON.stringify(nextImages),
      JSON.stringify(nextSizes),
      body.description ?? current.description,
      current.id
    );

    const updated = db
      .prepare("SELECT * FROM products WHERE id = ?")
      .get(current.id) as Record<string, unknown>;

    return NextResponse.json({ product: mapProductRow(updated) });
  } catch (error) {
    console.error("PATCH /api/products/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể cập nhật sản phẩm" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireRole(["admin"]);
    if (auth.error) return auth.error;

    const { id } = await context.params;
    const productId = Number(id);
    const db = getDb();

    const orderRows = db
      .prepare("SELECT order_code, items_json FROM orders")
      .all() as Array<{ order_code: string; items_json: string }>;

    for (const row of orderRows) {
      try {
        const items = JSON.parse(row.items_json) as CartItem[];
        if (items.some((item) => item.productId === productId)) {
          return NextResponse.json(
            {
              error: `Không thể xóa sản phẩm vì đã tồn tại trong đơn hàng ${row.order_code}`,
            },
            { status: 400 }
          );
        }
      } catch {
        // ignore malformed items_json
      }
    }

    const res = db.prepare("DELETE FROM products WHERE id = ?").run(productId);

    if (res.changes === 0) {
      return NextResponse.json(
        { error: "Không tìm thấy sản phẩm" },
        { status: 404 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("DELETE /api/products/[id] error:", error);
    return NextResponse.json(
      { error: "Không thể xóa sản phẩm" },
      { status: 500 }
    );
  }
}
