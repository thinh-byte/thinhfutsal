"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  DollarSign,
  Package,
  Pencil,
  Plus,
  ShoppingCart,
  Tag,
  Trash2,
  X,
} from "lucide-react";
import {
  ALLOWED_ORDER_TRANSITIONS,
  formatVND,
  ORDER_STATUS_LABELS,
} from "@/lib/format";
import { isValidImageUrl, MIN_PRODUCT_PRICE } from "@/lib/productValidation";
import type {
  Coupon,
  Order,
  OrderStatus,
  Product,
  ProductSize,
  User,
  UserRole,
} from "@/lib/types";

const PRODUCTS_PER_PAGE = 20;

export default function AdminPage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [tab, setTab] = useState<"orders" | "products" | "coupons" | "users">(
    "orders"
  );
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  // Order filters
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState<
    "all" | OrderStatus
  >("all");

  // Product filters & pagination
  const [productSearch, setProductSearch] = useState("");
  const [productPage, setProductPage] = useState(1);

  // User filters
  const [userSearch, setUserSearch] = useState("");
  const [userRoleFilter, setUserRoleFilter] = useState<"all" | UserRole>("all");

  // Add product state
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState("");
  const [newBrand, setNewBrand] = useState("Nike");
  const [newCategory, setNewCategory] = useState("san-co-nhan-tao");
  const [newSole, setNewSole] = useState("TF");
  const [newPrice, setNewPrice] = useState("1850000");
  const [newOriginalPrice, setNewOriginalPrice] = useState("2200000");
  const [newBadge, setNewBadge] = useState("MỚI");
  const [newImage, setNewImage] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [saving, setSaving] = useState(false);

  // Edit product modal state
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editName, setEditName] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editOriginalPrice, setEditOriginalPrice] = useState("");
  const [editBadge, setEditBadge] = useState("");
  const [editImage, setEditImage] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editSizes, setEditSizes] = useState<ProductSize[]>([]);
  const [savingEdit, setSavingEdit] = useState(false);

  // Add coupon state
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponType, setNewCouponType] = useState<"fixed" | "percent">(
    "fixed"
  );
  const [newCouponValue, setNewCouponValue] = useState("50000");
  const [newCouponMinOrder, setNewCouponMinOrder] = useState("500000");
  const [savingCoupon, setSavingCoupon] = useState(false);

  const loadData = async (role?: UserRole) => {
    setLoading(true);
    try {
      const requests: Promise<Response>[] = [
        fetch("/api/orders"),
        fetch("/api/products"),
      ];
      if (role === "admin") {
        requests.push(fetch("/api/users"));
        requests.push(fetch("/api/coupons"));
      }
      const [ordRes, prodRes, userRes, couponRes] = await Promise.all(requests);
      if (ordRes.ok) {
        const d = (await ordRes.json()) as { orders: Order[] };
        setOrders(d.orders);
      }
      if (prodRes.ok) {
        const d = (await prodRes.json()) as { products: Product[] };
        setProducts(d.products);
      }
      if (userRes && userRes.ok) {
        const d = (await userRes.json()) as { users: User[] };
        setUsers(d.users);
      }
      if (couponRes && couponRes.ok) {
        const d = (await couponRes.json()) as { coupons: Coupon[] };
        setCoupons(d.coupons);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => (r.ok ? r.json() : { user: null }))
      .then((d: { user: User | null }) => {
        setCurrentUser(d.user);
        setAuthChecked(true);
        if (d.user && (d.user.role === "admin" || d.user.role === "staff")) {
          loadData(d.user.role);
        } else {
          setLoading(false);
        }
      })
      .catch(() => {
        setAuthChecked(true);
        setLoading(false);
      });
  }, []);

  const handleRoleChange = async (userId: number, role: UserRole) => {
    const res = await fetch(`/api/users/${userId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    if (res.ok) {
      const data = (await res.json()) as { user: User };
      setUsers((prev) => prev.map((u) => (u.id === userId ? data.user : u)));
    } else {
      const err = (await res.json()) as { error?: string };
      alert(err.error || "Không thể cập nhật quyền");
    }
  };

  const handleDeleteUser = async (userId: number, email: string) => {
    if (!confirm(`Bạn có chắc muốn xóa tài khoản ${email}?`)) return;
    const res = await fetch(`/api/users/${userId}`, { method: "DELETE" });
    if (res.ok) {
      setUsers((prev) => prev.filter((u) => u.id !== userId));
    } else {
      const err = (await res.json()) as { error?: string };
      alert(err.error || "Không thể xóa tài khoản");
    }
  };

  const handleStatusChange = async (orderId: number, status: OrderStatus) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = (await res.json()) as { order: Order };
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? data.order : o))
      );
    } else {
      const err = (await res.json()) as { error?: string };
      alert(err.error || "Không thể chuyển trạng thái đơn hàng");
    }
  };

  const handleDeleteProduct = async (productId: number, name: string) => {
    if (!confirm(`Xóa sản phẩm "${name}"?`)) return;
    const res = await fetch(`/api/products/${productId}`, { method: "DELETE" });
    if (res.ok) {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
    } else {
      const err = (await res.json()) as { error?: string };
      alert(err.error || "Không thể xóa sản phẩm");
    }
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setEditName(p.name);
    setEditPrice(String(p.price));
    setEditOriginalPrice(String(p.original_price));
    setEditBadge(p.badge || "");
    setEditImage(p.images[0] || "");
    setEditDesc(p.description || "");
    setEditSizes(p.sizes.map((s) => ({ ...s })));
  };

  const handleSaveEditProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const trimmedName = editName.trim();
    const priceNum = Math.round(Number(editPrice));
    const origNum = Math.round(Number(editOriginalPrice));
    if (trimmedName.length < 3 || trimmedName.length > 150) {
      alert("Tên sản phẩm phải từ 3 đến 150 ký tự");
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum < MIN_PRODUCT_PRICE) {
      alert(`Giá bán phải từ ${MIN_PRODUCT_PRICE.toLocaleString("vi-VN")}đ trở lên`);
      return;
    }
    if (!Number.isFinite(origNum) || origNum < priceNum) {
      alert("Giá gốc phải lớn hơn hoặc bằng giá bán");
      return;
    }
    if (editImage.trim() && !isValidImageUrl(editImage)) {
      alert("Link ảnh phải bắt đầu bằng http://, https:// hoặc /");
      return;
    }
    if (editSizes.some((s) => !Number.isInteger(Number(s.stock)) || Number(s.stock) < 0)) {
      alert("Tồn kho các size phải là số nguyên >= 0");
      return;
    }

    setSavingEdit(true);
    try {
      const res = await fetch(`/api/products/${editingProduct.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editName.trim(),
          price: Number(editPrice),
          original_price: Number(editOriginalPrice),
          badge: editBadge.trim() || null,
          description: editDesc,
          images: editImage.trim()
            ? [editImage.trim(), ...editingProduct.images.slice(1)]
            : editingProduct.images,
          sizes: editSizes,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { product: Product };
        setProducts((prev) =>
          prev.map((p) => (p.id === editingProduct.id ? data.product : p))
        );
        setEditingProduct(null);
      } else {
        const err = (await res.json()) as { error?: string };
        alert(err.error || "Không thể cập nhật sản phẩm");
      }
    } finally {
      setSavingEdit(false);
    }
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = newName.trim();
    const priceNum = Math.round(Number(newPrice));
    const origNum = Math.round(Number(newOriginalPrice));
    if (trimmedName.length < 3 || trimmedName.length > 150) {
      alert("Tên sản phẩm phải từ 3 đến 150 ký tự");
      return;
    }
    if (!Number.isFinite(priceNum) || priceNum < MIN_PRODUCT_PRICE) {
      alert(`Giá bán phải từ ${MIN_PRODUCT_PRICE.toLocaleString("vi-VN")}đ trở lên`);
      return;
    }
    if (!Number.isFinite(origNum) || origNum < priceNum) {
      alert("Giá gốc phải lớn hơn hoặc bằng giá bán");
      return;
    }
    if (newImage.trim() && !isValidImageUrl(newImage)) {
      alert("Link ảnh phải bắt đầu bằng http://, https:// hoặc /");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newName,
          brand: newBrand,
          category: newCategory,
          sole_type: newSole,
          price: Number(newPrice),
          original_price: Number(newOriginalPrice),
          badge: newBadge || null,
          images: newImage.trim() ? [newImage.trim()] : undefined,
          description: newDesc,
          is_featured: true,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { product: Product };
        setProducts((prev) => [data.product, ...prev]);
        setShowAddForm(false);
        setNewName("");
        setNewImage("");
        setNewDesc("");
      } else {
        const err = (await res.json()) as { error?: string };
        alert(err.error || "Không thể tạo sản phẩm");
      }
    } finally {
      setSaving(false);
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingCoupon(true);
    try {
      const res = await fetch("/api/coupons", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: newCouponCode.trim().toUpperCase(),
          discount_type: newCouponType,
          discount_value: Number(newCouponValue),
          min_order: Number(newCouponMinOrder),
        }),
      });
      const data = (await res.json()) as { coupon?: Coupon; error?: string };
      if (!res.ok || !data.coupon) {
        alert(data.error || "Không thể tạo mã giảm giá");
        return;
      }
      setCoupons((prev) => [...prev, data.coupon!]);
      setNewCouponCode("");
    } finally {
      setSavingCoupon(false);
    }
  };

  const handleToggleCoupon = async (coupon: Coupon) => {
    const res = await fetch(`/api/coupons/${encodeURIComponent(coupon.code)}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !coupon.active }),
    });
    if (res.ok) {
      const data = (await res.json()) as { coupon: Coupon };
      setCoupons((prev) =>
        prev.map((c) => (c.code === coupon.code ? data.coupon : c))
      );
    }
  };

  const handleDeleteCoupon = async (code: string) => {
    if (!confirm(`Xóa mã giảm giá ${code}?`)) return;
    const res = await fetch(`/api/coupons/${encodeURIComponent(code)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setCoupons((prev) => prev.filter((c) => c.code !== code));
    }
  };

  const totalRevenue = orders
    .filter((o) => o.status !== "cancelled" && o.status !== "refunded")
    .reduce((sum, o) => sum + o.total, 0);

  if (!authChecked) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-sm text-slate-500">
        Đang kiểm tra quyền truy cập...
      </div>
    );
  }

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-xl font-black text-slate-900">Yêu cầu đăng nhập</h1>
        <p className="mt-2 text-sm text-slate-500">
          Vui lòng đăng nhập bằng tài khoản Admin hoặc Staff để truy cập trang quản trị.
        </p>
        <Link
          href="/login"
          className="mt-5 inline-block rounded-xl bg-red-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-red-700"
        >
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  if (currentUser.role !== "admin" && currentUser.role !== "staff") {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-xl font-black text-red-600">
          403 — Không có quyền truy cập
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Tài khoản <strong>{currentUser.email}</strong> (vai trò:{" "}
          {currentUser.role}) không có quyền vào trang quản trị.
        </p>
        <Link
          href="/"
          className="mt-5 inline-block rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-sm font-bold text-slate-700 hover:bg-slate-100"
        >
          Về trang cửa hàng
        </Link>
      </div>
    );
  }

  const isAdmin = currentUser.role === "admin";

  const filteredOrders = orders.filter((o) => {
    const matchStatus =
      orderStatusFilter === "all" || o.status === orderStatusFilter;
    const q = orderSearch.trim().toLowerCase();
    const matchQ =
      !q ||
      o.order_code.toLowerCase().includes(q) ||
      o.customer_name.toLowerCase().includes(q) ||
      o.customer_phone.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });

  const filteredProducts = products.filter((p) => {
    const q = productSearch.trim().toLowerCase();
    return (
      !q ||
      p.name.toLowerCase().includes(q) ||
      p.brand.toLowerCase().includes(q) ||
      p.sole_type.toLowerCase().includes(q)
    );
  });

  const totalProductPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE)
  );
  const safeProductPage = Math.min(productPage, totalProductPages);
  const pagedProducts = filteredProducts.slice(
    (safeProductPage - 1) * PRODUCTS_PER_PAGE,
    safeProductPage * PRODUCTS_PER_PAGE
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black uppercase tracking-tight text-slate-900">
            Quản trị ThinhFutsal
          </h1>
          <p className="text-sm text-slate-500">
            Quản lý đơn hàng, tồn kho sản phẩm, mã giảm giá &amp; tài khoản (SQLite)
          </p>
        </div>

        <Link
          href="/"
          className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-bold uppercase text-slate-700 hover:bg-slate-100"
        >
          Về trang cửa hàng
        </Link>
      </div>

      {/* KPI Cards */}
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">
              Doanh thu (trừ hủy &amp; hoàn tiền)
            </span>
            <DollarSign className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">
            {formatVND(totalRevenue)}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">
              Tổng đơn hàng
            </span>
            <ShoppingCart className="h-5 w-5 text-red-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">
            {orders.length}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase text-slate-500">
              Sản phẩm đang bán
            </span>
            <Package className="h-5 w-5 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-black text-slate-900">
            {products.length}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-b border-slate-200">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setTab("orders")}
            className={`border-b-2 px-4 py-2.5 text-sm font-bold ${
              tab === "orders"
                ? "border-red-600 text-red-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Đơn hàng ({orders.length})
          </button>
          <button
            onClick={() => setTab("products")}
            className={`border-b-2 px-4 py-2.5 text-sm font-bold ${
              tab === "products"
                ? "border-red-600 text-red-600"
                : "border-transparent text-slate-500 hover:text-slate-800"
            }`}
          >
            Sản phẩm ({products.length})
          </button>
          {isAdmin && (
            <>
              <button
                onClick={() => setTab("coupons")}
                className={`border-b-2 px-4 py-2.5 text-sm font-bold ${
                  tab === "coupons"
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                Mã giảm giá ({coupons.length})
              </button>
              <button
                onClick={() => setTab("users")}
                className={`border-b-2 px-4 py-2.5 text-sm font-bold ${
                  tab === "users"
                    ? "border-red-600 text-red-600"
                    : "border-transparent text-slate-500 hover:text-slate-800"
                }`}
              >
                Quản lý tài khoản ({users.length})
              </button>
            </>
          )}
        </div>

        {tab === "products" && isAdmin && (
          <button
            onClick={() => setShowAddForm((v) => !v)}
            className="mb-1 flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-2 text-xs font-bold uppercase text-white hover:bg-red-700"
          >
            <Plus className="h-4 w-4" /> Thêm sản phẩm
          </button>
        )}
      </div>

      {loading ? (
        <p className="py-10 text-center text-sm text-slate-500">
          Đang tải dữ liệu...
        </p>
      ) : tab === "orders" ? (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={orderStatusFilter}
                onChange={(e) =>
                  setOrderStatusFilter(e.target.value as "all" | OrderStatus)
                }
                className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800"
              >
                <option value="all">Tất cả trạng thái ({orders.length})</option>
                {Object.entries(ORDER_STATUS_LABELS).map(([k, label]) => (
                  <option key={k} value={k}>
                    {label} ({orders.filter((o) => o.status === k).length})
                  </option>
                ))}
              </select>
            </div>
            <input
              type="text"
              value={orderSearch}
              onChange={(e) => setOrderSearch(e.target.value)}
              placeholder="Tìm mã đơn, tên khách, SĐT..."
              className="w-full sm:w-72 rounded-xl border border-slate-300 px-3 py-1.5 text-xs focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Mã đơn</th>
                  <th className="px-4 py-3">Khách hàng</th>
                  <th className="px-4 py-3">Sản phẩm</th>
                  <th className="px-4 py-3">Tổng tiền</th>
                  <th className="px-4 py-3">Thanh toán</th>
                  <th className="px-4 py-3">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900 whitespace-nowrap">
                      {order.order_code}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-900">
                        {order.customer_name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {order.customer_phone} • {order.city}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {order.items.map((it, i) => (
                        <div key={i}>
                          {it.name} (Size {it.size} × {it.quantity})
                        </div>
                      ))}
                      {order.return_reason && (
                        <div className="mt-1 rounded bg-orange-50 px-2 py-1 text-[11px] text-orange-800">
                          <strong>Lý do trả hàng:</strong> {order.return_reason}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-bold text-red-600 whitespace-nowrap">
                      {formatVND(order.total)}
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold text-slate-700">
                      {order.payment_method}
                    </td>
                    <td className="px-4 py-3">
                      {(() => {
                        const allowedNext =
                          ALLOWED_ORDER_TRANSITIONS[order.status] || [];
                        const options: OrderStatus[] = [
                          order.status,
                          ...allowedNext,
                        ];
                        return (
                          <select
                            value={order.status}
                            disabled={allowedNext.length === 0}
                            onChange={(e) =>
                              handleStatusChange(
                                order.id,
                                e.target.value as OrderStatus
                              )
                            }
                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 disabled:bg-slate-100 disabled:text-slate-500"
                          >
                            {options.map((k) => (
                              <option key={k} value={k}>
                                {ORDER_STATUS_LABELS[k] || k}
                              </option>
                            ))}
                          </select>
                        );
                      })()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : tab === "products" ? (
        <div className="mt-6 space-y-6">
          {showAddForm && isAdmin && (
            <form
              onSubmit={handleCreateProduct}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-base font-extrabold uppercase text-slate-900">
                Thêm sản phẩm mới
              </h2>
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-slate-600">
                    Tên sản phẩm *
                  </label>
                  <input
                    required
                    type="text"
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="Nike Tiempo Legend 10 Pro TF"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Thương hiệu
                  </label>
                  <select
                    value={newBrand}
                    onChange={(e) => setNewBrand(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option>Nike</option>
                    <option>Adidas</option>
                    <option>Mizuno</option>
                    <option>Joma</option>
                    <option>Puma</option>
                    <option>Kamito</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Danh mục
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="san-co-nhan-tao">Cỏ nhân tạo (TF)</option>
                    <option value="futsal-ic">Futsal (IC)</option>
                    <option value="san-co-tu-nhien">Cỏ tự nhiên (FG)</option>
                    <option value="phu-kien">Phụ kiện</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Loại đế
                  </label>
                  <select
                    value={newSole}
                    onChange={(e) => setNewSole(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
                  >
                    <option value="TF">TF</option>
                    <option value="IC">IC</option>
                    <option value="FG">FG</option>
                    <option value="ACC">ACC</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Nhãn (Badge)
                  </label>
                  <input
                    type="text"
                    value={newBadge}
                    onChange={(e) => setNewBadge(e.target.value)}
                    placeholder="MỚI / HOT / SALE"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Giá bán (VNĐ) *
                  </label>
                  <input
                    required
                    type="number"
                    value={newPrice}
                    onChange={(e) => setNewPrice(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Giá gốc (VNĐ)
                  </label>
                  <input
                    type="number"
                    value={newOriginalPrice}
                    onChange={(e) => setNewOriginalPrice(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Link ảnh sản phẩm
                  </label>
                  <input
                    type="text"
                    value={newImage}
                    onChange={(e) => setNewImage(e.target.value)}
                    placeholder="https://... hoặc /images/products/real-1.jpg"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2 lg:col-span-3">
                  <label className="block text-xs font-bold text-slate-600">
                    Mô tả ngắn
                  </label>
                  <input
                    type="text"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="Mô tả chất liệu upper, mặt đế, form giày..."
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
              <div className="mt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-red-600 px-5 py-2 text-xs font-bold uppercase text-white hover:bg-red-700"
                >
                  {saving ? "Đang lưu..." : "Lưu sản phẩm"}
                </button>
              </div>
            </form>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <span className="text-xs font-bold text-slate-600">
              Hiển thị {pagedProducts.length} / {filteredProducts.length} sản phẩm
            </span>
            <input
              type="text"
              value={productSearch}
              onChange={(e) => {
                setProductSearch(e.target.value);
                setProductPage(1);
              }}
              placeholder="Tìm tên sản phẩm, hãng, loại đế..."
              className="w-full sm:w-72 rounded-xl border border-slate-300 px-3 py-1.5 text-xs focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Sản phẩm</th>
                  <th className="px-4 py-3">Hãng / Đế</th>
                  <th className="px-4 py-3">Giá bán</th>
                  <th className="px-4 py-3">Tổng tồn kho</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pagedProducts.map((p) => {
                  const totalStock = p.sizes.reduce((s, x) => s + x.stock, 0);
                  return (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <img
                            src={p.images[0]}
                            alt={p.name}
                            className="h-11 w-14 rounded-lg bg-slate-100 object-cover"
                          />
                          <Link
                            href={`/products/${p.slug}`}
                            className="font-semibold text-slate-900 hover:text-red-600"
                          >
                            {p.name}
                          </Link>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {p.brand} • {p.sole_type}
                      </td>
                      <td className="px-4 py-3 font-bold text-red-600 whitespace-nowrap">
                        {formatVND(p.price)}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold text-slate-700">
                        {totalStock} đôi
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {isAdmin && (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => openEditModal(p)}
                              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                              aria-label="Sửa sản phẩm"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteProduct(p.id, p.name)}
                              className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                              aria-label="Xóa sản phẩm"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {totalProductPages > 1 && (
            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                disabled={safeProductPage <= 1}
                onClick={() => setProductPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40"
              >
                Trước
              </button>
              <span className="text-xs font-bold text-slate-600">
                Trang {safeProductPage} / {totalProductPages}
              </span>
              <button
                type="button"
                disabled={safeProductPage >= totalProductPages}
                onClick={() =>
                  setProductPage((p) => Math.min(totalProductPages, p + 1))
                }
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 disabled:opacity-40"
              >
                Sau
              </button>
            </div>
          )}
        </div>
      ) : tab === "coupons" && isAdmin ? (
        <div className="mt-6 space-y-6">
          <form
            onSubmit={handleCreateCoupon}
            className="rounded-2xl border border-slate-200 bg-white p-5"
          >
            <div className="flex items-center gap-2 mb-3">
              <Tag className="h-4 w-4 text-red-600" />
              <h2 className="text-sm font-black uppercase text-slate-900">
                Thêm mã giảm giá mới
              </h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-5 items-end">
              <div>
                <label className="block text-xs font-bold text-slate-600">
                  Mã code *
                </label>
                <input
                  required
                  type="text"
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value)}
                  placeholder="THINH100K"
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs uppercase"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">
                  Loại giảm
                </label>
                <select
                  value={newCouponType}
                  onChange={(e) =>
                    setNewCouponType(e.target.value as "fixed" | "percent")
                  }
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                >
                  <option value="fixed">Số tiền cố định (VNĐ)</option>
                  <option value="percent">Phần trăm (%)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">
                  Giá trị giảm *
                </label>
                <input
                  required
                  type="number"
                  min={1}
                  value={newCouponValue}
                  onChange={(e) => setNewCouponValue(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600">
                  Đơn tối thiểu (VNĐ)
                </label>
                <input
                  type="number"
                  min={0}
                  value={newCouponMinOrder}
                  onChange={(e) => setNewCouponMinOrder(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={savingCoupon}
                className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold uppercase text-white hover:bg-red-700 disabled:opacity-60"
              >
                {savingCoupon ? "Đang tạo..." : "Tạo mã"}
              </button>
            </div>
          </form>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">Mã giảm giá</th>
                  <th className="px-4 py-3">Mức giảm</th>
                  <th className="px-4 py-3">Đơn tối thiểu</th>
                  <th className="px-4 py-3">Trạng thái</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {coupons.map((c) => (
                  <tr key={c.code} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono text-xs font-black text-slate-900">
                      {c.code}
                    </td>
                    <td className="px-4 py-3 font-bold text-red-600">
                      {c.discount_type === "percent"
                        ? `${c.discount_value}%`
                        : formatVND(c.discount_value)}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {formatVND(c.min_order)}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleCoupon(c)}
                        className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                          c.active
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {c.active ? "Đang bật" : "Đã tắt"}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => handleDeleteCoupon(c.code)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                        aria-label="Xóa mã giảm giá"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {!loading && tab === "users" && isAdmin && (
        <div className="mt-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <button
                type="button"
                onClick={() => setUserRoleFilter("all")}
                className={`rounded-lg px-3 py-1.5 ${
                  userRoleFilter === "all"
                    ? "bg-slate-900 text-white"
                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                }`}
              >
                Tất cả ({users.length})
              </button>
              <button
                type="button"
                onClick={() => setUserRoleFilter("admin")}
                className={`rounded-lg px-3 py-1.5 ${
                  userRoleFilter === "admin"
                    ? "bg-red-600 text-white"
                    : "bg-red-50 text-red-700 hover:bg-red-100"
                }`}
              >
                Admin ({users.filter((u) => u.role === "admin").length})
              </button>
              <button
                type="button"
                onClick={() => setUserRoleFilter("staff")}
                className={`rounded-lg px-3 py-1.5 ${
                  userRoleFilter === "staff"
                    ? "bg-blue-600 text-white"
                    : "bg-blue-50 text-blue-700 hover:bg-blue-100"
                }`}
              >
                Staff ({users.filter((u) => u.role === "staff").length})
              </button>
              <button
                type="button"
                onClick={() => setUserRoleFilter("customer")}
                className={`rounded-lg px-3 py-1.5 ${
                  userRoleFilter === "customer"
                    ? "bg-emerald-600 text-white"
                    : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                }`}
              >
                Khách ({users.filter((u) => u.role === "customer").length})
              </button>
            </div>

            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Tìm theo tên hoặc email..."
              className="w-full sm:w-64 rounded-xl border border-slate-300 px-3 py-1.5 text-xs focus:border-slate-900 focus:outline-none"
            />
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-bold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Họ tên</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Vai trò</th>
                  <th className="px-4 py-3">Ngày tạo</th>
                  <th className="px-4 py-3 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users
                  .filter((u) => {
                    const matchRole =
                      userRoleFilter === "all" || u.role === userRoleFilter;
                    const q = userSearch.trim().toLowerCase();
                    const matchQuery =
                      !q ||
                      u.name.toLowerCase().includes(q) ||
                      u.email.toLowerCase().includes(q);
                    return matchRole && matchQuery;
                  })
                  .map((u) => (
                    <tr key={u.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs text-slate-500">
                        #{u.id}
                      </td>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {u.name}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{u.email}</td>
                      <td className="px-4 py-3">
                        <select
                          value={u.role}
                          disabled={u.id === currentUser.id}
                          onChange={(e) =>
                            handleRoleChange(u.id, e.target.value as UserRole)
                          }
                          className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 disabled:opacity-50"
                        >
                          <option value="admin">Admin (Toàn quyền)</option>
                          <option value="staff">Staff (Đơn hàng)</option>
                          <option value="customer">Customer (Khách)</option>
                        </select>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">
                        {u.created_at}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {u.id !== currentUser.id && (
                          <button
                            type="button"
                            onClick={() => handleDeleteUser(u.id, u.email)}
                            className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            aria-label="Xóa tài khoản"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <h2 className="text-base font-black uppercase text-slate-900">
                Sửa sản phẩm #{editingProduct.id}
              </h2>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveEditProduct} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600">
                  Tên sản phẩm
                </label>
                <input
                  required
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Giá bán (VNĐ)
                  </label>
                  <input
                    required
                    type="number"
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Giá gốc (VNĐ)
                  </label>
                  <input
                    required
                    type="number"
                    value={editOriginalPrice}
                    onChange={(e) => setEditOriginalPrice(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600">
                    Nhãn (Badge)
                  </label>
                  <input
                    type="text"
                    value={editBadge}
                    onChange={(e) => setEditBadge(e.target.value)}
                    placeholder="MỚI / HOT / SALE"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600">
                  Link ảnh chính
                </label>
                <input
                  type="text"
                  value={editImage}
                  onChange={(e) => setEditImage(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600">
                  Mô tả
                </label>
                <textarea
                  rows={2}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2">
                  Tồn kho theo từng Size
                </label>
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                  {editSizes.map((s, idx) => (
                    <div
                      key={s.size}
                      className="rounded-xl border border-slate-200 p-2 text-center"
                    >
                      <span className="block text-[11px] font-bold text-slate-600">
                        Size {s.size}
                      </span>
                      <input
                        type="number"
                        min={0}
                        value={s.stock}
                        onChange={(e) => {
                          const nextVal = Math.max(0, Number(e.target.value));
                          setEditSizes((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, stock: nextVal } : item
                            )
                          );
                        }}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-1.5 py-1 text-center text-xs font-bold"
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="rounded-xl bg-red-600 px-5 py-2 text-xs font-bold uppercase text-white hover:bg-red-700 disabled:opacity-60"
                >
                  {savingEdit ? "Đang lưu..." : "Lưu thay đổi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
