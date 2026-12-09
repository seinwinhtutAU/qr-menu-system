"use client";

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  Search,
  ShoppingBag,
  Plus,
  Minus,
  X,
  Clock,
  CheckCircle2,
  ChefHat,
  Utensils,
  Receipt,
  Sparkles,
  Store,
  Truck,
  Phone,
  MapPin,
  User as UserIcon,
  AlertCircle,
} from "lucide-react";
import {
  formatCents,
  calculateTotals,
  DEFAULT_DELIVERY_FEE_CENTS,
} from "@/lib/format";
import { LanguageSwitcher, useLanguage } from "@/components/LanguageProvider";
import {
  translateApiError,
  translateCategoryName,
  translateChannel,
  translateDish,
  translateOnlineQrText,
  translateOrderItemName,
  translateOrderStatus,
  translatePickupWindow,
  translateTableName,
  translateTag,
} from "@/lib/i18n";

const ONLINE_TOKENS_STORAGE_KEY = "qr_menu_online_tokens";

interface MenuItemData {
  id: string;
  categoryId: string;
  name: string;
  description: string;
  translations?: unknown;
  priceCents: number;
  imageUrl: string | null;
  tags: string;
  isAvailable: boolean;
}

interface CategoryData {
  id: string;
  name: string;
  nameTranslations?: unknown;
  items: MenuItemData[];
}

interface TableData {
  name: string;
  nameTranslations?: unknown;
  seats: number;
  qrToken: string;
}

interface CartEntry {
  item: MenuItemData;
  quantity: number;
  notes: string;
}

interface OrderRecord {
  id: string;
  orderNumber: string;
  orderType: string;
  pickupTime?: string;
  deliveryFeeCents?: number;
  status: string;
  notes: string;
  subtotalCents: number;
  taxCents: number;
  totalCents: number;
  createdAt: string;
  items: {
    id: string;
    nameSnapshot: string;
    nameTranslationsSnapshot?: unknown;
    unitPriceCents: number;
    quantity: number;
    notes: string;
  }[];
}

const STATUS_META: Record<
  string,
  { badgeClass: string; icon: typeof Clock; stepIndex: number }
> = {
  PENDING: {
    badgeClass: "bg-amber-50 text-[#B87D2B] border-amber-200",
    icon: Clock,
    stepIndex: 0,
  },
  ACCEPTED: {
    badgeClass: "bg-sky-50 text-sky-700 border-sky-200",
    icon: CheckCircle2,
    stepIndex: 1,
  },
  PREPARING: {
    badgeClass: "bg-indigo-50 text-indigo-700 border-indigo-200",
    icon: ChefHat,
    stepIndex: 2,
  },
  SERVED: {
    badgeClass: "bg-emerald-50 text-emerald-700 border-emerald-200",
    icon: Utensils,
    stepIndex: 3,
  },
  PAID: {
    badgeClass: "bg-stone-100 text-stone-700 border-stone-200",
    icon: Receipt,
    stepIndex: 4,
  },
  CANCELLED: {
    badgeClass: "bg-red-50 text-red-700 border-red-200",
    icon: X,
    stepIndex: -1,
  },
};

type OnlineFulfillment = "PICKUP" | "DELIVERY";
type FieldErrorKey =
  | "errNameRequired"
  | "errPhoneRequired"
  | "errPhoneInvalid"
  | "errAddressRequired";

interface FieldErrors {
  customerName?: FieldErrorKey;
  customerPhone?: FieldErrorKey;
  deliveryAddress?: FieldErrorKey;
}

export function CustomerMenuClient({
  mode = "DINE_IN",
  table,
  onlineQrToken = "",
  onlineLabel = "",
  onlineLabelTranslations,
  initialCategories,
}: {
  mode?: "DINE_IN" | "ONLINE";
  table?: TableData;
  onlineQrToken?: string;
  onlineLabel?: string;
  onlineLabelTranslations?: unknown;
  initialCategories: CategoryData[];
}) {
  const { lang, t } = useLanguage();
  const isOnline = mode === "ONLINE" || !table;
  const [onlineFulfillment, setOnlineFulfillment] =
    useState<OnlineFulfillment>("PICKUP");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [pickupTime, setPickupTime] = useState("ASAP (15-20 mins)");
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [onlineTokens, setOnlineTokens] = useState<string[]>([]);
  const errorSummaryRef = useRef<HTMLDivElement>(null);

  const [categories, setCategories] = useState<CategoryData[]>(initialCategories);
  const [activeCategoryId, setActiveCategoryId] = useState<string>(
    initialCategories[0]?.id ?? "ALL"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [cart, setCart] = useState<Record<string, CartEntry>>({});
  const [orderNotes, setOrderNotes] = useState("");
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [justPlacedOrderNumber, setJustPlacedOrderNumber] = useState("");
  const [orders, setOrders] = useState<OrderRecord[]>([]);

  useEffect(() => {
    if (!isOnline) return;
    try {
      const raw = window.localStorage.getItem(ONLINE_TOKENS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setOnlineTokens(parsed.filter((t): t is string => typeof t === "string"));
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, [isOnline]);

  const fetchOrders = useCallback(async () => {
    try {
      if (isOnline) {
        if (onlineTokens.length === 0) {
          setOrders([]);
          return;
        }
        const res = await fetch(
          `/api/orders?tokens=${encodeURIComponent(onlineTokens.join(","))}`,
          { cache: "no-store" }
        );
        if (res.ok) {
          const data = await res.json();
          setOrders(data.orders ?? []);
        }
        return;
      }

      if (!table) return;
      const res = await fetch(
        `/api/orders?tableToken=${encodeURIComponent(table.qrToken)}`,
        { cache: "no-store" }
      );
      if (res.ok) {
        const data = await res.json();
        setOrders(data.orders ?? []);
      }
    } catch {
      // Ignore transient network errors during polling
    }
  }, [isOnline, onlineTokens, table]);

  const refreshMenu = useCallback(async () => {
    try {
      const res = await fetch("/api/menu", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories ?? []);
      }
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(() => {
      fetchOrders();
      refreshMenu();
    }, 5000);
    return () => clearInterval(interval);
  }, [fetchOrders, refreshMenu]);

  function addToCart(item: MenuItemData) {
    if (!item.isAvailable) return;
    setCart((prev) => {
      const existing = prev[item.id];
      return {
        ...prev,
        [item.id]: {
          item,
          quantity: existing ? existing.quantity + 1 : 1,
          notes: existing?.notes ?? "",
        },
      };
    });
  }

  function decrementCart(itemId: string) {
    setCart((prev) => {
      const existing = prev[itemId];
      if (!existing) return prev;
      if (existing.quantity <= 1) {
        const next = { ...prev };
        delete next[itemId];
        return next;
      }
      return {
        ...prev,
        [itemId]: { ...existing, quantity: existing.quantity - 1 },
      };
    });
  }

  function updateItemNotes(itemId: string, notes: string) {
    setCart((prev) => {
      const existing = prev[itemId];
      if (!existing) return prev;
      return {
        ...prev,
        [itemId]: { ...existing, notes },
      };
    });
  }

  const cartEntries = useMemo(() => Object.values(cart), [cart]);
  const totalCartCount = useMemo(
    () => cartEntries.reduce((sum, entry) => sum + entry.quantity, 0),
    [cartEntries]
  );
  const subtotalCents = useMemo(
    () =>
      cartEntries.reduce(
        (sum, entry) => sum + entry.item.priceCents * entry.quantity,
        0
      ),
    [cartEntries]
  );
  const deliveryFeeCents =
    isOnline && onlineFulfillment === "DELIVERY" ? DEFAULT_DELIVERY_FEE_CENTS : 0;
  const totals = useMemo(
    () => calculateTotals(subtotalCents, deliveryFeeCents),
    [subtotalCents, deliveryFeeCents]
  );

  function validateField(
    field: keyof FieldErrors,
    value: string,
    fulfillment = onlineFulfillment
  ): FieldErrorKey | undefined {
    const trimmed = value.trim();
    if (field === "customerName") {
      if (!trimmed) return "errNameRequired";
    }
    if (field === "customerPhone") {
      if (!trimmed) return "errPhoneRequired";
      if (trimmed.replace(/\D/g, "").length < 6) {
        return "errPhoneInvalid";
      }
    }
    if (field === "deliveryAddress" && fulfillment === "DELIVERY") {
      if (!trimmed) return "errAddressRequired";
    }
    return undefined;
  }

  function handleFieldBlur(field: keyof FieldErrors, value: string) {
    const key = validateField(field, value);
    setFieldErrors((prev) => ({ ...prev, [field]: key }));
  }

  function validateOnlineForm(): boolean {
    if (!isOnline) return true;
    const nextErrors: FieldErrors = {
      customerName: validateField("customerName", customerName),
      customerPhone: validateField("customerPhone", customerPhone),
      deliveryAddress: validateField("deliveryAddress", deliveryAddress),
    };
    setFieldErrors(nextErrors);
    const hasErrors = Object.values(nextErrors).some(Boolean);
    if (hasErrors) {
      setTimeout(() => errorSummaryRef.current?.focus(), 0);
      return false;
    }
    return true;
  }

  const activeOrderCount = useMemo(
    () =>
      orders.filter((o) =>
        ["PENDING", "ACCEPTED", "PREPARING", "SERVED"].includes(o.status)
      ).length,
    [orders]
  );

  const filteredCategories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return categories
      .filter((cat) =>
        q ? true : activeCategoryId === "ALL" || cat.id === activeCategoryId
      )
      .map((cat) => ({
        ...cat,
        items: cat.items.filter((item) => {
          if (!q) return true;
          const localized = translateDish(
            item.name,
            item.description,
            lang,
            item.translations
          );
          const localizedTags = item.tags
            .split(",")
            .map((tg) => translateTag(tg.trim(), lang))
            .join(" ");
          return (
            item.name.toLowerCase().includes(q) ||
            item.description.toLowerCase().includes(q) ||
            item.tags.toLowerCase().includes(q) ||
            localized.name.toLowerCase().includes(q) ||
            localized.description.toLowerCase().includes(q) ||
            localizedTags.toLowerCase().includes(q)
          );
        }),
      }))
      .filter((cat) => cat.items.length > 0);
  }, [categories, activeCategoryId, searchQuery, lang]);

  async function handlePlaceOrder() {
    if (cartEntries.length === 0) return;
    if (!validateOnlineForm()) return;

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const payload = isOnline
        ? {
            orderType: onlineFulfillment,
            onlineQrToken,
            customerName: customerName.trim(),
            customerPhone: customerPhone.trim(),
            deliveryAddress:
              onlineFulfillment === "DELIVERY" ? deliveryAddress.trim() : "",
            pickupTime: onlineFulfillment === "PICKUP" ? pickupTime : "",
            notes: orderNotes,
            items: cartEntries.map((entry) => ({
              menuItemId: entry.item.id,
              quantity: entry.quantity,
              notes: entry.notes,
            })),
          }
        : {
            orderType: "DINE_IN",
            tableToken: table?.qrToken,
            notes: orderNotes,
            items: cartEntries.map((entry) => ({
              menuItemId: entry.item.id,
              quantity: entry.quantity,
              notes: entry.notes,
            })),
          };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setSubmitError(translateApiError(data.error, "placeOrder", lang));
        setTimeout(() => errorSummaryRef.current?.focus(), 0);
        setIsSubmitting(false);
        return;
      }

      if (isOnline && data.order?.trackingToken) {
        const nextTokens = [
          data.order.trackingToken as string,
          ...onlineTokens.filter((t) => t !== data.order.trackingToken),
        ].slice(0, 15);
        setOnlineTokens(nextTokens);
        try {
          window.localStorage.setItem(
            ONLINE_TOKENS_STORAGE_KEY,
            JSON.stringify(nextTokens)
          );
        } catch {
          // Ignore storage errors
        }
      }

      setCart({});
      setOrderNotes("");
      setFieldErrors({});
      setIsCartOpen(false);
      setJustPlacedOrderNumber(data.order.orderNumber);
      if (!isOnline) {
        await fetchOrders();
      } else {
        setOrders((prev) => [data.order, ...prev]);
      }
      setIsOrdersOpen(true);
    } catch {
      setSubmitError(t.customer.errNetworkPlaceOrder);
    } finally {
      setIsSubmitting(false);
    }
  }

  const displayTableName = table
    ? translateTableName(table.name, lang, table.nameTranslations)
    : "";
  const localizedOnlineLabel = onlineLabel
    ? translateOnlineQrText(onlineLabel, "", lang, onlineLabelTranslations).label
    : "";

  return (
    <div className="min-h-screen bg-[#FAFBF9] pb-28">
      {/* Top Restaurant Header */}
      <header className="sticky top-0 z-30 border-b border-[#E7ECE9] bg-white/95 backdrop-blur">
        <div className="mx-auto max-w-2xl px-4 py-3">
          <div className="flex items-start justify-between gap-2">
            <h1 className="font-display min-w-0 flex-1 py-0.5 text-xl font-semibold leading-snug text-[#1D2422]">
              {isOnline ? t.customer.orderOnlineTitle : t.customer.menuTitle}
            </h1>
            <LanguageSwitcher compact />
          </div>

          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {isOnline ? (
                  <>
                    <span className="rounded-full bg-[#EEF4F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#163A2B]">
                      {onlineFulfillment === "PICKUP"
                        ? t.customer.pickupShort
                        : t.customer.deliveryShort}
                    </span>
                    {localizedOnlineLabel && (
                      <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-[#B87D2B]">
                        {localizedOnlineLabel}
                      </span>
                    )}
                  </>
                ) : (
                  <span className="rounded-full bg-[#EEF4F0] px-2.5 py-0.5 text-[11px] font-semibold text-[#163A2B]">
                    {displayTableName}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-[#5A6560]">
                {isOnline
                  ? onlineFulfillment === "PICKUP"
                    ? t.customer.pickupSubtitle
                    : t.customer.deliverySubtitle
                  : t.customer.dineInSubtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsOrdersOpen(true)}
              className="relative inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-xs font-semibold text-[#1D2422] transition hover:border-[#163A2B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#163A2B]"
            >
              <Clock className="h-4 w-4 shrink-0 text-[#163A2B]" />
              <span>{t.customer.myOrders}</span>
              {activeOrderCount > 0 && (
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-[#B87D2B] px-1.5 text-[11px] font-bold text-white">
                  {activeOrderCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Online Fulfillment Mode Switcher */}
        {isOnline && (
          <div className="mx-auto max-w-2xl px-4 pb-2.5">
            <div
              role="group"
              aria-label={t.customer.orderOnlineTitle}
              className="grid grid-cols-2 gap-2 rounded-2xl border border-[#E7ECE9] bg-[#FAFBF9] p-1"
            >
              <button
                type="button"
                onClick={() => setOnlineFulfillment("PICKUP")}
                className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-center text-xs font-semibold leading-snug transition focus-visible:outline-2 focus-visible:outline-[#163A2B] ${
                  onlineFulfillment === "PICKUP"
                    ? "bg-[#163A2B] text-white shadow-sm"
                    : "text-[#5A6560] hover:text-[#1D2422]"
                }`}
              >
                <Store className="h-4 w-4 shrink-0" />
                <span>{t.customer.selfPickup}</span>
              </button>
              <button
                type="button"
                onClick={() => setOnlineFulfillment("DELIVERY")}
                className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 py-2 text-center text-xs font-semibold leading-snug transition focus-visible:outline-2 focus-visible:outline-[#163A2B] ${
                  onlineFulfillment === "DELIVERY"
                    ? "bg-[#163A2B] text-white shadow-sm"
                    : "text-[#5A6560] hover:text-[#1D2422]"
                }`}
              >
                <Truck className="h-4 w-4 shrink-0" />
                <span>{t.customer.deliveryFree}</span>
              </button>
            </div>
          </div>
        )}

        {/* Search & Category Tabs */}
        <div className="mx-auto max-w-2xl space-y-2.5 px-4 pb-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#5A6560]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t.customer.searchPlaceholder}
              className="min-h-[44px] w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] py-2.5 pl-9 pr-3 text-sm text-[#1D2422] outline-none transition focus:border-[#163A2B] focus:bg-white"
            />
          </div>

          {!searchQuery && (
            <div className="relative">
              <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-0.5">
                <button
                  type="button"
                  onClick={() => setActiveCategoryId("ALL")}
                  className={`min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition ${
                    activeCategoryId === "ALL"
                      ? "bg-[#163A2B] text-white"
                      : "border border-[#E7ECE9] bg-white text-[#5A6560] hover:text-[#1D2422]"
                  }`}
                >
                  {t.customer.allCategories}
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveCategoryId(cat.id)}
                    className={`min-h-[40px] shrink-0 cursor-pointer whitespace-nowrap rounded-full px-4 py-2 text-xs font-medium transition ${
                      activeCategoryId === cat.id
                        ? "bg-[#163A2B] text-white"
                        : "border border-[#E7ECE9] bg-white text-[#5A6560] hover:text-[#1D2422]"
                    }`}
                  >
                    {translateCategoryName(cat.name, lang, cat.nameTranslations)}
                  </button>
                ))}
              </div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 -right-4 w-8 bg-gradient-to-l from-white via-white/70 to-transparent sm:hidden"
              />
            </div>
          )}
        </div>
      </header>

      {/* Menu Sections */}
      <main className="mx-auto max-w-2xl space-y-8 px-4 pt-6">
        {filteredCategories.length === 0 ? (
          <div className="rounded-2xl border border-[#E7ECE9] bg-white p-10 text-center">
            <p className="text-sm font-medium text-[#1D2422]">
              {t.customer.noDishesTitle}
            </p>
            <p className="mt-1 text-xs text-[#5A6560]">
              {t.customer.noDishesDesc}
            </p>
          </div>
        ) : (
          filteredCategories.map((category) => (
            <section key={category.id}>
              <h2 className="font-display mb-3 text-2xl font-semibold text-[#1D2422]">
                {translateCategoryName(category.name, lang, category.nameTranslations)}
              </h2>
              <div className="divide-y divide-[#E7ECE9] overflow-hidden rounded-2xl border border-[#E7ECE9] bg-white">
                {category.items.map((item) => {
                  const qty = cart[item.id]?.quantity ?? 0;
                  const tags = item.tags
                    .split(",")
                    .map((tg) => tg.trim())
                    .filter(Boolean);
                  const localizedDish = translateDish(
                    item.name,
                    item.description,
                    lang,
                    item.translations
                  );

                  return (
                    <div
                      key={item.id}
                      className={`flex items-start justify-between gap-3 p-4 transition sm:gap-4 ${
                        !item.isAvailable ? "bg-stone-50/70 opacity-65" : ""
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <h3 className="text-base font-semibold text-[#1D2422]">
                            {localizedDish.name}
                          </h3>
                          {!item.isAvailable && (
                            <span className="rounded-md bg-stone-200 px-2 py-0.5 text-[11px] font-semibold text-stone-700">
                              {t.customer.soldOut}
                            </span>
                          )}
                          {tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-md bg-[#EEF4F0] px-2 py-0.5 text-[11px] font-medium text-[#163A2B]"
                            >
                              {translateTag(tag, lang)}
                            </span>
                          ))}
                        </div>
                        {localizedDish.description && (
                          <p className="mt-1 text-sm leading-relaxed text-[#5A6560]">
                            {localizedDish.description}
                          </p>
                        )}
                        <p className="tabular-nums mt-2 text-sm font-semibold text-[#163A2B]">
                          {formatCents(item.priceCents)}
                        </p>
                      </div>

                      <div className="flex shrink-0 flex-col items-end gap-2.5">
                        {item.imageUrl && (
                          <img
                            src={item.imageUrl}
                            alt={localizedDish.name}
                            className="h-20 w-20 rounded-xl border border-[#E7ECE9] object-cover sm:h-28 sm:w-28"
                          />
                        )}

                        {item.isAvailable ? (
                          qty === 0 ? (
                            <button
                              type="button"
                              onClick={() => addToCart(item)}
                              aria-label={`${t.customer.addBtn} ${localizedDish.name}`}
                              className="inline-flex min-h-[40px] min-w-[78px] cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#163A2B] bg-white px-3.5 py-2 text-xs font-semibold text-[#163A2B] transition hover:bg-[#163A2B] hover:text-white"
                            >
                              <Plus className="h-3.5 w-3.5 shrink-0" />
                              <span>{t.customer.addBtn}</span>
                            </button>
                          ) : (
                            <div className="inline-flex items-center gap-1 rounded-xl bg-[#163A2B] p-1 text-white">
                              <button
                                type="button"
                                onClick={() => decrementCart(item.id)}
                                aria-label={`${t.common.decreaseQty} - ${localizedDish.name}`}
                                className="inline-flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-lg hover:bg-white/15"
                              >
                                <Minus className="h-4 w-4" />
                              </button>
                              <span className="tabular-nums min-w-5 text-center text-xs font-bold">
                                {qty}
                              </span>
                              <button
                                type="button"
                                onClick={() => addToCart(item)}
                                aria-label={`${t.common.increaseQty} - ${localizedDish.name}`}
                                className="inline-flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-lg hover:bg-white/15"
                              >
                                <Plus className="h-4 w-4" />
                              </button>
                            </div>
                          )
                        ) : (
                          <span className="text-xs font-medium text-stone-400">
                            {t.customer.unavailable}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))
        )}
      </main>

      {/* Floating Bottom Cart Bar */}
      {totalCartCount > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E7ECE9] bg-white/95 p-4 backdrop-blur">
          <div className="mx-auto max-w-2xl">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 rounded-2xl bg-[#163A2B] px-5 py-3 text-white shadow-lg transition hover:bg-[#1E4D39]"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-xs font-bold">
                  {totalCartCount}
                </span>
                <span className="text-sm font-semibold">{t.customer.viewOrder}</span>
              </div>
              <span className="tabular-nums shrink-0 text-sm font-bold">
                {formatCents(totals.subtotalCents)}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Cart Drawer */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-4 sm:rounded-3xl sm:p-6">
            <div className="mb-4 flex items-center justify-between border-b border-[#E7ECE9] pb-3">
              <div className="flex min-w-0 items-center gap-2">
                <ShoppingBag className="h-5 w-5 shrink-0 text-[#163A2B]" />
                <h2 className="font-display text-xl font-semibold text-[#1D2422]">
                  {isOnline
                    ? onlineFulfillment === "PICKUP"
                      ? t.customer.yourPickupOrder
                      : t.customer.yourDeliveryOrder
                    : `${t.customer.yourOrderTable} · ${displayTableName}`}
                </h2>
              </div>
              <button
                type="button"
                aria-label={t.common.close}
                onClick={() => setIsCartOpen(false)}
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-lg p-1.5 text-[#5A6560] hover:bg-[#FAFBF9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="space-y-4">
              {isOnline && (
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] p-1">
                  <button
                    type="button"
                    onClick={() => {
                      setOnlineFulfillment("PICKUP");
                      setFieldErrors((prev) => ({
                        ...prev,
                        deliveryAddress: undefined,
                      }));
                    }}
                    className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-center text-xs font-semibold leading-snug transition ${
                      onlineFulfillment === "PICKUP"
                        ? "bg-[#163A2B] text-white"
                        : "text-[#5A6560] hover:text-[#1D2422]"
                    }`}
                  >
                    <Store className="h-3.5 w-3.5 shrink-0" />
                    <span>{t.customer.pickupShort}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setOnlineFulfillment("DELIVERY")}
                    className={`inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 py-2 text-center text-xs font-semibold leading-snug transition ${
                      onlineFulfillment === "DELIVERY"
                        ? "bg-[#163A2B] text-white"
                        : "text-[#5A6560] hover:text-[#1D2422]"
                    }`}
                  >
                    <Truck className="h-3.5 w-3.5 shrink-0" />
                    <span>{t.customer.deliveryShort}</span>
                  </button>
                </div>
              )}

              {isOnline &&
                (Object.values(fieldErrors).some(Boolean) || submitError) && (
                  <div
                    ref={errorSummaryRef}
                    role="alert"
                    tabIndex={-1}
                    className="rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800 outline-none"
                  >
                    <div className="flex items-center gap-1.5 font-semibold">
                      <AlertCircle className="h-4 w-4 shrink-0" />
                      <span>{t.customer.errorSummaryTitle}</span>
                    </div>
                    <ul className="mt-1.5 list-disc space-y-1 pl-5">
                      {fieldErrors.customerName && (
                        <li>
                          <a href="#online-customer-name" className="inline-block py-1 underline">
                            {t.customer[fieldErrors.customerName]}
                          </a>
                        </li>
                      )}
                      {fieldErrors.customerPhone && (
                        <li>
                          <a href="#online-customer-phone" className="inline-block py-1 underline">
                            {t.customer[fieldErrors.customerPhone]}
                          </a>
                        </li>
                      )}
                      {fieldErrors.deliveryAddress && (
                        <li>
                          <a href="#online-delivery-address" className="inline-block py-1 underline">
                            {t.customer[fieldErrors.deliveryAddress]}
                          </a>
                        </li>
                      )}
                      {submitError && <li className="py-1">{submitError}</li>}
                    </ul>
                  </div>
                )}

              {cartEntries.map((entry) => {
                const localizedDish = translateDish(
                  entry.item.name,
                  entry.item.description,
                  lang,
                  entry.item.translations
                );
                return (
                  <div
                    key={entry.item.id}
                    className="rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-[#1D2422]">
                          {localizedDish.name}
                        </p>
                        <p className="tabular-nums text-xs text-[#5A6560]">
                          {formatCents(entry.item.priceCents)} / {t.common.each}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <button
                          type="button"
                          aria-label={`${t.common.decreaseQty} - ${localizedDish.name}`}
                          onClick={() => decrementCart(entry.item.id)}
                          className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-lg border border-[#E7ECE9] bg-white text-[#1D2422]"
                        >
                          <Minus className="h-4 w-4" />
                        </button>
                        <span className="tabular-nums min-w-5 text-center text-sm font-semibold">
                          {entry.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`${t.common.increaseQty} - ${localizedDish.name}`}
                          onClick={() => addToCart(entry.item)}
                          className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-lg border border-[#E7ECE9] bg-white text-[#1D2422]"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={entry.notes}
                      onChange={(e) => updateItemNotes(entry.item.id, e.target.value)}
                      placeholder={t.customer.specialNotePlaceholder}
                      className="mt-2.5 min-h-[40px] w-full rounded-lg border border-[#E7ECE9] bg-white px-3 py-2 text-xs text-[#1D2422] outline-none focus:border-[#163A2B]"
                    />
                  </div>
                );
              })}

              {isOnline && (
                <div className="space-y-3 rounded-2xl border border-[#E7ECE9] bg-[#FAFBF9] p-3.5 sm:p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-[#5A6560]">
                    {onlineFulfillment === "PICKUP"
                      ? t.customer.contactAndPickup
                      : t.customer.contactAndDelivery}
                  </p>

                  <div>
                    <label
                      htmlFor="online-customer-name"
                      className="mb-1 flex items-center gap-1.5 text-xs font-medium text-[#1D2422]"
                    >
                      <UserIcon className="h-3.5 w-3.5 shrink-0 text-[#5A6560]" />
                      <span>{t.customer.fullName}</span>
                    </label>
                    <input
                      id="online-customer-name"
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      onBlur={(e) => handleFieldBlur("customerName", e.target.value)}
                      placeholder={t.customer.fullNamePlaceholder}
                      className={`min-h-[44px] w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-[#1D2422] outline-none transition ${
                        fieldErrors.customerName
                          ? "border-red-400 focus:border-red-500"
                          : "border-[#E7ECE9] focus:border-[#163A2B]"
                      }`}
                    />
                    {fieldErrors.customerName && (
                      <p className="mt-1 text-xs text-red-600">
                        {t.customer[fieldErrors.customerName]}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="online-customer-phone"
                      className="mb-1 flex items-center gap-1.5 text-xs font-medium text-[#1D2422]"
                    >
                      <Phone className="h-3.5 w-3.5 shrink-0 text-[#5A6560]" />
                      <span>{t.customer.phoneNumber}</span>
                    </label>
                    <input
                      id="online-customer-phone"
                      type="tel"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      onBlur={(e) => handleFieldBlur("customerPhone", e.target.value)}
                      placeholder={t.customer.phonePlaceholder}
                      className={`min-h-[44px] w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-[#1D2422] outline-none transition ${
                        fieldErrors.customerPhone
                          ? "border-red-400 focus:border-red-500"
                          : "border-[#E7ECE9] focus:border-[#163A2B]"
                      }`}
                    />
                    {fieldErrors.customerPhone && (
                      <p className="mt-1 text-xs text-red-600">
                        {t.customer[fieldErrors.customerPhone]}
                      </p>
                    )}
                  </div>

                  {onlineFulfillment === "PICKUP" ? (
                    <div>
                      <label
                        htmlFor="online-pickup-time"
                        className="mb-1 flex items-center gap-1.5 text-xs font-medium text-[#1D2422]"
                      >
                        <Clock className="h-3.5 w-3.5 shrink-0 text-[#5A6560]" />
                        <span>{t.customer.pickupTimeLabel}</span>
                      </label>
                      <select
                        id="online-pickup-time"
                        value={pickupTime}
                        onChange={(e) => setPickupTime(e.target.value)}
                        className="min-h-[44px] w-full rounded-xl border border-[#E7ECE9] bg-white px-3 py-2.5 text-sm text-[#1D2422] outline-none focus:border-[#163A2B]"
                      >
                        <option value="ASAP (15-20 mins)">{t.customer.pickupAsap}</option>
                        <option value="In 30 mins">{t.customer.pickup30m}</option>
                        <option value="In 45 mins">{t.customer.pickup45m}</option>
                        <option value="In 1 hour">{t.customer.pickup1h}</option>
                      </select>
                    </div>
                  ) : (
                    <div>
                      <label
                        htmlFor="online-delivery-address"
                        className="mb-1 flex items-center gap-1.5 text-xs font-medium text-[#1D2422]"
                      >
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#5A6560]" />
                        <span>{t.customer.deliveryAddressLabel}</span>
                      </label>
                      <textarea
                        id="online-delivery-address"
                        rows={3}
                        value={deliveryAddress}
                        onChange={(e) => setDeliveryAddress(e.target.value)}
                        onBlur={(e) =>
                          handleFieldBlur("deliveryAddress", e.target.value)
                        }
                        placeholder={t.customer.deliveryAddressPlaceholder}
                        className={`min-h-[76px] w-full rounded-xl border bg-white px-3 py-2.5 text-sm text-[#1D2422] outline-none transition ${
                          fieldErrors.deliveryAddress
                            ? "border-red-400 focus:border-red-500"
                            : "border-[#E7ECE9] focus:border-[#163A2B]"
                        }`}
                      />
                      {fieldErrors.deliveryAddress && (
                        <p className="mt-1 text-xs text-red-600">
                          {t.customer[fieldErrors.deliveryAddress]}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              <div>
                <label className="mb-1 block text-xs font-medium text-[#5A6560]">
                  {t.customer.kitchenNoteLabel}
                </label>
                <textarea
                  rows={2}
                  value={orderNotes}
                  onChange={(e) => setOrderNotes(e.target.value)}
                  placeholder={t.customer.kitchenNotePlaceholder}
                  className="w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm text-[#1D2422] outline-none focus:border-[#163A2B] focus:bg-white"
                />
              </div>

              <div className="space-y-1.5 border-t border-[#E7ECE9] pt-3 text-sm">
                <div className="flex justify-between text-[#5A6560]">
                  <span>{t.common.subtotal}</span>
                  <span className="tabular-nums">{formatCents(totals.subtotalCents)}</span>
                </div>
                {isOnline && onlineFulfillment === "DELIVERY" && (
                  <div className="flex justify-between text-[#5A6560]">
                    <span>{t.customer.deliveryFee}</span>
                    <span className="tabular-nums font-medium text-emerald-700">
                      {totals.deliveryFeeCents === 0
                        ? t.common.freeZero
                        : formatCents(totals.deliveryFeeCents)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#5A6560]">
                  <span>{t.common.tax}</span>
                  <span className="tabular-nums">{formatCents(totals.taxCents)}</span>
                </div>
                <div className="flex justify-between gap-2 text-base font-bold text-[#1D2422]">
                  <span>
                    {isOnline
                      ? onlineFulfillment === "PICKUP"
                        ? t.customer.totalPayPickup
                        : t.customer.totalPayDelivery
                      : t.customer.totalPayCounter}
                  </span>
                  <span className="tabular-nums shrink-0 text-[#163A2B]">
                    {formatCents(totals.totalCents)}
                  </span>
                </div>
              </div>

              {!isOnline && submitError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {submitError}
                </div>
              )}

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handlePlaceOrder}
                className="min-h-[48px] w-full cursor-pointer rounded-xl bg-[#163A2B] py-3.5 text-sm font-semibold text-white transition hover:bg-[#1E4D39] disabled:opacity-60"
              >
                {isSubmitting ? t.customer.sendingToKitchen : t.customer.placeOrder}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* My Orders Drawer */}
      {isOrdersOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 sm:items-center">
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-4 sm:rounded-3xl sm:p-6">
            <div className="mb-4 flex items-center justify-between border-b border-[#E7ECE9] pb-3">
              <div className="min-w-0">
                <h2 className="font-display text-xl font-semibold text-[#1D2422]">
                  {isOnline
                    ? t.customer.myOnlineOrders
                    : `${t.customer.tableOrders} · ${displayTableName}`}
                </h2>
                <p className="text-xs text-[#5A6560]">
                  {t.customer.liveStatusNote}
                </p>
              </div>
              <button
                type="button"
                aria-label={t.common.close}
                onClick={() => {
                  setIsOrdersOpen(false);
                  setJustPlacedOrderNumber("");
                }}
                className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center rounded-lg p-1.5 text-[#5A6560] hover:bg-[#FAFBF9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {justPlacedOrderNumber && (
              <div className="mb-4 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-800">
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>
                  {t.customer.orderSentBannerPrefix}{" "}
                  <strong>{justPlacedOrderNumber}</strong>{" "}
                  {t.customer.orderSentBannerSuffix}
                </span>
              </div>
            )}

            {orders.length === 0 ? (
              <div className="py-10 text-center text-sm text-[#5A6560]">
                {isOnline ? t.customer.noOnlineOrders : t.customer.noTableOrders}
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const meta = STATUS_META[order.status] ?? STATUS_META.PENDING;
                  const StatusIcon = meta.icon;
                  const statusLabel = translateOrderStatus(
                    order.status,
                    order.orderType,
                    lang
                  );
                  return (
                    <div
                      key={order.id}
                      className="rounded-2xl border border-[#E7ECE9] bg-[#FAFBF9] p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-sm font-bold text-[#1D2422]">
                              {order.orderNumber}
                            </p>
                            {isOnline && (
                              <span className="rounded-md bg-[#EEF4F0] px-2 py-0.5 text-[11px] font-semibold text-[#163A2B]">
                                {translateChannel(order.orderType, lang)}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#5A6560]">
                            {new Date(order.createdAt).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                            {order.pickupTime
                              ? ` · ${translatePickupWindow(order.pickupTime, lang)}`
                              : ""}
                          </p>
                        </div>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${meta.badgeClass}`}
                        >
                          <StatusIcon className="h-3.5 w-3.5 shrink-0" />
                          <span>{statusLabel}</span>
                        </span>
                      </div>

                      {order.orderType === "PICKUP" && order.pickupTime && (
                        <p className="mt-2 text-xs text-[#5A6560]">
                          {t.customer.pickupWindow}:{" "}
                          {translatePickupWindow(order.pickupTime, lang)}
                        </p>
                      )}

                      <ul className="mt-3 space-y-1.5 border-t border-[#E7ECE9] pt-3 text-sm">
                        {order.items.map((item) => (
                          <li key={item.id} className="flex justify-between gap-2">
                            <span className="text-[#1D2422]">
                              {item.quantity}×{" "}
                              {translateOrderItemName(
                                item.nameSnapshot,
                                lang,
                                item.nameTranslationsSnapshot
                              )}
                              {item.notes && (
                                <span className="block text-xs text-[#5A6560]">
                                  {t.common.notePrefix}: {item.notes}
                                </span>
                              )}
                            </span>
                            <span className="tabular-nums shrink-0 font-medium text-[#1D2422]">
                              {formatCents(item.unitPriceCents * item.quantity)}
                            </span>
                          </li>
                        ))}
                      </ul>

                      <div className="mt-3 flex justify-between border-t border-[#E7ECE9] pt-2.5 text-sm font-bold text-[#1D2422]">
                        <span>{t.customer.totalInclTax}</span>
                        <span className="tabular-nums text-[#163A2B]">
                          {formatCents(order.totalCents)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
