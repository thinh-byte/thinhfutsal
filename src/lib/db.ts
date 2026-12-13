import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { hashPassword } from "./auth";
import catalogData from "./catalog.json";
import type {
  CartItem,
  Coupon,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  ProductSize,
  ProductSpecs,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "thinhshop.db");

let dbInstance: DatabaseSync | null = null;

function artUrl(
  brand: string,
  primary: string,
  accent: string,
  sole: string,
  label: string
): string {
  const params = new URLSearchParams({
    brand,
    primary,
    accent,
    sole,
    label,
  });
  return `/api/art?${params.toString()}`;
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const db = new DatabaseSync(DB_PATH);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      category TEXT NOT NULL,
      sole_type TEXT NOT NULL,
      price INTEGER NOT NULL,
      original_price INTEGER NOT NULL,
      discount_percent INTEGER NOT NULL DEFAULT 0,
      badge TEXT,
      is_flash_sale INTEGER NOT NULL DEFAULT 0,
      is_featured INTEGER NOT NULL DEFAULT 0,
      description TEXT NOT NULL,
      specs_json TEXT NOT NULL,
      images_json TEXT NOT NULL,
      sizes_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_code TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_email TEXT,
      shipping_address TEXT NOT NULL,
      city TEXT NOT NULL,
      note TEXT,
      payment_method TEXT NOT NULL,
      coupon_code TEXT,
      subtotal INTEGER NOT NULL,
      discount_amount INTEGER NOT NULL DEFAULT 0,
      shipping_fee INTEGER NOT NULL DEFAULT 0,
      total INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      items_json TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS coupons (
      code TEXT PRIMARY KEY,
      discount_type TEXT NOT NULL,
      discount_value INTEGER NOT NULL,
      min_order INTEGER NOT NULL DEFAULT 0,
      active INTEGER NOT NULL DEFAULT 1
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'customer',
      phone TEXT,
      shipping_address TEXT,
      city TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS user_carts (
      user_id INTEGER PRIMARY KEY,
      items_json TEXT NOT NULL DEFAULT '[]',
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS password_resets (
      email TEXT PRIMARY KEY,
      otp TEXT NOT NULL,
      expires_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER,
      author_name TEXT NOT NULL,
      rating INTEGER NOT NULL DEFAULT 5,
      product_name TEXT NOT NULL,
      comment TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  try {
    db.exec("ALTER TABLE users ADD COLUMN phone TEXT;");
  } catch {}
  try {
    db.exec("ALTER TABLE users ADD COLUMN shipping_address TEXT;");
  } catch {}
  try {
    db.exec("ALTER TABLE users ADD COLUMN city TEXT;");
  } catch {}
  try {
    db.exec("ALTER TABLE orders ADD COLUMN return_reason TEXT;");
  } catch {}

  const countRow = db
    .prepare("SELECT COUNT(*) as cnt FROM products")
    .get() as { cnt: number };

  if (countRow.cnt === 0) {
    seedDatabase(db);
  }

  const userCountRow = db
    .prepare("SELECT COUNT(*) as cnt FROM users")
    .get() as { cnt: number };
  if (userCountRow.cnt === 0) {
    const insertUser = db.prepare(
      "INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)"
    );
    insertUser.run("Quản trị viên", "admin@thinhshop.vn", hashPassword("admin123"), "admin");
    insertUser.run("Nhân viên bán hàng", "staff@thinhshop.vn", hashPassword("staff123"), "staff");
    insertUser.run("Khách hàng", "khach@thinhshop.vn", hashPassword("khach123"), "customer");
  }

  const reviewCountRow = db
    .prepare("SELECT COUNT(*) as cnt FROM reviews")
    .get() as { cnt: number };
  if (reviewCountRow.cnt === 0) {
    const insertReview = db.prepare(
      "INSERT INTO reviews (user_id, author_name, rating, product_name, comment) VALUES (?, ?, ?, ?, ?)"
    );
    insertReview.run(
      null,
      "Anh Minh Đức",
      5,
      "Nike Mercurial Vapor 17 Pro TF",
      "Giày chính hãng 100%, nhân viên tư vấn size rất nhiệt tình. Mình mua Nike Vapor 17 TF rất ưng ý!"
    );
    insertReview.run(
      null,
      "Bạn Thanh Tùng",
      5,
      "Joma Top Flex IN",
      "Đội bóng mình đặt 15 đôi Joma, ship COD check hàng trước khi trả tiền, rất uy tín. Sẽ ủng hộ tiếp!"
    );
    insertReview.run(
      null,
      "Anh Hoàng Nam",
      5,
      "Mizuno Morelia Sala Elite TF",
      "Lần đầu mua giày online, được tư vấn đo chân chuẩn size. Mizuno đẹp hơn hình, bảo hành keo trọn đời luôn."
    );
    insertReview.run(
      null,
      "Bạn Phúc Nguyên",
      5,
      "Adidas Predator 26 League TF",
      "Giày Adidas Predator mua cho con trai, giao nhanh trong 2 tiếng. Nhân viên gọi xác nhận size rất chu đáo."
    );
  }

  dbInstance = db;
  return db;
}

function seedDatabase(db: DatabaseSync): void {
  const seedProducts = catalogData as Array<{
    slug: string;
    name: string;
    brand: string;
    category: string;
    sole_type: string;
    price: number;
    original_price: number;
    discount_percent: number;
    badge: string | null;
    is_flash_sale: number;
    is_featured: number;
    description: string;
    specs: ProductSpecs;
    images: string[];
    sizes: ProductSize[];
  }>;

  const insertProduct = db.prepare(`
    INSERT INTO products (
      slug, name, brand, category, sole_type,
      price, original_price, discount_percent, badge,
      is_flash_sale, is_featured, description,
      specs_json, images_json, sizes_json
    ) VALUES (
      @slug, @name, @brand, @category, @sole_type,
      @price, @original_price, @discount_percent, @badge,
      @is_flash_sale, @is_featured, @description,
      @specs_json, @images_json, @sizes_json
    )
  `);

  db.exec("BEGIN");
  try {
    for (const p of seedProducts) {
      insertProduct.run({
        slug: p.slug,
        name: p.name,
        brand: p.brand,
        category: p.category,
        sole_type: p.sole_type,
        price: p.price,
        original_price: p.original_price,
        discount_percent: p.discount_percent,
        badge: p.badge,
        is_flash_sale: p.is_flash_sale,
        is_featured: p.is_featured,
        description: p.description,
        specs_json: JSON.stringify(p.specs),
        images_json: JSON.stringify(p.images),
        sizes_json: JSON.stringify(p.sizes),
      });
    }
    db.exec("COMMIT");
  } catch (err) {
    db.exec("ROLLBACK");
    throw err;
  }

  const insertCoupon = db.prepare(`
    INSERT INTO coupons (code, discount_type, discount_value, min_order, active)
    VALUES (@code, @discount_type, @discount_value, @min_order, @active)
  `);

  const seedCoupons: Coupon[] = [
    {
      code: "THINH50K",
      discount_type: "fixed",
      discount_value: 50000,
      min_order: 500000,
      active: true,
    },
    {
      code: "FUTSAL10",
      discount_type: "percent",
      discount_value: 10,
      min_order: 1000000,
      active: true,
    },
    {
      code: "NEWMEMBER",
      discount_type: "fixed",
      discount_value: 100000,
      min_order: 1500000,
      active: true,
    },
  ];

  for (const c of seedCoupons) {
    insertCoupon.run({
      code: c.code,
      discount_type: c.discount_type,
      discount_value: c.discount_value,
      min_order: c.min_order,
      active: c.active ? 1 : 0,
    });
  }

  const insertOrder = db.prepare(`
    INSERT INTO orders (
      order_code, customer_name, customer_phone, customer_email,
      shipping_address, city, note, payment_method, coupon_code,
      subtotal, discount_amount, shipping_fee, total, status, items_json
    ) VALUES (
      @order_code, @customer_name, @customer_phone, @customer_email,
      @shipping_address, @city, @note, @payment_method, @coupon_code,
      @subtotal, @discount_amount, @shipping_fee, @total, @status, @items_json
    )
  `);

  insertOrder.run({
    order_code: "TS-202611-0001",
    customer_name: "Nguyễn Minh Khoa",
    customer_phone: "0909123456",
    customer_email: "khoa.nguyen@example.com",
    shipping_address: "42 Nguyễn Thị Minh Khai, Quận 1",
    city: "TP. Hồ Chí Minh",
    note: "Giao giờ hành chính, tặng kèm tất nếu còn chương trình",
    payment_method: "COD",
    coupon_code: "THINH50K",
    subtotal: 2450000,
    discount_amount: 50000,
    shipping_fee: 0,
    total: 2400000,
    status: "confirmed",
    items_json: JSON.stringify([
      {
        productId: 1,
        slug: "nike-mercurial-vapor-17-pro-tf-vjr-iv2368-800",
        name: "Nike Mercurial Vapor 17 Pro TF VJR - IV2368-800 - Cam Laser",
        brand: "Nike",
        sole_type: "TF",
        size: "41",
        price: 2590000,
        original_price: 3090000,
        image: "/images/products/real-5.jpg",
        quantity: 1,
      },
    ]),
  });
}

export function mapProductRow(row: Record<string, unknown>): Product {
  return {
    id: Number(row.id),
    slug: String(row.slug),
    name: String(row.name),
    brand: String(row.brand),
    category: row.category as Product["category"],
    sole_type: row.sole_type as Product["sole_type"],
    price: Number(row.price),
    original_price: Number(row.original_price),
    discount_percent: Number(row.discount_percent),
    badge: row.badge ? String(row.badge) : null,
    is_flash_sale: Boolean(row.is_flash_sale),
    is_featured: Boolean(row.is_featured),
    description: String(row.description),
    specs: JSON.parse(String(row.specs_json)) as ProductSpecs,
    images: JSON.parse(String(row.images_json)) as string[],
    sizes: JSON.parse(String(row.sizes_json)) as ProductSize[],
    created_at: String(row.created_at),
  };
}

export function mapOrderRow(row: Record<string, unknown>): Order {
  return {
    id: Number(row.id),
    order_code: String(row.order_code),
    customer_name: String(row.customer_name),
    customer_phone: String(row.customer_phone),
    customer_email: row.customer_email ? String(row.customer_email) : null,
    shipping_address: String(row.shipping_address),
    city: String(row.city),
    note: row.note ? String(row.note) : null,
    payment_method: row.payment_method as PaymentMethod,
    coupon_code: row.coupon_code ? String(row.coupon_code) : null,
    subtotal: Number(row.subtotal),
    discount_amount: Number(row.discount_amount),
    shipping_fee: Number(row.shipping_fee),
    total: Number(row.total),
    status: row.status as OrderStatus,
    return_reason: row.return_reason ? String(row.return_reason) : null,
    items: JSON.parse(String(row.items_json)) as CartItem[],
    created_at: String(row.created_at),
  };
}
