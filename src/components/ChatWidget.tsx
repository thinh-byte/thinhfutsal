"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  Bot,
  Check,
  Copy,
  Maximize2,
  Minimize2,
  Send,
  ShoppingBag,
  Sparkles,
  Trash2,
  User as UserIcon,
  X,
} from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatVND } from "@/lib/format";
import type { ProductSize } from "@/lib/types";

interface ChatProduct {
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

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  text: string;
  time?: string;
  products?: ChatProduct[];
  coupons?: ChatCoupon[];
  totalMatches?: number;
  collectionsHref?: string;
  actions?: ChatAction[];
}

const CHAT_STORAGE_KEY = "thinhfutsal_ai_chat_v1";
const POS_STORAGE_KEY = "thinhfutsal_ai_pos_v1";

interface DockPos {
  side: "left" | "right";
  y: number;
}

function nowHHMM() {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(
    d.getMinutes()
  ).padStart(2, "0")}`;
}

const WELCOME_MSG: ChatMessage = {
  id: "welcome",
  role: "assistant",
  text: "Xin chào! Tôi là trợ lý AI hiểu rõ toàn bộ tính năng của ThinhFutsal: tư vấn giày & thêm giỏ nhanh, xem giỏ hàng, mã giảm giá, thanh toán VietQR/Fundiin, kiểm tra & hủy/đổi trả đơn hàng.",
};

const QUICK_PROMPTS = [
  "Tư vấn giày cỏ nhân tạo TF",
  "Giỏ hàng của tôi đang có gì?",
  "Kiểm tra đơn hàng của tôi",
  "Mã giảm giá hiện có",
  "Cách hủy đơn & trả hàng 7 ngày",
  "Địa chỉ cửa hàng & thanh toán",
];

function ChatProductCard({
  p,
  onClose,
}: {
  p: ChatProduct;
  onClose: () => void;
}) {
  const { addItem } = useCart();
  const [selectedSize, setSelectedSize] = useState(p.sizes[0]?.size || "");
  const selectedStock =
    p.sizes.find((s) => s.size === selectedSize)?.stock ?? 0;

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-neutral-200 bg-white p-2.5 shadow-xs transition hover:border-[#d70018] hover:shadow-sm">
      <Link
        href={`/products/${p.slug}`}
        onClick={onClose}
        className="flex items-center gap-2.5"
      >
        <img
          src={p.image}
          alt={p.name}
          className="h-12 w-12 shrink-0 rounded-lg bg-neutral-100 object-cover"
        />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-bold text-neutral-900 hover:text-[#d70018]">
            {p.name}
          </p>
          <p className="text-[11px] font-black text-[#d70018]">
            {formatVND(p.price)}{" "}
            <span className="font-semibold text-neutral-400">
              • {p.sole_type}
            </span>
          </p>
        </div>
      </Link>

      {p.sizes.length > 0 && (
        <div className="flex items-center gap-1.5 border-t border-neutral-100 pt-2">
          <select
            value={selectedSize}
            onChange={(e) => setSelectedSize(e.target.value)}
            className="rounded-lg border border-neutral-300 bg-white px-2 py-1 text-[10px] font-bold text-neutral-800"
            aria-label="Chọn size"
          >
            {p.sizes.map((s) => (
              <option key={s.size} value={s.size}>
                Size {s.size} ({s.stock})
              </option>
            ))}
          </select>
          <button
            type="button"
            disabled={!selectedSize || selectedStock <= 0}
            onClick={() =>
              addItem(
                {
                  productId: p.id,
                  slug: p.slug,
                  name: p.name,
                  brand: p.brand,
                  sole_type: p.sole_type,
                  size: selectedSize,
                  price: p.price,
                  original_price: p.original_price,
                  image: p.image,
                  maxStock: selectedStock,
                },
                1
              )
            }
            className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-[#111111] px-2.5 py-1 text-[10px] font-bold uppercase text-white transition hover:bg-[#d70018] active:scale-[0.98] disabled:opacity-40"
          >
            <ShoppingBag className="h-3 w-3" />
            Thêm giỏ
          </button>
        </div>
      )}
    </div>
  );
}

export default function ChatWidget() {
  const pathname = usePathname();
  const { openCart } = useCart();
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [showGreeting, setShowGreeting] = useState(true);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME_MSG]);
  const [hydrated, setHydrated] = useState(false);
  const [dock, setDock] = useState<DockPos | null>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const justDraggedRef = useRef(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      const rawPos = localStorage.getItem(POS_STORAGE_KEY);
      if (rawPos) {
        const parsed = JSON.parse(rawPos) as DockPos;
        if (
          (parsed.side === "left" || parsed.side === "right") &&
          typeof parsed.y === "number"
        ) {
          const clampedY = Math.min(
            Math.max(76, parsed.y),
            Math.max(76, window.innerHeight - 64)
          );
          setDock({ side: parsed.side, y: clampedY });
        }
      }
    } catch {}

    const onResize = () => {
      setDock((prev) =>
        prev
          ? {
              ...prev,
              y: Math.min(
                Math.max(76, prev.y),
                Math.max(76, window.innerHeight - 64)
              ),
            }
          : null
      );
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CHAT_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMessages(parsed);
        }
      }
    } catch {
      // ignore invalid storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(
        CHAT_STORAGE_KEY,
        JSON.stringify(messages.slice(-30))
      );
    } catch {
      // ignore storage quota errors
    }
  }, [messages, hydrated]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, sending]);

  // Only show on customer/user pages (hide on /admin and /login)
  if (pathname.startsWith("/admin") || pathname.startsWith("/login")) {
    return null;
  }

  const handleClearChat = () => {
    setMessages([WELCOME_MSG]);
    try {
      localStorage.removeItem(CHAT_STORAGE_KEY);
    } catch {}
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      setTimeout(() => setCopiedCode(null), 1800);
    } catch {}
  };

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || sending) return;

    const historyPayload = messages
      .filter((m) => m.id !== "welcome")
      .slice(-6)
      .map((m) => ({ role: m.role, text: m.text }));

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
      time: nowHHMM(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setSending(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, history: historyPayload }),
      });
      const data = (await res.json()) as {
        reply?: string;
        products?: ChatProduct[];
        coupons?: ChatCoupon[];
        totalMatches?: number;
        collectionsHref?: string;
        actions?: ChatAction[];
        error?: string;
      };
      const botMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: "assistant",
        text:
          data.reply ||
          data.error ||
          "Xin lỗi, tôi chưa hiểu câu hỏi. Bạn thử hỏi lại nhé!",
        time: nowHHMM(),
        products: data.products,
        coupons: data.coupons,
        totalMatches: data.totalMatches,
        collectionsHref: data.collectionsHref,
        actions: data.actions,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: "assistant",
          text: "Không thể kết nối máy chủ, bạn vui lòng thử lại sau.",
          time: nowHHMM(),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleLauncherPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>
  ) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const rect = e.currentTarget.getBoundingClientRect();
    const startX = e.clientX;
    const startY = e.clientY;
    const origX = rect.left;
    const origY = rect.top;
    let moved = false;
    let latestX = origX;
    let latestY = origY;

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!moved && Math.hypot(dx, dy) > 6) {
        moved = true;
        setShowGreeting(false);
      }
      if (moved) {
        latestX = Math.min(
          Math.max(12, origX + dx),
          window.innerWidth - rect.width - 12
        );
        latestY = Math.min(
          Math.max(76, origY + dy),
          window.innerHeight - rect.height - 12
        );
        setDragPos({ x: latestX, y: latestY });
      }
    };

    const onUp = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      if (moved) {
        justDraggedRef.current = true;
        const side: "left" | "right" =
          latestX + rect.width / 2 < window.innerWidth / 2 ? "left" : "right";
        const nextDock: DockPos = { side, y: latestY };
        setDock(nextDock);
        setDragPos(null);
        try {
          localStorage.setItem(POS_STORAGE_KEY, JSON.stringify(nextDock));
        } catch {}
        setTimeout(() => {
          justDraggedRef.current = false;
        }, 50);
      }
    };

    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
  };

  const isLeft = dock?.side === "left";
  const isTopHalf =
    typeof window !== "undefined" && dock
      ? dock.y < window.innerHeight / 2
      : false;

  const launcherStyle: React.CSSProperties = dragPos
    ? { left: dragPos.x, top: dragPos.y }
    : dock
    ? {
        top: dock.y,
        ...(dock.side === "left" ? { left: 20 } : { right: 20 }),
      }
    : {
        bottom: pathname === "/" ? 128 : 20,
        right: 20,
      };

  const windowPositionClass = `${isLeft ? "left-5" : "right-5"} ${
    isTopHalf ? "top-24" : "bottom-5"
  }`;

  return (
    <>
      {open && (
        <div
          className={`fixed z-50 animate-fade-in-up flex flex-col overflow-hidden rounded-2xl border border-neutral-200/90 bg-white/95 backdrop-blur-md shadow-[0_20px_50px_rgba(0,0,0,0.22)] transition-all duration-300 ${windowPositionClass} ${
            expanded
              ? "h-[78vh] w-[92vw] sm:w-[500px]"
              : "h-[500px] w-[340px] sm:w-[395px]"
          }`}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b border-red-600/30 bg-gradient-to-r from-[#111111] via-[#1c1c1c] to-[#2a0a0e] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#d70018] to-[#990011] shadow-md">
                <Bot className="h-4.5 w-4.5 text-white" />
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#111111] bg-emerald-400" />
              </div>
              <div>
                <p className="flex items-center gap-1 text-xs font-black uppercase tracking-wide">
                  Trợ lý AI ThinhFutsal
                  <Sparkles className="h-3 w-3 text-amber-400" />
                </p>
                <p className="text-[10px] text-neutral-300">
                  Tư vấn giày • Mã giảm giá • Đơn hàng
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setExpanded((v) => !v)}
                className="rounded-lg p-1.5 text-neutral-400 transition hover:bg-white/10 hover:text-white"
                title={expanded ? "Thu nhỏ" : "Phóng to"}
                aria-label={expanded ? "Thu nhỏ" : "Phóng to"}
              >
                {expanded ? (
                  <Minimize2 className="h-3.5 w-3.5" />
                ) : (
                  <Maximize2 className="h-3.5 w-3.5" />
                )}
              </button>
              <button
                type="button"
                onClick={handleClearChat}
                className="rounded-lg p-1.5 text-neutral-400 transition hover:bg-white/10 hover:text-white"
                title="Xóa cuộc trò chuyện"
                aria-label="Xóa cuộc trò chuyện"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-neutral-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Đóng chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3.5 overflow-y-auto bg-gradient-to-b from-neutral-50 to-neutral-100/70 p-3.5">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex flex-col ${
                  m.role === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`flex items-end gap-2 max-w-[90%] ${
                    m.role === "user" ? "flex-row-reverse" : "flex-row"
                  }`}
                >
                  <div
                    className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full shadow-xs ${
                      m.role === "user"
                        ? "bg-neutral-900 text-white"
                        : "bg-[#d70018] text-white"
                    }`}
                  >
                    {m.role === "user" ? (
                      <UserIcon className="h-3.5 w-3.5" />
                    ) : (
                      <Bot className="h-3.5 w-3.5" />
                    )}
                  </div>

                  <div
                    className={`whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed shadow-xs ${
                      m.role === "user"
                        ? "rounded-br-sm bg-gradient-to-br from-[#d70018] to-[#b00014] text-white"
                        : "rounded-bl-sm border border-neutral-200/90 bg-white text-neutral-800"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>

                {m.time && (
                  <span
                    className={`mt-1 text-[9px] text-neutral-400 ${
                      m.role === "user" ? "pr-8" : "pl-8"
                    }`}
                  >
                    {m.time}
                  </span>
                )}

                {/* Clickable Coupon Copy Chips */}
                {m.coupons && m.coupons.length > 0 && (
                  <div className="mt-2 w-full pl-8 space-y-1.5">
                    {m.coupons.map((c) => (
                      <button
                        key={c.code}
                        type="button"
                        onClick={() => handleCopyCode(c.code)}
                        className="flex w-full items-center justify-between rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-left transition hover:bg-amber-100"
                      >
                        <div>
                          <span className="font-mono text-xs font-black text-neutral-900">
                            {c.code}
                          </span>
                          <p className="text-[10px] text-neutral-600">
                            Giảm{" "}
                            {c.discount_type === "percent"
                              ? `${c.discount_value}%`
                              : formatVND(c.discount_value)}{" "}
                            • Đơn từ {formatVND(c.min_order)}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[10px] font-bold text-[#d70018] shadow-xs">
                          {copiedCode === c.code ? (
                            <>
                              <Check className="h-3 w-3 text-emerald-600" />
                              Đã chép
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              Sao chép
                            </>
                          )}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Actionable Product Cards */}
                {m.products && m.products.length > 0 && (
                  <div className="mt-2 w-full pl-8 space-y-2">
                    {m.products.map((p) => (
                      <ChatProductCard
                        key={p.id}
                        p={p}
                        onClose={() => setOpen(false)}
                      />
                    ))}
                    {m.collectionsHref && m.totalMatches && (
                      <Link
                        href={m.collectionsHref}
                        onClick={() => setOpen(false)}
                        className="flex items-center justify-center gap-1 rounded-xl border border-neutral-200 bg-white py-2 text-[11px] font-bold text-[#d70018] transition hover:bg-red-50"
                      >
                        Xem tất cả {m.totalMatches} mẫu phù hợp
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    )}
                  </div>
                )}

                {/* Interactive Navigation / Cart Actions */}
                {m.actions && m.actions.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5 pl-8">
                    {m.actions.map((act) =>
                      act.action === "open_cart" ? (
                        <button
                          key={act.label}
                          type="button"
                          onClick={() => {
                            setOpen(false);
                            openCart();
                          }}
                          className="inline-flex items-center gap-1 rounded-xl bg-[#111111] px-3 py-1.5 text-[11px] font-bold text-white shadow-xs transition hover:bg-[#d70018]"
                        >
                          <ShoppingBag className="h-3 w-3" />
                          {act.label}
                        </button>
                      ) : act.href ? (
                        <Link
                          key={act.label}
                          href={act.href}
                          onClick={() => setOpen(false)}
                          className="inline-flex items-center gap-1 rounded-xl border border-[#d70018]/40 bg-red-50 px-3 py-1.5 text-[11px] font-bold text-[#d70018] transition hover:bg-[#d70018] hover:text-white"
                        >
                          {act.label}
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      ) : null
                    )}
                  </div>
                )}
              </div>
            ))}

            {/* Typing 3-dots animation */}
            {sending && (
              <div className="flex items-end gap-2">
                <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#d70018] text-white">
                  <Bot className="h-3.5 w-3.5" />
                </div>
                <div className="flex items-center gap-1 rounded-2xl rounded-bl-sm border border-neutral-200 bg-white px-3.5 py-2.5 shadow-xs">
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400 [animation-delay:-0.3s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400 [animation-delay:-0.15s]" />
                  <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400" />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick prompts */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-neutral-100 bg-white px-3 py-2">
            {QUICK_PROMPTS.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendMessage(qp)}
                className="shrink-0 rounded-full border border-neutral-200 bg-neutral-50 px-2.5 py-1 text-[10px] font-semibold text-neutral-700 transition hover:-translate-y-0.5 hover:border-[#d70018] hover:bg-red-50 hover:text-[#d70018]"
              >
                {qp}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2 border-t border-neutral-200 bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Hỏi về giày, size, đơn hàng..."
              className="flex-1 rounded-xl border border-neutral-300 bg-neutral-50 px-3 py-2 text-xs transition focus:border-[#d70018] focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#d70018] text-white transition hover:bg-neutral-900 active:scale-95 disabled:opacity-40"
              aria-label="Gửi tin nhắn"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </form>
        </div>
      )}

      {/* Greeting Bubble + Draggable Floating Launcher (hidden when chat window is open) */}
      {!open && (
        <div
          style={launcherStyle}
          className={`fixed z-50 flex items-center gap-2.5 ${
            isLeft ? "flex-row-reverse" : "flex-row"
          } ${
            dragPos
              ? "transition-none"
              : "transition-[top,left,right,bottom] duration-300 ease-out"
          }`}
        >
          {!dragPos && showGreeting && (
            <div className="animate-fade-in-up hidden sm:flex items-center gap-2 rounded-xl border border-neutral-200 bg-white/95 px-3 py-2 text-xs font-semibold text-neutral-800 shadow-lg backdrop-blur-md">
              <span>Cần tư vấn chọn giày?</span>
              <button
                type="button"
                onClick={() => setShowGreeting(false)}
                className="rounded p-0.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
                aria-label="Ẩn gợi ý"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          <button
            type="button"
            onPointerDown={handleLauncherPointerDown}
            onClick={() => {
              if (justDraggedRef.current) return;
              setOpen(true);
              setShowGreeting(false);
            }}
            className={`group relative flex h-14 w-14 cursor-grab touch-none select-none items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 via-violet-600 to-[#d70018] text-white shadow-[0_10px_30px_rgba(99,102,241,0.5)] ring-2 ring-white/80 transition-transform duration-200 hover:scale-110 active:cursor-grabbing ${
              dragPos ? "" : "animate-float"
            }`}
            title="Kéo để di chuyển • Bấm để mở Trợ lý AI"
            aria-label="Mở Trợ lý AI"
          >
            {!dragPos && (
              <span className="pointer-events-none absolute -inset-1.5 animate-ping rounded-full bg-indigo-400/35 [animation-duration:2.4s]" />
            )}
            <span className="absolute -right-0.5 -top-0.5 flex h-3.5 w-3.5">
              <span className="relative inline-flex h-3.5 w-3.5 rounded-full border-2 border-white bg-emerald-400" />
            </span>
            <Bot className="relative h-7 w-7 text-white transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110" />
            <span className="absolute -bottom-1.5 rounded-full bg-[#111111] px-2 py-0.5 text-[9px] font-black tracking-wider text-amber-300 shadow ring-1 ring-white/60">
              AI
            </span>
          </button>
        </div>
      )}
    </>
  );
}
