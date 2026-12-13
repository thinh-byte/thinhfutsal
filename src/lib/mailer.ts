import nodemailer from "nodemailer";
import { formatVND } from "./format";
import type { Order } from "./types";

function getTransporter() {
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = Number(process.env.SMTP_PORT || 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!user || !pass) return null;

  return {
    user,
    transporter: nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    }),
  };
}

export async function sendOrderConfirmationEmail(order: Order): Promise<void> {
  if (!order.customer_email) return;
  const mail = getTransporter();
  if (!mail) return;

  const itemsHtml = order.items
    .map(
      (i) =>
        `<li>${i.name} (Size ${i.size} × ${i.quantity}) — <strong>${formatVND(
          i.price * i.quantity
        )}</strong></li>`
    )
    .join("");

  await mail.transporter.sendMail({
    from: `"ThinhFutsal" <${mail.user}>`,
    to: order.customer_email,
    subject: `Xác nhận đơn hàng ${order.order_code} - ThinhFutsal`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:20px;border:1px solid #e5e7eb;border-radius:12px">
        <h2 style="color:#d70018;margin:0 0 12px">Đặt hàng thành công!</h2>
        <p>Xin chào <strong>${order.customer_name}</strong>,</p>
        <p>Cảm ơn bạn đã đặt hàng tại <strong>ThinhFutsal</strong>. Mã đơn hàng của bạn là <strong>${order.order_code}</strong>.</p>
        <ul style="padding-left:18px;line-height:1.7">${itemsHtml}</ul>
        <p><strong>Tổng thanh toán:</strong> <span style="color:#d70018;font-size:16px">${formatVND(order.total)}</span></p>
        <p style="color:#6b7280;font-size:13px">Địa chỉ nhận hàng: ${order.shipping_address}, ${order.city} • SĐT: ${order.customer_phone}</p>
      </div>
    `,
  });
}

export async function sendOrderDeliveredEmail(order: Order): Promise<void> {
  if (!order.customer_email) return;
  const mail = getTransporter();
  if (!mail) return;

  await mail.transporter.sendMail({
    from: `"ThinhFutsal" <${mail.user}>`,
    to: order.customer_email,
    subject: `Đơn hàng ${order.order_code} đã giao thành công - ThinhFutsal`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:20px;border:1px solid #e5e7eb;border-radius:12px">
        <h2 style="color:#16a34a;margin:0 0 12px">Giao hàng thành công!</h2>
        <p>Xin chào <strong>${order.customer_name}</strong>,</p>
        <p>Đơn hàng <strong>${order.order_code}</strong> (tổng trị giá <strong>${formatVND(order.total)}</strong>) đã được giao thành công.</p>
        <p>Cảm ơn bạn đã tin tưởng và ủng hộ <strong>ThinhFutsal</strong>. Chúc bạn có những trận đấu tuyệt vời!</p>
      </div>
    `,
  });
}

export async function sendOrderRefundedEmail(order: Order): Promise<void> {
  if (!order.customer_email) return;
  const mail = getTransporter();
  if (!mail) return;

  await mail.transporter.sendMail({
    from: `"ThinhFutsal" <${mail.user}>`,
    to: order.customer_email,
    subject: `Đã hoàn tiền đơn hàng ${order.order_code} - ThinhFutsal`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:20px;border:1px solid #e5e7eb;border-radius:12px">
        <h2 style="color:#0284c7;margin:0 0 12px">Hoàn tiền thành công!</h2>
        <p>Xin chào <strong>${order.customer_name}</strong>,</p>
        <p>Yêu cầu trả hàng cho đơn hàng <strong>${order.order_code}</strong> đã được xử lý hoàn tất.</p>
        <p>Số tiền hoàn lại: <strong style="color:#d70018;font-size:16px">${formatVND(order.total)}</strong>.</p>
        <p style="color:#6b7280;font-size:13px">Cảm ơn bạn đã mua sắm tại ThinhFutsal.</p>
      </div>
    `,
  });
}

export async function sendOrderReturnRejectedEmail(order: Order): Promise<void> {
  if (!order.customer_email) return;
  const mail = getTransporter();
  if (!mail) return;

  await mail.transporter.sendMail({
    from: `"ThinhFutsal" <${mail.user}>`,
    to: order.customer_email,
    subject: `Thông báo về yêu cầu trả hàng đơn ${order.order_code} - ThinhFutsal`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto;padding:20px;border:1px solid #e5e7eb;border-radius:12px">
        <h2 style="color:#d97706;margin:0 0 12px">Yêu cầu trả hàng chưa được chấp thuận</h2>
        <p>Xin chào <strong>${order.customer_name}</strong>,</p>
        <p>Yêu cầu trả hàng cho đơn hàng <strong>${order.order_code}</strong> chưa đáp ứng điều kiện đổi trả của cửa hàng nên đơn hàng được giữ nguyên trạng thái <strong>Hoàn thành</strong>.</p>
        <p style="color:#6b7280;font-size:13px">Nếu cần hỗ trợ thêm, vui lòng liên hệ Hotline 0968851902.</p>
      </div>
    `,
  });
}
