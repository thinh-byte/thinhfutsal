export function formatVND(amount: number): string {
  return new Intl.NumberFormat("vi-VN").format(Math.round(amount)) + "₫";
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const CATEGORY_LABELS: Record<string, string> = {
  "san-co-nhan-tao": "Giày Cỏ Nhân Tạo (TF)",
  "futsal-ic": "Giày Futsal (IC)",
  "san-co-tu-nhien": "Giày Cỏ Tự Nhiên (FG)",
  "phu-kien": "Phụ Kiện Bóng Đá",
};

import type { OrderStatus } from "./types";

export const ORDER_STATUS_LABELS: Record<string, string> = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  shipping: "Đang giao hàng",
  completed: "Hoàn thành",
  cancelled: "Đã hủy",
  return_requested: "Yêu cầu trả hàng",
  returned: "Đã nhận hàng trả",
  refunded: "Đã hoàn tiền",
};

export const ALLOWED_ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["shipping", "cancelled"],
  shipping: ["completed", "cancelled"],
  completed: ["return_requested", "returned"],
  return_requested: ["returned", "completed"],
  returned: ["refunded"],
  cancelled: [],
  refunded: [],
};
