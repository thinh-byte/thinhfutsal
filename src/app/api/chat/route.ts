import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { getDb, mapOrderRow, mapProductRow } from "@/lib/db";
import { formatVND, ORDER_STATUS_LABELS } from "@/lib/format";
import type { CartItem, Product, ProductSize } from "@/lib/types";

interface SuggestedProduct {
  id: number;
  slug: string;
  name: string;
  brand: string;
  price: number;
  original_price: number;
  image: string;
  sole_type: string;
  sizes: ProductSize[];
}

interface ChatCoupon {
  code: string;
  discount_type: "percent" | "fixed";
  discount_value: number;
  min_order: number;
}

interface ChatAction {
  label: string;
  href?: string;
  action?: "open_cart";
}

interface HistoryItem {
  role: "user" | "assistant";
  text: string;
}

const KNOWN_BRANDS = [
  "nike",
  "adidas",
  "mizuno",
  "joma",
  "asics",
  "kamito",
  "kelme",
  "puma",
  "zocker",
];

const SHOP_SYSTEM_GUIDE = `
Hệ thống ThinhFutsal (Giày đá bóng chính hãng):
1. Tài khoản & Đăng nhập (/login):
   - Đăng ký tài khoản yêu cầu họ tên 2-50 ký tự, email hợp lệ, mật khẩu >= 6 ký tự gồm cả chữ cái và số.
   - Quên mật khẩu (/login -> Quên mật khẩu?): Xác thực 3 bước qua mã OTP 6 số gửi về Gmail (hiệu lực 5 phút).
   - Hỗ trợ đăng nhập nhanh bằng tài khoản Google.
   - Phân quyền: Customer (mua hàng, quản lý tài khoản), Staff (xử lý đơn hàng), Admin (toàn quyền).
2. Giỏ hàng & Mua hàng:
   - Bắt buộc đăng nhập mới được thêm vào giỏ hàng và đặt hàng.
   - Giỏ hàng lưu riêng theo từng tài khoản trong SQLite và tự giới hạn số lượng không vượt quá tồn kho từng size.
   - Bộ lọc sản phẩm (/collections): Tìm kiếm, lọc khoảng giá, loại sân (TF/IC/FG/Phụ kiện), hãng, size lẻ 38-44, chỉ hiện hàng giảm giá, phân trang 24 SP/trang.
3. Thanh toán & Giao hàng (/checkout):
   - Tự động điền SĐT, Tỉnh/TP, Địa chỉ mặc định đã lưu từ tài khoản.
   - 3 phương thức: COD (nhận hàng trả tiền), Chuyển khoản ngân hàng (tạo mã VietQR tự động kèm nội dung mã đơn), Trả góp 0% qua Fundiin.
   - Freeship toàn quốc đơn từ 1.000.000đ (đơn dưới 1 triệu phí 30.000đ).
   - Gửi email xác nhận khi đặt hàng thành công và thông báo khi giao hàng thành công.
4. Hủy đơn & Trả hàng / Hoàn tiền (/account):
   - Khách có thể tự bấm Hủy đơn hàng khi đơn còn trạng thái Chờ xác nhận (hệ thống tự hoàn lại tồn kho).
   - Đơn đã Hoàn thành có thể bấm Yêu cầu trả hàng / Hoàn tiền kèm lý do trong vòng 7 ngày kể từ ngày đặt; Admin duyệt sẽ hoàn tồn kho và gửi email xác nhận.
   - Quản lý tài khoản (/account) gồm 3 tab: Đơn hàng của tôi (có lọc trạng thái), Thông tin & Địa chỉ mặc định, Đổi mật khẩu.
5. Thông tin & Trang khác:
   - Cửa hàng (/pages/cua-hang): 3 chi nhánh TP.HCM (THF I: 27 Đường D52 Tân Bình - Hotline 0968851902; THF II: 32A Thạch Thị Thanh Q.1; THF III: 48 Phạm Văn Bạch Gò Vấp). Mở cửa 09:00 - 21:00 hằng ngày.
   - Chính sách khách hàng (/pages/khach-hang), Tin tức giày (/news), Tuyển dụng (/pages/tuyen-dung), Liên hệ (/pages/lien-he).
`.trim();

function extractConstraints(text: string) {
  const q = text.toLowerCase();
  const brand = KNOWN_BRANDS.find((b) => q.includes(b));

  let sole: "TF" | "IC" | "FG" | undefined;
  if (
    q.includes("tf") ||
    q.includes("cỏ nhân tạo") ||
    q.includes("co nhan tao") ||
    q.includes("phủi") ||
    q.includes("sân 7")
  ) {
    sole = "TF";
  } else if (
    q.includes("ic") ||
    q.includes("futsal") ||
    q.includes("trong nhà") ||
    q.includes("sân gỗ") ||
    q.includes("sân 5")
  ) {
    sole = "IC";
  } else if (
    q.includes("fg") ||
    q.includes("cỏ tự nhiên") ||
    q.includes("sân 11")
  ) {
    sole = "FG";
  }

  const wantsSale =
    q.includes("giảm") ||
    q.includes("sale") ||
    q.includes("khuyến mãi") ||
    q.includes("rẻ");

  let maxPrice: number | undefined;
  let minPrice: number | undefined;
  const underMatch = q.match(
    /(?:dưới|duoi|<)\s*(\d+(?:[.,]\d+)?)\s*(?:tr|triệu|trieu)/
  );
  const overMatch = q.match(
    /(?:trên|tren|>)\s*(\d+(?:[.,]\d+)?)\s*(?:tr|triệu|trieu)/
  );
  if (underMatch) {
    maxPrice = Math.round(parseFloat(underMatch[1].replace(",", ".")) * 1000000);
  } else if (overMatch) {
    minPrice = Math.round(parseFloat(overMatch[1].replace(",", ".")) * 1000000);
  } else if (q.includes("1 - 2") || q.includes("1 đến 2")) {
    minPrice = 1000000;
    maxPrice = 2000000;
  } else if (q.includes("2 - 3") || q.includes("2 đến 3")) {
    minPrice = 2000000;
    maxPrice = 3000000;
  }

  const sizeMatch = q.match(/\b(38|39|40|41|42|43|44)(?:\.5)?\b/);
  const wantedSize = sizeMatch?.[0];

  return { brand, sole, wantsSale, minPrice, maxPrice, wantedSize };
}

function findProductsWithContext(
  message: string,
  history: HistoryItem[],
  allProducts: Product[]
) {
  const current = extractConstraints(message);
  const recentUsers = history
    .filter((h) => h.role === "user")
    .slice(-3)
    .map((h) => extractConstraints(h.text));

  let brand = current.brand;
  let sole = current.sole;
  const minPrice = current.minPrice;
  const maxPrice = current.maxPrice;
  const wantedSize = current.wantedSize;
  const wantsSale = current.wantsSale;

  const isFollowUpPriceOrSize =
    !brand &&
    !sole &&
    (minPrice !== undefined || maxPrice !== undefined || wantedSize !== undefined);

  if (isFollowUpPriceOrSize) {
    for (let i = recentUsers.length - 1; i >= 0; i--) {
      if (!brand && recentUsers[i].brand) brand = recentUsers[i].brand;
      if (!sole && recentUsers[i].sole) sole = recentUsers[i].sole;
    }
  }

  let list = allProducts.filter((p) => {
    if (brand && p.brand.toLowerCase() !== brand) return false;
    if (sole && p.sole_type !== sole) return false;
    if (minPrice !== undefined && p.price < minPrice) return false;
    if (maxPrice !== undefined && p.price > maxPrice) return false;
    if (
      wantedSize &&
      !p.sizes.some((s) => s.size === wantedSize && s.stock > 0)
    ) {
      return false;
    }
    return true;
  });

  if (wantsSale) {
    list = [...list].sort((a, b) => b.discount_percent - a.discount_percent);
  }

  const hasExplicitFilter = Boolean(
    brand ||
      sole ||
      wantsSale ||
      wantedSize ||
      minPrice !== undefined ||
      maxPrice !== undefined
  );

  if (!hasExplicitFilter) {
    const q = message.toLowerCase();
    const tokens = q
      .split(/\s+/)
      .filter(
        (t) =>
          t.length >= 3 &&
          ![
            "giày",
            "mua",
            "tư",
            "vấn",
            "shop",
            "cho",
            "mình",
            "xin",
            "của",
            "với",
            "tính",
            "năng",
            "cách",
            "làm",
            "sao",
            "giỏ",
            "hàng",
            "đơn",
            "tài",
            "khoản",
          ].includes(t)
      );
    if (tokens.length > 0) {
      const byName = allProducts.filter((p) =>
        tokens.some((t) => p.name.toLowerCase().includes(t))
      );
      list = byName.length > 0 ? byName : [];
    } else {
      list = [];
    }
  }

  const qp = new URLSearchParams();
  if (brand) {
    qp.set("brand", brand.charAt(0).toUpperCase() + brand.slice(1));
  }
  if (sole) qp.set("sole", sole);
  if (minPrice !== undefined) qp.set("minPrice", String(minPrice));
  if (maxPrice !== undefined) qp.set("maxPrice", String(maxPrice));
  if (wantsSale) qp.set("sort", "discount_desc");

  const collectionsHref =
    qp.toString().length > 0 ? `/collections?${qp.toString()}` : "/collections";

  return {
    items: list.slice(0, 3),
    totalMatches: list.length,
    collectionsHref: list.length > 3 ? collectionsHref : undefined,
  };
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      message?: string;
      history?: HistoryItem[];
    };
    const message = body.message?.trim() || "";
    const history = Array.isArray(body.history) ? body.history.slice(-6) : [];

    if (!message) {
      return NextResponse.json(
        { error: "Vui lòng nhập nội dung cần tư vấn" },
        { status: 400 }
      );
    }

    const db = getDb();
    const productRows = db
      .prepare("SELECT * FROM products ORDER BY is_featured DESC, id DESC")
      .all() as Record<string, unknown>[];
    const allProducts = productRows.map(mapProductRow);

    const couponRows = db
      .prepare("SELECT * FROM coupons WHERE active = 1")
      .all() as Array<{
      code: string;
      discount_type: "percent" | "fixed";
      discount_value: number;
      min_order: number;
    }>;

    const session = await getSessionUser();
    const userRow = session
      ? (db
          .prepare(
            "SELECT id, name, email, role, phone, shipping_address, city FROM users WHERE id = ?"
          )
          .get(session.id) as
          | {
              id: number;
              name: string;
              email: string;
              role: string;
              phone: string | null;
              shipping_address: string | null;
              city: string | null;
            }
          | undefined)
      : undefined;

    const cartRow = session
      ? (db
          .prepare("SELECT items_json FROM user_carts WHERE user_id = ?")
          .get(session.id) as { items_json: string } | undefined)
      : undefined;
    let cartItems: CartItem[] = [];
    if (cartRow?.items_json) {
      try {
        const parsed = JSON.parse(cartRow.items_json) as CartItem[];
        if (Array.isArray(parsed)) cartItems = parsed;
      } catch {}
    }

    const userOrders = session
      ? (
          db
            .prepare(
              "SELECT * FROM orders WHERE lower(customer_email) = lower(?) ORDER BY id DESC LIMIT 3"
            )
            .all(session.email) as Record<string, unknown>[]
        ).map(mapOrderRow)
      : [];

    const { items: matchedProducts, totalMatches, collectionsHref } =
      findProductsWithContext(message, history, allProducts);

    const suggested: SuggestedProduct[] = matchedProducts.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      brand: p.brand,
      price: p.price,
      original_price: p.original_price,
      image: p.images[0] || "",
      sole_type: p.sole_type,
      sizes: p.sizes.filter((s) => s.stock > 0),
    }));

    const q = message.toLowerCase();
    const wantsCoupons =
      q.includes("mã") ||
      q.includes("giảm giá") ||
      q.includes("khuyến mãi") ||
      q.includes("voucher");
    const couponsPayload: ChatCoupon[] | undefined =
      wantsCoupons && couponRows.length > 0 ? couponRows : undefined;

    const actions: ChatAction[] = [];

    // Context-aware navigation actions
    if (q.includes("giỏ hàng") || q.includes("trong giỏ")) {
      actions.push({ label: "Mở giỏ hàng", action: "open_cart" });
      if (cartItems.length > 0) {
        actions.push({ label: "Thanh toán ngay", href: "/checkout" });
      }
    } else if (q.includes("thanh toán") || q.includes("vietqr") || q.includes("fundiin")) {
      actions.push({ label: "Tới trang Thanh toán", href: "/checkout" });
    } else if (
      q.includes("đơn hàng") ||
      q.includes("hủy đơn") ||
      q.includes("trả hàng") ||
      q.includes("hoàn tiền") ||
      q.includes("địa chỉ của tôi") ||
      q.includes("địa chỉ mặc định") ||
      q.includes("đổi mật khẩu")
    ) {
      actions.push({
        label: session ? "Mở Quản lý tài khoản" : "Đăng nhập ngay",
        href: session ? "/account" : "/login",
      });
    } else if (q.includes("đăng nhập") || q.includes("đăng ký") || q.includes("otp") || q.includes("quên mật khẩu") || q.includes("google")) {
      actions.push({ label: "Trang Đăng nhập / Đăng ký", href: "/login" });
    } else if (q.includes("tin tức") || q.includes("bài viết")) {
      actions.push({ label: "Xem Tin tức giày", href: "/news" });
    } else if (q.includes("tuyển dụng") || q.includes("việc làm")) {
      actions.push({ label: "Xem Tuyển dụng", href: "/pages/tuyen-dung" });
    } else if (q.includes("liên hệ")) {
      actions.push({ label: "Trang Liên hệ", href: "/pages/lien-he" });
    } else if (q.includes("cửa hàng") || q.includes("địa chỉ shop")) {
      actions.push({ label: "Xem Hệ thống cửa hàng", href: "/pages/cua-hang" });
    }

    // Optional Gemini API with full system guide & live user context
    const geminiKey = process.env.GEMINI_API_KEY;
    if (geminiKey) {
      try {
        const liveContext = [
          SHOP_SYSTEM_GUIDE,
          `Mã giảm giá đang bật: ${
            couponRows
              .map(
                (c) =>
                  `${c.code} (giảm ${
                    c.discount_type === "percent"
                      ? `${c.discount_value}%`
                      : formatVND(c.discount_value)
                  }, đơn tối thiểu ${formatVND(c.min_order)})`
              )
              .join("; ") || "Không có"
          }.`,
          userRow
            ? `Khách đang đăng nhập: ${userRow.name} (${userRow.email}, vai trò ${userRow.role}), SĐT: ${userRow.phone || "chưa lưu"}, Địa chỉ: ${
                userRow.shipping_address
                  ? `${userRow.shipping_address}, ${userRow.city || ""}`
                  : "chưa lưu"
              }.`
            : "Khách hiện chưa đăng nhập.",
          cartItems.length > 0
            ? `Giỏ hàng hiện tại (${cartItems.reduce(
                (s, i) => s + i.quantity,
                0
              )} sản phẩm, tạm tính ${formatVND(
                cartItems.reduce((s, i) => s + i.price * i.quantity, 0)
              )}): ${cartItems
                .map((i) => `${i.name} (Size ${i.size} x ${i.quantity})`)
                .join(", ")}.`
            : "Giỏ hàng hiện đang trống.",
          suggested.length > 0
            ? `Sản phẩm gợi ý (${totalMatches} mẫu phù hợp): ${suggested
                .map((p) => `${p.name} - ${formatVND(p.price)} (${p.sole_type})`)
                .join(" | ")}.`
            : "",
          userOrders.length > 0
            ? `Đơn hàng gần đây: ${userOrders
                .map(
                  (o) =>
                    `${o.order_code}: ${ORDER_STATUS_LABELS[o.status] || o.status}, tổng ${formatVND(o.total)}`
                )
                .join("; ")}.`
            : "",
        ]
          .filter(Boolean)
          .join("\n\n");

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
            geminiKey
          )}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              systemInstruction: {
                parts: [
                  {
                    text: `Bạn là trợ lý AI am hiểu mọi tính năng của website ThinhFutsal. Trả lời bằng tiếng Việt ngắn gọn, chính xác theo dữ liệu thật sau:\n\n${liveContext}`,
                  },
                ],
              },
              contents: [
                ...history.map((h) => ({
                  role: h.role === "assistant" ? "model" : "user",
                  parts: [{ text: h.text }],
                })),
                { role: "user", parts: [{ text: message }] },
              ],
            }),
          }
        );

        if (geminiRes.ok) {
          const gData = (await geminiRes.json()) as {
            candidates?: Array<{
              content?: { parts?: Array<{ text?: string }> };
            }>;
          };
          const replyText =
            gData.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
          if (replyText) {
            return NextResponse.json({
              reply: replyText,
              products: suggested,
              coupons: couponsPayload,
              totalMatches,
              collectionsHref,
              actions,
            });
          }
        }
      } catch {
        // Fallback below
      }
    }

    // Smart local rule-based engine covering 100% of project features
    if (q.includes("giỏ hàng") || q.includes("trong giỏ")) {
      if (!session) {
        return NextResponse.json({
          reply:
            "Theo quy định của ThinhFutsal, bạn cần đăng nhập mới có thể thêm sản phẩm vào giỏ hàng (mỗi tài khoản có giỏ hàng lưu riêng trong hệ thống).",
          products: [],
          actions: [{ label: "Đăng nhập ngay", href: "/login" }],
        });
      }
      if (cartItems.length === 0) {
        return NextResponse.json({
          reply: `Giỏ hàng của tài khoản ${session.email} hiện đang trống. Bạn muốn tìm mẫu giày nào để thêm vào giỏ không?`,
          products: [],
          actions: [{ label: "Xem tất cả sản phẩm", href: "/collections" }],
        });
      }
      const cartSum = cartItems.reduce((s, i) => s + i.price * i.quantity, 0);
      return NextResponse.json({
        reply:
          `Giỏ hàng hiện tại của bạn (${cartItems.reduce(
            (s, i) => s + i.quantity,
            0
          )} sản phẩm):\n` +
          cartItems
            .map(
              (i) =>
                `• ${i.name} (Size ${i.size} × ${i.quantity}) — ${formatVND(
                  i.price * i.quantity
                )}`
            )
            .join("\n") +
          `\nTạm tính: ${formatVND(cartSum)}${
            cartSum >= 1000000
              ? " (Đã đủ điều kiện Freeship!)"
              : ` (Mua thêm ${formatVND(1000000 - cartSum)} để được Freeship)`
          }.`,
        products: [],
        actions,
      });
    }

    if (q.includes("địa chỉ của tôi") || q.includes("địa chỉ mặc định") || q.includes("thông tin cá nhân")) {
      if (!userRow) {
        return NextResponse.json({
          reply: "Bạn vui lòng đăng nhập để xem hoặc cập nhật địa chỉ giao hàng mặc định nhé!",
          products: [],
          actions: [{ label: "Đăng nhập ngay", href: "/login" }],
        });
      }
      return NextResponse.json({
        reply: userRow.shipping_address
          ? `Thông tin giao hàng mặc định đã lưu của bạn:\n• Họ tên: ${userRow.name}\n• SĐT: ${userRow.phone || "Chưa có"}\n• Địa chỉ: ${userRow.shipping_address}, ${userRow.city || ""}\nHệ thống sẽ tự động điền thông tin này khi bạn đặt hàng.`
          : `Tài khoản ${userRow.email} chưa lưu địa chỉ giao hàng mặc định. Bạn có thể cập nhật trực tiếp ở tab Thông tin & Địa chỉ trong trang Quản lý tài khoản.`,
        products: [],
        actions: [{ label: "Mở Quản lý tài khoản", href: "/account" }],
      });
    }

    if (q.includes("hủy đơn")) {
      return NextResponse.json({
        reply:
          "Cách tự hủy đơn hàng:\n• Bạn vào Quản lý tài khoản (/account) → tab Đơn hàng của tôi.\n• Với đơn còn ở trạng thái Chờ xác nhận, bấm nút 'Hủy đơn hàng'.\n• Hệ thống sẽ hủy đơn và tự động cộng lại tồn kho sản phẩm. (Nếu đơn đã xác nhận/đang giao, vui lòng liên hệ Hotline 0968851902).",
        products: [],
        actions,
      });
    }

    if (q.includes("trả hàng") || q.includes("hoàn tiền")) {
      return NextResponse.json({
        reply:
          "Quy trình Trả hàng & Hoàn tiền:\n• Áp dụng trong vòng 7 ngày kể từ ngày đặt đối với đơn hàng đã Hoàn thành.\n• Vào Quản lý tài khoản (/account) → bấm 'Yêu cầu trả hàng / Hoàn tiền' và nhập lý do.\n• Khi Admin xác nhận hoàn tiền, tồn kho sẽ được hoàn lại và hệ thống sẽ gửi email thông báo cho bạn.",
        products: [],
        actions,
      });
    }

    if (q.includes("quên mật khẩu") || q.includes("otp") || q.includes("đổi mật khẩu")) {
      return NextResponse.json({
        reply:
          "• Quên mật khẩu: Vào trang Đăng nhập (/login) → bấm 'Quên mật khẩu?' → nhập email để nhận mã OTP 6 số qua Gmail (hiệu lực 5 phút) → xác nhận OTP và nhập mật khẩu mới.\n• Đổi mật khẩu khi đã đăng nhập: Vào Quản lý tài khoản (/account) → tab Đổi mật khẩu.",
        products: [],
        actions,
      });
    }

    if (q.includes("đăng ký") || q.includes("google") || q.includes("đăng nhập")) {
      return NextResponse.json({
        reply:
          "Thông tin Đăng nhập & Đăng ký tại ThinhFutsal:\n• Đăng ký: Yêu cầu họ tên 2–50 ký tự, email đúng định dạng, mật khẩu ≥ 6 ký tự (gồm cả chữ cái và số).\n• Hỗ trợ đăng nhập nhanh bằng tài khoản Google.\n• Sau khi đăng nhập, giỏ hàng và địa chỉ giao hàng sẽ được lưu riêng theo tài khoản của bạn.",
        products: [],
        actions,
      });
    }

    if (
      q.includes("đơn hàng") ||
      q.includes("kiểm tra đơn") ||
      q.includes("trạng thái")
    ) {
      if (!session) {
        return NextResponse.json({
          reply:
            "Bạn vui lòng đăng nhập để tôi kiểm tra nhanh đơn hàng của bạn nhé!",
          products: [],
          actions: [{ label: "Đăng nhập ngay", href: "/login" }],
        });
      }
      if (userOrders.length === 0) {
        return NextResponse.json({
          reply: `Tài khoản ${session.email} hiện chưa có đơn hàng nào. Bạn cần tôi tư vấn mẫu giày phù hợp không?`,
          products: [],
        });
      }
      return NextResponse.json({
        reply:
          `Đơn hàng gần nhất của bạn (${session.email}):\n` +
          userOrders
            .map(
              (o) =>
                `• ${o.order_code}: ${
                  ORDER_STATUS_LABELS[o.status] || o.status
                } — ${formatVND(o.total)}`
            )
            .join("\n") +
          "\nBạn có thể vào Quản lý tài khoản (/account) để xem chi tiết, hủy đơn (nếu Chờ xác nhận) hoặc yêu cầu trả hàng.",
        products: [],
        actions,
      });
    }

    if (wantsCoupons) {
      return NextResponse.json({
        reply:
          couponRows.length === 0
            ? "Hiện tại shop chưa có mã giảm giá nào đang mở, nhưng đơn từ 1.000.000đ sẽ được Freeship toàn quốc!"
            : "Các mã giảm giá đang áp dụng tại ThinhFutsal (bấm vào mã để sao chép):",
        products: suggested,
        coupons: couponsPayload,
        totalMatches,
        collectionsHref,
        actions,
      });
    }

    if (q.includes("địa chỉ") || q.includes("cửa hàng") || q.includes("mở cửa")) {
      return NextResponse.json({
        reply:
          "Hệ thống cửa hàng ThinhFutsal (mở cửa 09:00 – 21:00 tất cả các ngày):\n• THF I: 27 Đường D52, P. Bảy Hiền, Q. Tân Bình (Hotline: 0968851902)\n• THF II: 32A Thạch Thị Thanh, P. Tân Định, Q. 1\n• THF III: 48 Phạm Văn Bạch, P. Tân Sơn, Q. Gò Vấp",
        products: [],
        actions,
      });
    }

    if (q.includes("trả góp") || q.includes("fundiin") || q.includes("thanh toán") || q.includes("vietqr") || q.includes("cod")) {
      return NextResponse.json({
        reply:
          "ThinhFutsal hỗ trợ 3 phương thức thanh toán:\n• COD: Thanh toán tiền mặt khi nhận hàng.\n• Chuyển khoản ngân hàng: Tự động tạo mã VietQR kèm nội dung mã đơn.\n• Trả góp 0% lãi suất qua Fundiin.\n(Đặt hàng yêu cầu đăng nhập và xác nhận qua email tự động).",
        products: [],
        actions,
      });
    }

    if (q.includes("tin tức") || q.includes("bài viết")) {
      return NextResponse.json({
        reply:
          "Bạn có thể xem các bài viết review giày mới, xu hướng và tin tức bóng đá tại mục Tin tức giày của ThinhFutsal!",
        products: [],
        actions,
      });
    }

    if (q.includes("tuyển dụng") || q.includes("việc làm") || q.includes("liên hệ")) {
      return NextResponse.json({
        reply:
          "ThinhFutsal luôn chào đón các bạn đam mê bóng đá! Bạn có thể xem vị trí đang tuyển tại trang Tuyển dụng hoặc gửi góp ý qua trang Liên hệ / Hotline 0968851902.",
        products: [],
        actions,
      });
    }

    if (q.includes("bảo hành") || q.includes("ship") || q.includes("giao hàng") || q.includes("chính sách")) {
      return NextResponse.json({
        reply:
          "Chính sách của ThinhFutsal:\n• Freeship toàn quốc đơn từ 1.000.000đ (dưới 1tr phí 30.000đ).\n• Bảo hành keo trọn đời.\n• Hỗ trợ đổi size / yêu cầu trả hàng hoàn tiền trong 7 ngày tại /account.",
        products: [],
        actions: [{ label: "Xem Chính sách khách hàng", href: "/pages/khach-hang" }],
      });
    }

    if (q.includes("size") && suggested.length === 0) {
      return NextResponse.json({
        reply:
          "Cách chọn size chuẩn: đo chiều dài bàn chân (cm) + 0.5cm (39 ≈ 24.5cm, 40 ≈ 25cm, 41 ≈ 26cm, 42 ≈ 26.5cm). Bạn có thể hỏi kèm size cụ thể (vd: 'Nike TF size 41') để tôi lọc sẵn mẫu còn hàng!",
        products: [],
      });
    }

    if (suggested.length > 0) {
      return NextResponse.json({
        reply: `Tôi tìm thấy ${totalMatches} mẫu giày phù hợp! Dưới đây là ${suggested.length} gợi ý nổi bật (bạn có thể chọn size và thêm giỏ ngay):`,
        products: suggested,
        totalMatches,
        collectionsHref,
        actions,
      });
    }

    return NextResponse.json({
      reply:
        "Tôi là trợ lý AI của ThinhFutsal! Bạn có thể hỏi tôi về mọi tính năng:\n• Tìm & thêm nhanh giày (theo hãng, sân TF/IC/FG, giá, size)\n• Xem giỏ hàng hiện tại, mã giảm giá, thanh toán VietQR / COD / Fundiin\n• Kiểm tra đơn hàng, hủy đơn, trả hàng/hoàn tiền 7 ngày\n• Quên mật khẩu OTP, đăng nhập Google, địa chỉ cửa hàng & tin tức",
      products: [],
      actions: [
        { label: "Khám phá sản phẩm", href: "/collections" },
        { label: "Mở giỏ hàng", action: "open_cart" },
      ],
    });
  } catch (error) {
    console.error("POST /api/chat error:", error);
    return NextResponse.json(
      { error: "Trợ lý AI đang bận, vui lòng thử lại" },
      { status: 500 }
    );
  }
}
