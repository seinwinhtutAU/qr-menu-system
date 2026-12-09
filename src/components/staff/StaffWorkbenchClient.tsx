"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  RefreshCw,
  LogOut,
  Check,
  ChefHat,
  Utensils,
  Receipt as ReceiptIcon,
  Printer,
  X,
  Store,
  CreditCard,
  Banknote,
  QrCode,
  Search,
  Phone,
  MapPin,
  Clock,
  User as UserIcon,
} from "lucide-react";
import { formatCents } from "@/lib/format";
import { LanguageSwitcher, useLanguage } from "@/components/LanguageProvider";
import {
  translateChannel,
  translateOrderItemName,
  translateOrderStatus,
  translatePaymentMethod,
  translatePickupWindow,
  translateTableName,
} from "@/lib/i18n";

interface StaffUser {
  id: string;
  name: string;
  username: string;
  role: "STAFF" | "OWNER";
}

interface OrderItemRecord {
  id: string;
  nameSnapshot: string;
  nameTranslationsSnapshot?: unknown;
  unitPriceCents: number;
  quantity: number;
  notes: string;
}

interface OrderRecord {
  id: string;
  orderNumber: string;
  orderType: string;
  tableId: string | null;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  pickupTime: string;
  deliveryFeeCents: number;
  qrSource: string;
  status: string;
  notes: string;
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  receiptId: string | null;
  createdAt: string;
  table: {
    id: string;
    code: string;
    name: string;
    nameTranslations?: unknown;
  } | null;
  items: OrderItemRecord[];
  acceptedBy: { id: string; name: string } | null;
}

interface ReceiptRecord {
  id: string;
  receiptNumber: string;
  orderType: string;
  customerName: string;
  customerPhone: string;
  qrSource: string;
  paymentMethod: string;
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  issuedAt: string;
  table: {
    id: string;
    code: string;
    name: string;
    nameTranslations?: unknown;
  } | null;
  issuedBy: {
    id: string;
    name: string;
  };
  orders: {
    id: string;
    orderNumber: string;
    deliveryAddress?: string;
    pickupTime?: string;
    items: OrderItemRecord[];
  }[];
}

const STATUS_BADGES: Record<string, string> = {
  PENDING: "bg-amber-50 text-[#B87D2B] border-amber-200",
  ACCEPTED: "bg-sky-50 text-sky-700 border-sky-200",
  PREPARING: "bg-indigo-50 text-indigo-700 border-indigo-200",
  SERVED: "bg-emerald-50 text-emerald-700 border-emerald-200",
  PAID: "bg-stone-100 text-stone-700 border-stone-200",
  CANCELLED: "bg-red-50 text-red-700 border-red-200",
};

export function StaffWorkbenchClient({ user }: { user: StaffUser }) {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<"ORDERS" | "RECEIPTS">("ORDERS");
  const [statusFilter, setStatusFilter] = useState<string>("ACTIVE");
  const [orderTypeFilter, setOrderTypeFilter] = useState<string>("ALL");
  const [orderSearch, setOrderSearch] = useState("");
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [receipts, setReceipts] = useState<ReceiptRecord[]>([]);
  const [receiptSearch, setReceiptSearch] = useState("");
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Checkout Modal State
  const [checkoutTarget, setCheckoutTarget] = useState<{
    tableId: string | null;
    label: string;
    orders: OrderRecord[];
  } | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"CASH" | "CARD" | "QR_PAY">("CASH");
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  // Printable Receipt Modal State
  const [activeReceipt, setActiveReceipt] = useState<ReceiptRecord | null>(null);

  const fetchData = useCallback(async () => {
    try {
      const [ordersRes, receiptsRes] = await Promise.all([
        fetch(
          `/api/orders?status=${encodeURIComponent(statusFilter)}&orderType=${encodeURIComponent(orderTypeFilter)}`,
          { cache: "no-store" }
        ),
        fetch("/api/receipts", { cache: "no-store" }),
      ]);
      if (ordersRes.ok) {
        const data = await ordersRes.json();
        setOrders(data.orders ?? []);
      }
      if (receiptsRes.ok) {
        const data = await receiptsRes.json();
        setReceipts(data.receipts ?? []);
      }
    } catch {
      // Ignore transient polling errors
    }
  }, [statusFilter, orderTypeFilter]);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 4000);
    return () => clearInterval(interval);
  }, [fetchData]);

  async function handleManualRefresh() {
    setIsRefreshing(true);
    await fetchData();
    setIsRefreshing(false);
  }

  async function handleStatusChange(orderId: string, nextStatus: string) {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await fetchData();
    }
  }

  function openOrderCheckout(order: OrderRecord) {
    if (order.tableId && order.table) {
      const unpaid = orders.filter(
        (o) =>
          o.tableId === order.tableId &&
          !o.receiptId &&
          ["PENDING", "ACCEPTED", "PREPARING", "SERVED"].includes(o.status)
      );
      if (unpaid.length === 0) return;
      setCheckoutTarget({
        tableId: order.tableId,
        label: `${translateTableName(order.table.name, lang, order.table.nameTranslations)} (${order.table.code})`,
        orders: unpaid,
      });
    } else {
      setCheckoutTarget({
        tableId: null,
        label: `${translateChannel(order.orderType, lang)} · ${order.customerName || order.orderNumber}`,
        orders: [order],
      });
    }
    setPaymentMethod("CASH");
  }

  async function handleConfirmCheckout() {
    if (!checkoutTarget) return;
    setIsCheckingOut(true);
    try {
      const res = await fetch("/api/receipts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(checkoutTarget.tableId ? { tableId: checkoutTarget.tableId } : {}),
          orderIds: checkoutTarget.orders.map((o) => o.id),
          paymentMethod,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setCheckoutTarget(null);
        setActiveReceipt(data.receipt);
        await fetchData();
      }
    } finally {
      setIsCheckingOut(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const pendingCount = useMemo(
    () => orders.filter((o) => o.status === "PENDING").length,
    [orders]
  );

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.deliveryAddress.toLowerCase().includes(q) ||
        o.qrSource.toLowerCase().includes(q) ||
        (o.table?.name.toLowerCase().includes(q) ?? false) ||
        (o.table?.code.toLowerCase().includes(q) ?? false)
    );
  }, [orders, orderSearch]);

  const filteredReceipts = useMemo(() => {
    const q = receiptSearch.trim().toLowerCase();
    if (!q) return receipts;
    return receipts.filter(
      (r) =>
        r.receiptNumber.toLowerCase().includes(q) ||
        (r.table?.name.toLowerCase().includes(q) ?? false) ||
        (r.table?.code.toLowerCase().includes(q) ?? false) ||
        r.customerName.toLowerCase().includes(q) ||
        r.customerPhone.toLowerCase().includes(q)
    );
  }, [receipts, receiptSearch]);

  return (
    <div className="min-h-screen bg-[#FAFBF9]">
      {/* Top Bar */}
      <header className="no-print sticky top-0 z-30 border-b border-[#E7ECE9] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#163A2B] text-white">
              <Utensils className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="font-display py-0.5 text-lg font-semibold leading-snug text-[#1D2422] sm:text-xl">
                {t.staff.title}
              </h1>
              <p className="truncate py-0.5 text-xs text-[#5A6560]">
                {t.staff.signedInAs} {user.name}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LanguageSwitcher compact />
            {user.role === "OWNER" && (
              <Link
                href="/owner"
                className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-xs font-medium text-[#1D2422] hover:border-[#163A2B]"
              >
                <Store className="h-3.5 w-3.5 shrink-0 text-[#163A2B]" />
                <span className="sm:hidden">{t.staff.ownerShort}</span>
                <span className="hidden sm:inline">{t.staff.ownerConsole}</span>
              </Link>
            )}
            <button
              type="button"
              onClick={handleManualRefresh}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E7ECE9] bg-white px-3 py-2 text-xs font-medium text-[#1D2422] hover:border-[#163A2B]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 shrink-0 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span>{t.common.refresh}</span>
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E7ECE9] bg-white px-3 py-2 text-xs font-medium text-[#5A6560] hover:text-red-700"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span>{t.common.signOut}</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="no-scrollbar mx-auto flex max-w-6xl gap-5 overflow-x-auto px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab("ORDERS")}
            className={`min-h-[44px] shrink-0 cursor-pointer whitespace-nowrap border-b-2 py-2.5 text-sm font-semibold transition ${
              activeTab === "ORDERS"
                ? "border-[#163A2B] text-[#163A2B]"
                : "border-transparent text-[#5A6560] hover:text-[#1D2422]"
            }`}
          >
            {t.staff.liveOrders}
            {pendingCount > 0 && (
              <span className="ml-2 rounded-full bg-[#B87D2B] px-2 py-0.5 text-[11px] font-bold text-white">
                {pendingCount} {t.staff.newBadge}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("RECEIPTS")}
            className={`min-h-[44px] shrink-0 cursor-pointer whitespace-nowrap border-b-2 py-2.5 text-sm font-semibold transition ${
              activeTab === "RECEIPTS"
                ? "border-[#163A2B] text-[#163A2B]"
                : "border-transparent text-[#5A6560] hover:text-[#1D2422]"
            }`}
          >
            {t.staff.receiptsTab} ({receipts.length})
          </button>
        </div>
      </header>

      <main className="no-print mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {activeTab === "ORDERS" ? (
          <div>
            {/* Channel, Search & Status Filters */}
            <div className="mb-5 flex flex-col gap-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
                  {[
                    { key: "ALL", label: t.staff.allChannels },
                    { key: "DINE_IN", label: t.staff.dineInChannel },
                    { key: "PICKUP", label: t.staff.pickupChannel },
                    { key: "DELIVERY", label: t.staff.deliveryChannel },
                  ].map((ch) => (
                    <button
                      key={ch.key}
                      type="button"
                      onClick={() => setOrderTypeFilter(ch.key)}
                      className={`min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                        orderTypeFilter === ch.key
                          ? "bg-[#1D2422] text-white"
                          : "border border-[#E7ECE9] bg-white text-[#5A6560] hover:text-[#1D2422]"
                      }`}
                    >
                      {ch.label}
                    </button>
                  ))}
                </div>

                <div className="relative w-full sm:w-72">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5A6560]" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder={t.staff.searchOrdersPlaceholder}
                    className="min-h-[44px] w-full rounded-xl border border-[#E7ECE9] bg-white py-2.5 pl-9 pr-3 text-sm text-[#1D2422] outline-none focus:border-[#163A2B] sm:text-xs"
                  />
                </div>
              </div>

              <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
                {[
                  { key: "ACTIVE", label: t.staff.statusAllActive },
                  { key: "PENDING", label: t.staff.statusPending },
                  { key: "ACCEPTED", label: t.staff.statusAccepted },
                  { key: "PREPARING", label: t.staff.statusPreparing },
                  { key: "SERVED", label: t.staff.statusReadyServed },
                  { key: "PAID", label: t.staff.statusPaid },
                  { key: "ALL", label: t.staff.statusAllOrders },
                ].map((pill) => (
                  <button
                    key={pill.key}
                    type="button"
                    onClick={() => setStatusFilter(pill.key)}
                    className={`min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition ${
                      statusFilter === pill.key
                        ? "bg-[#163A2B] text-white"
                        : "border border-[#E7ECE9] bg-white text-[#5A6560] hover:text-[#1D2422]"
                    }`}
                  >
                    {pill.label}
                  </button>
                ))}
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="rounded-2xl border border-[#E7ECE9] bg-white p-12 text-center">
                <p className="text-base font-medium text-[#1D2422]">
                  {t.staff.noOrdersTitle}
                </p>
                <p className="mt-1 text-sm text-[#5A6560]">
                  {t.staff.noOrdersDesc}
                </p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#E7ECE9] bg-white p-5"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            {order.table ? (
                              <span className="rounded-lg bg-[#EEF4F0] px-2.5 py-1 text-xs font-bold text-[#163A2B]">
                                {translateTableName(
                                  order.table.name,
                                  lang,
                                  order.table.nameTranslations
                                )}{" "}
                                ({order.table.code})
                              </span>
                            ) : (
                              <span
                                className={`rounded-lg px-2.5 py-1 text-xs font-bold ${
                                  order.orderType === "DELIVERY"
                                    ? "bg-sky-50 text-sky-700"
                                    : "bg-amber-50 text-[#B87D2B]"
                                }`}
                              >
                                {translateChannel(order.orderType, lang)}
                              </span>
                            )}
                            <span className="text-xs font-medium text-[#5A6560]">
                              {new Date(order.createdAt).toLocaleTimeString([], {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                          </div>
                          <p className="mt-1.5 text-xs font-semibold text-[#5A6560]">
                            {order.orderNumber}
                          </p>
                        </div>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            STATUS_BADGES[order.status] ?? STATUS_BADGES.PENDING
                          }`}
                        >
                          {translateOrderStatus(order.status, order.orderType, lang)}
                        </span>
                      </div>

                      {order.orderType !== "DINE_IN" && (
                        <div className="mt-3 space-y-1.5 rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] p-3 text-xs text-[#1D2422]">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 font-bold text-[#1D2422]">
                              <UserIcon className="h-3.5 w-3.5 shrink-0 text-[#163A2B]" />
                              <span>{order.customerName || t.staff.onlineGuest}</span>
                            </span>
                            {order.customerPhone && (
                              <a
                                href={`tel:${order.customerPhone}`}
                                className="inline-flex items-center gap-1 rounded-md border border-[#E7ECE9] bg-white px-2 py-0.5 font-medium text-[#163A2B] hover:border-[#163A2B]"
                              >
                                <Phone className="h-3 w-3 shrink-0" />
                                <span>{order.customerPhone}</span>
                              </a>
                            )}
                          </div>
                          {order.orderType !== "DINE_IN" && order.qrSource && (
                            <span className="inline-block rounded-md bg-[#EEF4F0] px-2 py-0.5 text-[11px] font-medium text-[#163A2B]">
                              QR: {order.qrSource}
                            </span>
                          )}
                          {order.orderType === "PICKUP" && order.pickupTime && (
                            <p className="flex items-center gap-1.5 text-[#5A6560]">
                              <Clock className="h-3.5 w-3.5 shrink-0 text-[#B87D2B]" />
                              <span>
                                {t.staff.pickupAt}:{" "}
                                {translatePickupWindow(order.pickupTime, lang)}
                              </span>
                            </p>
                          )}
                          {order.orderType === "DELIVERY" && order.deliveryAddress && (
                            <p className="flex items-start gap-1.5 text-[#5A6560]">
                              <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-sky-700" />
                              <span>{order.deliveryAddress}</span>
                            </p>
                          )}
                        </div>
                      )}

                      <ul className="mt-4 space-y-2 border-t border-[#E7ECE9] pt-3 text-sm">
                        {order.items.map((item) => (
                          <li key={item.id} className="flex justify-between gap-2">
                            <div>
                              <span className="font-medium text-[#1D2422]">
                                {item.quantity}×{" "}
                                {translateOrderItemName(
                                  item.nameSnapshot,
                                  lang,
                                  item.nameTranslationsSnapshot
                                )}
                              </span>
                              {item.notes && (
                                <p className="text-xs text-[#B87D2B]">
                                  {t.common.notePrefix}: {item.notes}
                                </p>
                              )}
                            </div>
                            <span className="tabular-nums shrink-0 text-[#5A6560]">
                              {formatCents(item.unitPriceCents * item.quantity)}
                            </span>
                          </li>
                        ))}
                      </ul>

                      {order.notes && (
                        <div className="mt-3 rounded-xl bg-amber-50/70 px-3 py-2 text-xs text-[#8A5A17]">
                          <strong>{t.staff.kitchenNote}:</strong> {order.notes}
                        </div>
                      )}
                    </div>

                    <div className="mt-4 border-t border-[#E7ECE9] pt-3">
                      <div className="mb-3 flex items-center justify-between text-sm font-bold">
                        <span className="text-[#5A6560]">{t.common.total}</span>
                        <span className="tabular-nums text-[#163A2B]">
                          {formatCents(order.totalCents)}
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {order.status === "PENDING" && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(order.id, "ACCEPTED")}
                              className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#163A2B] px-3 py-2 text-center text-xs font-semibold text-white hover:bg-[#1E4D39]"
                            >
                              <Check className="h-3.5 w-3.5 shrink-0" />
                              <span>{t.staff.acceptOrder}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleStatusChange(order.id, "CANCELLED")}
                              className="min-h-[44px] cursor-pointer rounded-xl border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                            >
                              {t.common.cancel}
                            </button>
                          </>
                        )}

                        {order.status === "ACCEPTED" && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(order.id, "PREPARING")}
                            className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-3 py-2 text-center text-xs font-semibold text-white hover:bg-indigo-700"
                          >
                            <ChefHat className="h-3.5 w-3.5 shrink-0" />
                            <span>{t.staff.startPreparing}</span>
                          </button>
                        )}

                        {order.status === "PREPARING" && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(order.id, "SERVED")}
                            className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-2 text-center text-xs font-semibold text-white hover:bg-emerald-800"
                          >
                            <Utensils className="h-3.5 w-3.5 shrink-0" />
                            <span>
                              {order.orderType === "PICKUP"
                                ? t.staff.markReady
                                : order.orderType === "DELIVERY"
                                  ? t.staff.outForDelivery
                                  : t.staff.markServed}
                            </span>
                          </button>
                        )}

                        {["ACCEPTED", "PREPARING", "SERVED"].includes(order.status) && (
                          <button
                            type="button"
                            onClick={() => openOrderCheckout(order)}
                            className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#163A2B] bg-white px-3 py-2 text-center text-xs font-semibold text-[#163A2B] hover:bg-[#EEF4F0]"
                          >
                            <ReceiptIcon className="h-3.5 w-3.5 shrink-0" />
                            <span>{t.staff.checkoutAndReceipt}</span>
                          </button>
                        )}

                        {order.status === "PAID" && order.receiptId && (
                          <button
                            type="button"
                            onClick={() => {
                              const found = receipts.find(
                                (r) => r.id === order.receiptId
                              );
                              if (found) setActiveReceipt(found);
                            }}
                            className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-center text-xs font-semibold text-[#1D2422] hover:border-[#163A2B]"
                          >
                            <ReceiptIcon className="h-3.5 w-3.5 shrink-0" />
                            <span>{t.staff.viewReceipt}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div>
            <div className="mb-5 flex items-center justify-between gap-4">
              <div className="relative w-full max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5A6560]" />
                <input
                  type="text"
                  value={receiptSearch}
                  onChange={(e) => setReceiptSearch(e.target.value)}
                  placeholder={t.staff.searchReceiptsPlaceholder}
                  className="min-h-[44px] w-full rounded-xl border border-[#E7ECE9] bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-[#163A2B]"
                />
              </div>
            </div>

            {/* Mobile Receipt Cards (< md) */}
            <div className="space-y-3 md:hidden">
              {filteredReceipts.length === 0 ? (
                <div className="rounded-2xl border border-[#E7ECE9] bg-white p-10 text-center text-sm text-[#5A6560]">
                  {t.staff.noReceiptsYet}
                </div>
              ) : (
                filteredReceipts.map((receipt) => (
                  <div
                    key={receipt.id}
                    className="rounded-2xl border border-[#E7ECE9] bg-white p-4"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate py-0.5 text-sm font-bold text-[#1D2422]">
                          {receipt.receiptNumber}
                        </p>
                        <p className="mt-0.5 text-xs text-[#5A6560]">
                          {receipt.table
                            ? `${translateTableName(receipt.table.name, lang, receipt.table.nameTranslations)} (${receipt.table.code})`
                            : `${translateChannel(receipt.orderType, lang)}${
                                receipt.customerName ? ` · ${receipt.customerName}` : ""
                              }`}
                        </p>
                        {!receipt.table && receipt.customerPhone && (
                          <p className="text-xs text-[#5A6560]">
                            {receipt.customerPhone}
                          </p>
                        )}
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="tabular-nums text-base font-bold text-[#163A2B]">
                          {formatCents(receipt.totalCents)}
                        </p>
                        <span className="mt-1 inline-block rounded-md bg-[#EEF4F0] px-2 py-0.5 text-[11px] font-semibold text-[#163A2B]">
                          {translatePaymentMethod(receipt.paymentMethod, lang)}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2 border-t border-[#E7ECE9] pt-2.5 text-xs text-[#5A6560]">
                      <span>
                        {t.staff.byCashier} {receipt.issuedBy.name}
                      </span>
                      <span>
                        {new Date(receipt.issuedAt).toLocaleString([], {
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveReceipt(receipt)}
                      className="mt-3 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-xs font-semibold text-[#1D2422] hover:border-[#163A2B]"
                    >
                      <Printer className="h-4 w-4 shrink-0" />
                      <span>{t.staff.viewPrintReceipt}</span>
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Desktop Table (>= md) */}
            <div className="hidden overflow-x-auto rounded-2xl border border-[#E7ECE9] bg-white md:block">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-[#E7ECE9] bg-[#FAFBF9] text-xs font-semibold text-[#5A6560]">
                  <tr>
                    <th className="px-4 py-3">{t.staff.colReceiptNo}</th>
                    <th className="px-4 py-3">{t.staff.colTableChannel}</th>
                    <th className="px-4 py-3">{t.staff.colMethod}</th>
                    <th className="px-4 py-3">{t.staff.colIssuedBy}</th>
                    <th className="px-4 py-3">{t.staff.colTime}</th>
                    <th className="px-4 py-3 text-right">{t.staff.colTotal}</th>
                    <th className="px-4 py-3 text-right">{t.staff.colAction}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7ECE9]">
                  {filteredReceipts.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="px-4 py-10 text-center text-[#5A6560]"
                      >
                        {t.staff.noReceiptsYet}
                      </td>
                    </tr>
                  ) : (
                    filteredReceipts.map((receipt) => (
                      <tr key={receipt.id} className="hover:bg-[#FAFBF9]">
                        <td className="px-4 py-3 font-semibold text-[#1D2422]">
                          {receipt.receiptNumber}
                        </td>
                        <td className="px-4 py-3 text-[#5A6560]">
                          {receipt.table ? (
                            <span>
                              {translateTableName(
                                receipt.table.name,
                                lang,
                                receipt.table.nameTranslations
                              )}{" "}
                              ({receipt.table.code})
                            </span>
                          ) : (
                            <div>
                              <span className="font-medium text-[#1D2422]">
                                {translateChannel(receipt.orderType, lang)}
                                {receipt.customerName ? ` · ${receipt.customerName}` : ""}
                              </span>
                              {receipt.customerPhone && (
                                <p className="text-xs text-[#5A6560]">
                                  {receipt.customerPhone}
                                </p>
                              )}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-md bg-[#EEF4F0] px-2 py-0.5 text-xs font-medium text-[#163A2B]">
                            {translatePaymentMethod(receipt.paymentMethod, lang)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-[#5A6560]">
                          {receipt.issuedBy.name}
                        </td>
                        <td className="px-4 py-3 text-xs text-[#5A6560]">
                          {new Date(receipt.issuedAt).toLocaleString()}
                        </td>
                        <td className="tabular-nums px-4 py-3 text-right font-bold text-[#163A2B]">
                          {formatCents(receipt.totalCents)}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setActiveReceipt(receipt)}
                            className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-lg border border-[#E7ECE9] px-3 py-1.5 text-xs font-semibold text-[#1D2422] hover:border-[#163A2B]"
                          >
                            <Printer className="h-3.5 w-3.5" />
                            <span>{t.staff.receiptBtn}</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Checkout Modal */}
      {checkoutTarget && (
        <div className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6">
            <div className="mb-4 flex items-center justify-between border-b border-[#E7ECE9] pb-3">
              <div className="min-w-0">
                <h2 className="font-display text-xl font-semibold text-[#1D2422]">
                  {t.staff.checkoutTitle} · {checkoutTarget.label}
                </h2>
                <p className="text-xs text-[#5A6560]">
                  {t.staff.consolidatingPrefix} {checkoutTarget.orders.length}{" "}
                  {t.staff.consolidatingSuffix}
                </p>
              </div>
              <button
                type="button"
                aria-label={t.common.close}
                onClick={() => setCheckoutTarget(null)}
                className="inline-flex min-h-[40px] min-w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-lg p-1 text-[#5A6560] hover:bg-[#FAFBF9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="max-h-56 space-y-2 overflow-y-auto rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] p-3 text-sm">
              {checkoutTarget.orders.map((ord) => (
                <div key={ord.id} className="space-y-1">
                  <p className="text-xs font-semibold text-[#5A6560]">
                    {ord.orderNumber}
                  </p>
                  {ord.items.map((item) => (
                    <div key={item.id} className="flex justify-between gap-2">
                      <span>
                        {item.quantity}×{" "}
                        {translateOrderItemName(
                          item.nameSnapshot,
                          lang,
                          item.nameTranslationsSnapshot
                        )}
                      </span>
                      <span className="tabular-nums shrink-0">
                        {formatCents(item.unitPriceCents * item.quantity)}
                      </span>
                    </div>
                  ))}
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-1 border-t border-[#E7ECE9] pt-3 text-sm">
              <div className="flex justify-between text-[#5A6560]">
                <span>{t.common.subtotal}</span>
                <span className="tabular-nums">
                  {formatCents(
                    checkoutTarget.orders.reduce((s, o) => s + o.subtotalCents, 0)
                  )}
                </span>
              </div>
              <div className="flex justify-between text-[#5A6560]">
                <span>{t.common.tax}</span>
                <span className="tabular-nums">
                  {formatCents(
                    checkoutTarget.orders.reduce((s, o) => s + o.taxCents, 0)
                  )}
                </span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#1D2422]">
                <span>{t.staff.amountDue}</span>
                <span className="tabular-nums text-[#163A2B]">
                  {formatCents(
                    checkoutTarget.orders.reduce((s, o) => s + o.totalCents, 0)
                  )}
                </span>
              </div>
            </div>

            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold text-[#5A6560]">
                {t.staff.paymentMethod}
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "CASH", label: t.staff.payCash, icon: Banknote },
                  { id: "CARD", label: t.staff.payCard, icon: CreditCard },
                  { id: "QR_PAY", label: t.staff.payQr, icon: QrCode },
                ].map((m) => {
                  const Icon = m.icon;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() =>
                        setPaymentMethod(m.id as "CASH" | "CARD" | "QR_PAY")
                      }
                      className={`flex min-h-[56px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-center text-xs font-semibold leading-snug transition ${
                        paymentMethod === m.id
                          ? "border-[#163A2B] bg-[#EEF4F0] text-[#163A2B]"
                          : "border-[#E7ECE9] bg-white text-[#5A6560]"
                      }`}
                    >
                      <Icon className="h-4 w-4 shrink-0" />
                      <span>{m.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <button
              type="button"
              disabled={isCheckingOut}
              onClick={handleConfirmCheckout}
              className="mt-5 min-h-[48px] w-full cursor-pointer rounded-xl bg-[#163A2B] py-3 text-sm font-semibold text-white hover:bg-[#1E4D39] disabled:opacity-60"
            >
              {isCheckingOut ? t.staff.issuingReceipt : t.staff.confirmCheckout}
            </button>
          </div>
        </div>
      )}

      {/* Printable Thermal Receipt Modal */}
      {activeReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4">
          <div className="max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-2xl bg-white p-5 shadow-2xl sm:p-6">
            <div className="no-print mb-3 flex items-center justify-between">
              <span className="text-xs font-semibold text-[#5A6560]">
                {t.staff.receiptPreview}
              </span>
              <button
                type="button"
                aria-label={t.common.close}
                onClick={() => setActiveReceipt(null)}
                className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-lg p-1 text-[#5A6560] hover:bg-[#FAFBF9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="printable-area rounded-xl border border-dashed border-stone-300 bg-white p-5 font-mono text-xs text-[#1D2422]">
              <div className="border-b border-dashed border-stone-300 pb-3 text-center">
                <p className="text-base font-bold tracking-tight">
                  {t.staff.receiptHeader}
                </p>
              </div>

              <div className="space-y-1.5 border-b border-dashed border-stone-300 py-3">
                <div className="flex items-start justify-between gap-2">
                  <span className="shrink-0 whitespace-nowrap">{t.staff.receiptNo}</span>
                  <span className="text-right font-bold">{activeReceipt.receiptNumber}</span>
                </div>
                <div className="flex items-start justify-between gap-2">
                  <span className="shrink-0 whitespace-nowrap">
                    {activeReceipt.table ? t.staff.receiptTable : t.staff.receiptChannel}
                  </span>
                  <span className="text-right">
                    {activeReceipt.table
                      ? `${translateTableName(activeReceipt.table.name, lang, activeReceipt.table.nameTranslations)} (${activeReceipt.table.code})`
                      : translateChannel(activeReceipt.orderType, lang)}
                  </span>
                </div>
                {!activeReceipt.table && activeReceipt.qrSource && (
                  <div className="flex items-start justify-between gap-2">
                    <span className="shrink-0 whitespace-nowrap">{t.staff.receiptQrSource}</span>
                    <span className="text-right">{activeReceipt.qrSource}</span>
                  </div>
                )}
                {!activeReceipt.table && activeReceipt.customerName && (
                  <div className="flex items-start justify-between gap-2">
                    <span className="shrink-0 whitespace-nowrap">{t.staff.receiptCustomer}</span>
                    <span className="text-right">{activeReceipt.customerName}</span>
                  </div>
                )}
                {!activeReceipt.table && activeReceipt.customerPhone && (
                  <div className="flex items-start justify-between gap-2">
                    <span className="shrink-0 whitespace-nowrap">{t.staff.receiptPhone}</span>
                    <span className="text-right">{activeReceipt.customerPhone}</span>
                  </div>
                )}
                {!activeReceipt.table &&
                  activeReceipt.orders[0]?.pickupTime && (
                    <div className="flex items-start justify-between gap-2">
                      <span className="shrink-0 whitespace-nowrap">{t.staff.receiptPickup}</span>
                      <span className="text-right">
                        {translatePickupWindow(activeReceipt.orders[0].pickupTime, lang)}
                      </span>
                    </div>
                  )}
                {!activeReceipt.table &&
                  activeReceipt.orders[0]?.deliveryAddress && (
                    <div className="flex items-start justify-between gap-4">
                      <span className="shrink-0 whitespace-nowrap">{t.staff.receiptAddress}</span>
                      <span className="text-right">
                        {activeReceipt.orders[0].deliveryAddress}
                      </span>
                    </div>
                  )}
                <div className="flex items-start justify-between gap-2">
                  <span className="shrink-0 whitespace-nowrap">{t.staff.receiptDate}</span>
                  <span className="text-right">
                    {new Date(activeReceipt.issuedAt).toLocaleString()}
                  </span>
                </div>
                <div className="flex items-start justify-between gap-2">
                  <span className="shrink-0 whitespace-nowrap">{t.staff.receiptCashier}</span>
                  <span className="text-right">{activeReceipt.issuedBy.name}</span>
                </div>
              </div>

              <div className="space-y-1.5 border-b border-dashed border-stone-300 py-3">
                {activeReceipt.orders.flatMap((ord) =>
                  ord.items.map((item) => (
                    <div key={item.id} className="flex justify-between gap-2">
                      <span>
                        {item.quantity}x{" "}
                        {translateOrderItemName(
                          item.nameSnapshot,
                          lang,
                          item.nameTranslationsSnapshot
                        )}
                      </span>
                      <span className="tabular-nums shrink-0">
                        {formatCents(item.unitPriceCents * item.quantity)}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="space-y-1 border-b border-dashed border-stone-300 py-3">
                <div className="flex justify-between">
                  <span>{t.common.subtotal}</span>
                  <span className="tabular-nums">
                    {formatCents(activeReceipt.subtotalCents)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>{t.common.tax}</span>
                  <span className="tabular-nums">
                    {formatCents(activeReceipt.taxCents)}
                  </span>
                </div>
                <div className="flex justify-between text-sm font-bold">
                  <span>{t.staff.receiptTotalUpper}</span>
                  <span className="tabular-nums">
                    {formatCents(activeReceipt.totalCents)}
                  </span>
                </div>
              </div>

              <div className="pt-3 text-center">
                <p className="font-semibold">
                  {t.staff.receiptPaidVia}{" "}
                  {translatePaymentMethod(activeReceipt.paymentMethod, lang)}
                </p>
                <p className="mt-1 text-[11px] text-stone-500">
                  {t.staff.receiptThanks}
                </p>
              </div>
            </div>

            <div className="no-print mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[44px] flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#163A2B] py-2.5 text-sm font-semibold text-white hover:bg-[#1E4D39]"
              >
                <Printer className="h-4 w-4 shrink-0" />
                <span>{t.staff.printReceipt}</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveReceipt(null)}
                className="min-h-[44px] cursor-pointer rounded-xl border border-[#E7ECE9] px-4 py-2.5 text-sm font-semibold text-[#1D2422]"
              >
                {t.common.close}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
