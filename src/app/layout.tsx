import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import Header from "@/components/Header";
import CartDrawer from "@/components/CartDrawer";
import Footer from "@/components/Footer";
import ChatWidget from "@/components/ChatWidget";

export const metadata: Metadata = {
  title: "ThinhFutsal — Giày Đá Bóng Chính Hãng (TF / Futsal IC / FG)",
  description:
    "Chuyên giày đá bóng chính hãng sân cỏ nhân tạo, Futsal và sân cỏ tự nhiên từ Nike, Adidas, Mizuno, Puma, Joma, Kamito.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="min-h-screen flex flex-col antialiased">
        <CartProvider>
          <Header />
          <CartDrawer />
          <main className="flex-1">{children}</main>
          <ChatWidget />
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
