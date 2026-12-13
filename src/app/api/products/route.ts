import { NextRequest, NextResponse } from "next/server";
import { requireRole } from "@/lib/auth";
import { getDb, mapProductRow } from "@/lib/db";
import { slugify } from "@/lib/format";
import {
  isValidImageUrl,
  MIN_PRODUCT_PRICE,
  VALID_PRODUCT_CATEGORIES,
  VALID_SOLE_TYPES,
  validateProductSizes,
} from "@/lib/productValidation";
import type { ProductSize, ProductSpecs } from "@/lib/types";

export async function GET(request: NextRequest) {
  try {
    const db = getDb();
    const { searchParams } = request.nextUrl;

    const q = (searchParams.get("q") || "").trim().toLowerCase();
    const category = (searchParams.get("category") || "").trim();
    const brand = (searchParams.get("brand") || "").trim();
    const sole = (searchParams.get("sole") || "").trim();
    const size = (searchParams.get("size") || "").trim();
    const flashSale = searchParams.get("flashSale");
    const featured = searchParams.get("featured");
    const minPrice = Number(searchParams.get("minPrice") || 0);
    const maxPrice = Number(searchParams.get("maxPrice") || 0);
    const sort = searchParams.get("sort") || "newest";

    const rows = db
      .prepare("SELECT * FROM products ORDER BY id DESC")
      .all() as Record<string, unknown>[];

    let products = rows.map(mapProductRow);

    if (q) {
      products = products.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.sole_type.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
      );
    }

    if (category && category !== "all") {
      products = products.filter((p) => p.category === category);
    }

    if (brand && brand !== "all") {
      products = products.filter(
        (p) => p.brand.toLowerCase() === brand.toLowerCase()
      );
    }

    if (sole && sole !== "all") {
      products = products.filter(
        (p) => p.sole_type.toLowerCase() === sole.toLowerCase()
      );
    }

    if (size) {
      products = products.filter((p) =>
        p.sizes.some((s) => s.size === size && s.stock > 0)
      );
    }

    if (flashSale === "true") {
      products = products.filter((p) => p.is_flash_sale);
    }

    if (featured === "true") {
      products = products.filter((p) => p.is_featured);
    }

    if (minPrice > 0) {
      products = products.filter((p) => p.price >= minPrice);
    }

    if (maxPrice > 0) {
      products = products.filter((p) => p.price <= maxPrice);
    }

    if (sort === "price_asc") {
      products.sort((a, b) => a.price - b.price);
    } else if (sort === "price_desc") {
      products.sort((a, b) => b.price - a.price);
    } else if (sort === "discount_desc") {
      products.sort((a, b) => b.discount_percent - a.discount_percent);
    }

    return NextResponse.json({ products, total: products.length });
  } catch (error) {
    console.error("GET /api/products error:", error);
    return NextResponse.json(
      { error: "Không thể tải danh sách sản phẩm" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await requireRole(["admin"]);
    if (auth.error) return auth.error;

    const body = (await request.json()) as {
      name?: string;
      brand?: string;
      category?: string;
      sole_type?: string;
      price?: number;
      original_price?: number;
      badge?: string | null;
      is_flash_sale?: boolean;
      is_featured?: boolean;
      description?: string;
      specs?: ProductSpecs;
      images?: string[];
      sizes?: ProductSize[];
    };

    const name = body.name?.trim() || "";
    const brand = body.brand?.trim() || "";
    const category = body.category || "";
    const soleType = body.sole_type || "";

    if (name.length < 3 || name.length > 150) {
      return NextResponse.json(
        { error: "Tên sản phẩm phải từ 3 đến 150 ký tự" },
        { status: 400 }
      );
    }

    if (!brand) {
      return NextResponse.json(
        { error: "Vui lòng chọn thương hiệu" },
        { status: 400 }
      );
    }

    if (
      !VALID_PRODUCT_CATEGORIES.includes(
        category as (typeof VALID_PRODUCT_CATEGORIES)[number]
      )
    ) {
      return NextResponse.json(
        { error: "Danh mục sản phẩm không hợp lệ" },
        { status: 400 }
      );
    }

    if (
      !VALID_SOLE_TYPES.includes(soleType as (typeof VALID_SOLE_TYPES)[number])
    ) {
      return NextResponse.json(
        { error: "Loại đế sản phẩm không hợp lệ" },
        { status: 400 }
      );
    }

    const price = Math.round(Number(body.price || 0));
    if (!Number.isFinite(price) || price < MIN_PRODUCT_PRICE) {
      return NextResponse.json(
        {
          error: `Giá bán phải từ ${MIN_PRODUCT_PRICE.toLocaleString(
            "vi-VN"
          )}đ trở lên`,
        },
        { status: 400 }
      );
    }

    const originalPrice =
      body.original_price !== undefined
        ? Math.round(Number(body.original_price))
        : price;
    if (!Number.isFinite(originalPrice) || originalPrice < price) {
      return NextResponse.json(
        { error: "Giá gốc phải lớn hơn hoặc bằng giá bán" },
        { status: 400 }
      );
    }

    const db = getDb();
    const dupName = db
      .prepare("SELECT id FROM products WHERE lower(name) = lower(?)")
      .get(name) as { id: number } | undefined;
    if (dupName) {
      return NextResponse.json(
        { error: "Đã tồn tại sản phẩm có tên này" },
        { status: 409 }
      );
    }

    const discountPercent =
      originalPrice > price
        ? Math.round(((originalPrice - price) / originalPrice) * 100)
        : 0;

    let slug = slugify(name);
    const existing = db
      .prepare("SELECT id FROM products WHERE slug = ?")
      .get(slug) as { id: number } | undefined;
    if (existing) {
      slug = `${slug}-${Date.now().toString().slice(-4)}`;
    }

    const rawImages =
      body.images && body.images.length > 0
        ? body.images.map((u) => u.trim()).filter(Boolean)
        : ["/images/products/real-1.jpg"];
    for (const img of rawImages) {
      if (!isValidImageUrl(img)) {
        return NextResponse.json(
          { error: "Link ảnh phải bắt đầu bằng http://, https:// hoặc /" },
          { status: 400 }
        );
      }
    }
    const images = rawImages;

    const sizes: ProductSize[] =
      body.sizes && body.sizes.length > 0
        ? body.sizes
        : [
            { size: "39", stock: 5 },
            { size: "40", stock: 8 },
            { size: "41", stock: 10 },
            { size: "42", stock: 8 },
            { size: "43", stock: 5 },
          ];
    const sizeErr = validateProductSizes(sizes);
    if (sizeErr) {
      return NextResponse.json({ error: sizeErr }, { status: 400 });
    }

    const info = db
      .prepare(
        `
      INSERT INTO products (
        slug, name, brand, category, sole_type,
        price, original_price, discount_percent, badge,
        is_flash_sale, is_featured, description,
        specs_json, images_json, sizes_json
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `
      )
      .run(
        slug,
        name,
        brand,
        category,
        soleType,
        price,
        originalPrice,
        discountPercent,
        body.badge ?? null,
        body.is_flash_sale ? 1 : 0,
        body.is_featured ? 1 : 0,
        body.description?.trim() || "Sản phẩm chính hãng tại Thịnh Shop.",
        JSON.stringify(body.specs || {}),
        JSON.stringify(images),
        JSON.stringify(sizes)
      );

    const created = db
      .prepare("SELECT * FROM products WHERE id = ?")
      .get(Number(info.lastInsertRowid)) as Record<string, unknown>;

    return NextResponse.json(
      { product: mapProductRow(created) },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/products error:", error);
    return NextResponse.json(
      { error: "Không thể tạo sản phẩm mới" },
      { status: 500 }
    );
  }
}
