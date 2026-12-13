import type { ProductSize } from "./types";

export const VALID_PRODUCT_CATEGORIES = [
  "san-co-nhan-tao",
  "futsal-ic",
  "san-co-tu-nhien",
  "phu-kien",
] as const;

export const VALID_SOLE_TYPES = ["TF", "IC", "FG", "ACC"] as const;

export const MIN_PRODUCT_PRICE = 10000;

export function isValidImageUrl(url: string): boolean {
  const trimmed = url.trim();
  return (
    trimmed.startsWith("/") ||
    trimmed.startsWith("http://") ||
    trimmed.startsWith("https://")
  );
}

export function validateProductSizes(sizes: ProductSize[]): string | null {
  if (!Array.isArray(sizes) || sizes.length === 0) {
    return "Sản phẩm phải có ít nhất 1 size";
  }
  for (const s of sizes) {
    if (!String(s.size || "").trim()) {
      return "Tên size không được để trống";
    }
    const stock = Number(s.stock);
    if (!Number.isInteger(stock) || stock < 0) {
      return `Tồn kho size ${s.size} phải là số nguyên >= 0`;
    }
  }
  return null;
}
