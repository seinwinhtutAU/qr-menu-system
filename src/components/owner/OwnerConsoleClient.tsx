"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Store,
  LogOut,
  Plus,
  Pencil,
  Trash2,
  QrCode,
  Download,
  ExternalLink,
  ClipboardList,
  X,
  Check,
} from "lucide-react";
import { formatCents } from "@/lib/format";
import { LanguageSwitcher, useLanguage } from "@/components/LanguageProvider";
import {
  LANG_NATIVE_LABELS,
  SUPPORTED_LANGS,
  pickPrimaryDishFields,
  pickPrimaryText,
  sanitizeDishTranslations,
  sanitizeTextTranslations,
  translateApiError,
  translateCategoryName,
  translateDish,
  translateOnlineQrText,
  translateTableName,
  type DishTranslations,
  type Lang,
  type TextTranslations,
} from "@/lib/i18n";

interface OwnerUser {
  id: string;
  name: string;
  username: string;
}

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
  sortOrder: number;
  items: MenuItemData[];
}

interface TableData {
  id: string;
  code: string;
  name: string;
  nameTranslations?: unknown;
  seats: number;
  isActive: boolean;
  qrToken?: string | null;
  orders: { id: string; status: string; totalCents: number }[];
}

interface OnlineQrData {
  id: string;
  code: string;
  token?: string | null;
  label: string;
  labelTranslations?: unknown;
  note: string;
  noteTranslations?: unknown;
  isActive: boolean;
  expiresAt?: string | null;
  maxUses?: number | null;
  usedCount: number;
  createdAt: string;
}

function FormLangTabs({
  activeLang,
  onChange,
  filledMap,
  hint,
}: {
  activeLang: Lang;
  onChange: (next: Lang) => void;
  filledMap: Record<Lang, boolean>;
  hint: string;
}) {
  return (
    <div className="rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] p-2.5">
      <div className="grid grid-cols-3 gap-1.5" role="tablist">
        {SUPPORTED_LANGS.map((code) => {
          const isActive = activeLang === code;
          const isFilled = filledMap[code];
          return (
            <button
              key={code}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(code)}
              className={`inline-flex min-h-[36px] cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold transition ${
                isActive
                  ? "bg-[#163A2B] text-white shadow-xs"
                  : "bg-white text-[#5A6560] hover:text-[#1D2422]"
              }`}
            >
              <span>{LANG_NATIVE_LABELS[code]}</span>
              {isFilled && (
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${
                    isActive ? "bg-emerald-300" : "bg-emerald-500"
                  }`}
                />
              )}
            </button>
          );
        })}
      </div>
      <p className="mt-1.5 text-[11px] leading-relaxed text-[#5A6560]">{hint}</p>
    </div>
  );
}

export function OwnerConsoleClient({ user }: { user: OwnerUser }) {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<"MENU" | "TABLES">("MENU");
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [tables, setTables] = useState<TableData[]>([]);
  const [todayRevenueCents, setTodayRevenueCents] = useState(0);
  const [openOrdersCount, setOpenOrdersCount] = useState(0);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("ALL");

  // Category modal
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<CategoryData | null>(null);
  const [categoryFormLang, setCategoryFormLang] = useState<Lang>("en");
  const [categoryTranslations, setCategoryTranslations] =
    useState<TextTranslations>({});
  const [categoryError, setCategoryError] = useState("");
  const [isSavingCategory, setIsSavingCategory] = useState(false);

  // Dish modal
  const [dishModalOpen, setDishModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<MenuItemData | null>(null);
  const [dishFormLang, setDishFormLang] = useState<Lang>("en");
  const [dishError, setDishError] = useState("");
  const [dishForm, setDishForm] = useState<{
    translations: DishTranslations;
    categoryId: string;
    priceDollars: string;
    tags: string;
    imageUrl: string;
    isAvailable: boolean;
  }>({
    translations: {},
    categoryId: "",
    priceDollars: "",
    tags: "",
    imageUrl: "",
    isAvailable: true,
  });

  // Table modal
  const [tableModalOpen, setTableModalOpen] = useState(false);
  const [tableFormLang, setTableFormLang] = useState<Lang>("en");
  const [tableForm, setTableForm] = useState<{
    code: string;
    nameTranslations: TextTranslations;
    seats: string;
  }>({
    code: "",
    nameTranslations: {},
    seats: "4",
  });
  const [tableError, setTableError] = useState("");

  // Online QR modal
  const [onlineQrCodes, setOnlineQrCodes] = useState<OnlineQrData[]>([]);
  const [onlineQrModalOpen, setOnlineQrModalOpen] = useState(false);
  const [onlineQrFormLang, setOnlineQrFormLang] = useState<Lang>("en");
  const [onlineQrForm, setOnlineQrForm] = useState<{
    labelTranslations: TextTranslations;
    noteTranslations: TextTranslations;
    expiresInMinutes: string;
    maxUses: string;
  }>({
    labelTranslations: {},
    noteTranslations: {},
    expiresInMinutes: "120",
    maxUses: "1",
  });
  const [onlineQrError, setOnlineQrError] = useState("");
  const [copiedQrId, setCopiedQrId] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    const [menuRes, tablesRes, receiptsRes, ordersRes, onlineQrRes] =
      await Promise.all([
        fetch("/api/menu?includeUnavailable=true", { cache: "no-store" }),
        fetch("/api/tables", { cache: "no-store" }),
        fetch("/api/receipts", { cache: "no-store" }),
        fetch("/api/orders?status=ACTIVE", { cache: "no-store" }),
        fetch("/api/online-qr", { cache: "no-store" }),
      ]);

    if (menuRes.ok) {
      const data = await menuRes.json();
      setCategories(data.categories ?? []);
    }
    if (tablesRes.ok) {
      const data = await tablesRes.json();
      setTables(data.tables ?? []);
    }
    if (receiptsRes.ok) {
      const data = await receiptsRes.json();
      const receipts = data.receipts ?? [];
      const sum = receipts.reduce(
        (acc: number, r: { totalCents: number }) => acc + r.totalCents,
        0
      );
      setTodayRevenueCents(sum);
    }
    if (ordersRes.ok) {
      const data = await ordersRes.json();
      setOpenOrdersCount((data.orders ?? []).length);
    }
    if (onlineQrRes.ok) {
      const data = await onlineQrRes.json();
      setOnlineQrCodes(data.qrCodes ?? []);
    }
  }, []);

  async function downloadLabeledQrPng(svgUrl: string, filename: string) {
    try {
      const res = await fetch(svgUrl, { cache: "no-store" });
      if (!res.ok) return;
      const svgText = await res.text();
      const blob = new Blob([svgText], { type: "image/svg+xml;charset=utf-8" });
      const blobUrl = URL.createObjectURL(blob);

      const img = new Image();
      img.onload = () => {
        const scale = 2;
        const canvas = document.createElement("canvas");
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        if (ctx) {
          ctx.fillStyle = "#FFFFFF";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const pngUrl = canvas.toDataURL("image/png");
          const link = document.createElement("a");
          link.href = pngUrl;
          link.download = filename;
          link.click();
        }
        URL.revokeObjectURL(blobUrl);
      };
      img.src = blobUrl;
    } catch {
      // Fallback ignored
    }
  }

  async function handleCreateOnlineQr(e: React.FormEvent) {
    e.preventDefault();
    setOnlineQrError("");
    const cleanedLabels = sanitizeTextTranslations(onlineQrForm.labelTranslations);
    const cleanedNotes = sanitizeTextTranslations(onlineQrForm.noteTranslations);
    const primaryLabel = pickPrimaryText(undefined, cleanedLabels);
    if (!primaryLabel) {
      setOnlineQrError(t.owner.primaryNameRequired);
      return;
    }

    const res = await fetch("/api/online-qr", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: primaryLabel,
        labelTranslations: cleanedLabels,
        note: pickPrimaryText(undefined, cleanedNotes),
        noteTranslations: cleanedNotes,
        expiresInMinutes: Number(onlineQrForm.expiresInMinutes) || 120,
        maxUses: onlineQrForm.maxUses === "UNLIMITED" ? null : Number(onlineQrForm.maxUses),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setOnlineQrError(translateApiError(data.error, "createOnlineQr", lang));
      return;
    }
    setOnlineQrModalOpen(false);
    setOnlineQrForm({
      labelTranslations: {},
      noteTranslations: {},
      expiresInMinutes: "120",
      maxUses: "1",
    });
    await fetchAll();
  }

  async function handleToggleOnlineQrActive(qr: OnlineQrData) {
    await fetch(`/api/online-qr/${qr.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !qr.isActive }),
    });
    await fetchAll();
  }

  async function handleDeleteOnlineQr(id: string) {
    await fetch(`/api/online-qr/${id}`, { method: "DELETE" });
    await fetchAll();
  }

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const allItems = useMemo(
    () =>
      categories.flatMap((cat) =>
        cat.items.map((item) => ({
          ...item,
          categoryName: cat.name,
          categoryNameTranslations: cat.nameTranslations,
        }))
      ),
    [categories]
  );

  const visibleItems = useMemo(() => {
    if (selectedCategoryId === "ALL") return allItems;
    return allItems.filter((item) => item.categoryId === selectedCategoryId);
  }, [allItems, selectedCategoryId]);

  function openNewCategoryModal() {
    setEditingCategory(null);
    setCategoryFormLang(lang);
    setCategoryTranslations({});
    setCategoryError("");
    setCategoryModalOpen(true);
  }

  function openEditCategoryModal(cat: CategoryData) {
    const existing = sanitizeTextTranslations(cat.nameTranslations);
    if (!existing.en && cat.name) existing.en = cat.name;
    setEditingCategory(cat);
    setCategoryFormLang(lang);
    setCategoryTranslations(existing);
    setCategoryError("");
    setCategoryModalOpen(true);
  }

  async function handleSaveCategory(e: React.FormEvent) {
    e.preventDefault();
    setCategoryError("");
    const cleaned = sanitizeTextTranslations(categoryTranslations);
    const primaryName = pickPrimaryText(undefined, cleaned);
    if (!primaryName) {
      setCategoryError(t.owner.primaryNameRequired);
      return;
    }

    setIsSavingCategory(true);
    const res = editingCategory
      ? await fetch(`/api/categories/${editingCategory.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: primaryName,
            nameTranslations: cleaned,
          }),
        })
      : await fetch("/api/categories", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: primaryName,
            nameTranslations: cleaned,
            sortOrder: categories.length + 1,
          }),
        });
    setIsSavingCategory(false);

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setCategoryError(data.error || t.owner.primaryNameRequired);
      return;
    }
    setCategoryModalOpen(false);
    await fetchAll();
  }

  async function handleDeleteCategory(id: string) {
    const res = await fetch(`/api/categories/${id}`, { method: "DELETE" });
    if (res.ok) {
      if (selectedCategoryId === id) setSelectedCategoryId("ALL");
      await fetchAll();
    }
  }

  function openNewDishModal() {
    setEditingDish(null);
    setDishFormLang(lang);
    setDishError("");
    setDishForm({
      translations: {},
      categoryId: categories[0]?.id ?? "",
      priceDollars: "",
      tags: "",
      imageUrl: "",
      isAvailable: true,
    });
    setDishModalOpen(true);
  }

  function openEditDishModal(item: MenuItemData) {
    const existing = sanitizeDishTranslations(item.translations);
    if (!existing.en && (item.name || item.description)) {
      existing.en = {
        ...(item.name ? { name: item.name } : {}),
        ...(item.description ? { description: item.description } : {}),
      };
    }
    setEditingDish(item);
    setDishFormLang(lang);
    setDishError("");
    setDishForm({
      translations: existing,
      categoryId: item.categoryId,
      priceDollars: (item.priceCents / 100).toFixed(2),
      tags: item.tags,
      imageUrl: item.imageUrl ?? "",
      isAvailable: item.isAvailable,
    });
    setDishModalOpen(true);
  }

  async function handleSaveDish(e: React.FormEvent) {
    e.preventDefault();
    setDishError("");
    const cleaned = sanitizeDishTranslations(dishForm.translations);
    const primary = pickPrimaryDishFields(undefined, undefined, cleaned);
    if (!primary.name) {
      setDishError(t.owner.primaryNameRequired);
      return;
    }
    const priceCents = Math.round(parseFloat(dishForm.priceDollars) * 100);
    if (!Number.isFinite(priceCents) || priceCents < 0) return;

    const payload = {
      name: primary.name,
      description: primary.description,
      translations: cleaned,
      categoryId: dishForm.categoryId,
      priceCents,
      tags: dishForm.tags.trim(),
      imageUrl: dishForm.imageUrl.trim() || null,
      isAvailable: dishForm.isAvailable,
    };

    const res = editingDish
      ? await fetch(`/api/menu/${editingDish.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })
      : await fetch("/api/menu", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });

    if (res.ok) {
      setDishModalOpen(false);
      await fetchAll();
    }
  }

  async function handleToggleAvailability(item: MenuItemData) {
    const res = await fetch(`/api/menu/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable: !item.isAvailable }),
    });
    if (res.ok) await fetchAll();
  }

  async function handleDeleteDish(id: string) {
    const res = await fetch(`/api/menu/${id}`, { method: "DELETE" });
    if (res.ok) await fetchAll();
  }

  function openNewTableModal() {
    setTableFormLang(lang);
    setTableForm({ code: "", nameTranslations: {}, seats: "4" });
    setTableError("");
    setTableModalOpen(true);
  }

  function openNewOnlineQrModal() {
    setOnlineQrFormLang(lang);
    setOnlineQrForm({
      labelTranslations: {},
      noteTranslations: {},
      expiresInMinutes: "120",
      maxUses: "1",
    });
    setOnlineQrError("");
    setOnlineQrModalOpen(true);
  }

  async function handleCreateTable(e: React.FormEvent) {
    e.preventDefault();
    setTableError("");
    const cleanedNames = sanitizeTextTranslations(tableForm.nameTranslations);
    const primaryName = pickPrimaryText(undefined, cleanedNames);
    if (!primaryName) {
      setTableError(t.owner.primaryNameRequired);
      return;
    }

    const res = await fetch("/api/tables", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: tableForm.code.trim().toUpperCase(),
        name: primaryName,
        nameTranslations: cleanedNames,
        seats: Number(tableForm.seats) || 4,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setTableError(translateApiError(data.error, "createTable", lang));
      return;
    }
    setTableModalOpen(false);
    setTableForm({ code: "", nameTranslations: {}, seats: "4" });
    await fetchAll();
  }

  async function handleToggleTableActive(table: TableData) {
    const res = await fetch(`/api/tables/${table.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !table.isActive }),
    });
    if (res.ok) await fetchAll();
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  return (
    <div className="min-h-screen bg-[#FAFBF9]">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-[#E7ECE9] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#163A2B] text-white">
              <Store className="h-4 w-4" />
            </div>
            <div className="min-w-0 flex-1">
              <h1 className="font-display py-0.5 text-lg font-semibold leading-snug text-[#1D2422] sm:text-xl">
                {t.owner.title}
              </h1>
              <p className="truncate py-0.5 text-xs text-[#5A6560]">
                {t.owner.signedInAs} {user.name}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LanguageSwitcher compact />
            <Link
              href="/staff"
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-xs font-medium text-[#1D2422] hover:border-[#163A2B]"
            >
              <ClipboardList className="h-3.5 w-3.5 shrink-0 text-[#163A2B]" />
              <span className="sm:hidden">{t.owner.staffShort}</span>
              <span className="hidden sm:inline">{t.owner.staffWorkbench}</span>
            </Link>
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

        {/* Tabs */}
        <div className="no-scrollbar mx-auto flex max-w-6xl gap-5 overflow-x-auto px-4 sm:px-6">
          <button
            type="button"
            onClick={() => setActiveTab("MENU")}
            className={`min-h-[44px] shrink-0 cursor-pointer whitespace-nowrap border-b-2 py-2.5 text-sm font-semibold transition ${
              activeTab === "MENU"
                ? "border-[#163A2B] text-[#163A2B]"
                : "border-transparent text-[#5A6560] hover:text-[#1D2422]"
            }`}
          >
            {t.owner.menuManagementTab} ({allItems.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("TABLES")}
            className={`min-h-[44px] shrink-0 cursor-pointer whitespace-nowrap border-b-2 py-2.5 text-sm font-semibold transition ${
              activeTab === "TABLES"
                ? "border-[#163A2B] text-[#163A2B]"
                : "border-transparent text-[#5A6560] hover:text-[#1D2422]"
            }`}
          >
            {t.owner.tablesQrTab} ({tables.length})
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {/* Lightweight KPI Strip */}
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#E7ECE9] bg-white p-4">
            <p className="text-xs font-medium text-[#5A6560]">{t.owner.kpiRevenue}</p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-[#163A2B]">
              {formatCents(todayRevenueCents)}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E7ECE9] bg-white p-4">
            <p className="text-xs font-medium text-[#5A6560]">{t.owner.kpiOpenOrders}</p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-[#1D2422]">
              {openOrdersCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E7ECE9] bg-white p-4">
            <p className="text-xs font-medium text-[#5A6560]">{t.owner.kpiMenuDishes}</p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-[#1D2422]">
              {allItems.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E7ECE9] bg-white p-4">
            <p className="text-xs font-medium text-[#5A6560]">{t.owner.kpiActiveTables}</p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-[#1D2422]">
              {tables.filter((tb) => tb.isActive).length}
            </p>
          </div>
        </div>

        {activeTab === "MENU" ? (
          <div className="grid gap-6 lg:grid-cols-4">
            {/* Categories Sidebar */}
            <aside className="space-y-4 rounded-2xl border border-[#E7ECE9] bg-white p-4 lg:col-span-1">
              <h2 className="text-sm font-semibold text-[#1D2422]">{t.owner.categories}</h2>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedCategoryId("ALL")}
                  className={`flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-left text-xs font-semibold ${
                    selectedCategoryId === "ALL"
                      ? "bg-[#163A2B] text-white"
                      : "text-[#5A6560] hover:bg-[#FAFBF9]"
                  }`}
                >
                  <span>{t.owner.allCategories}</span>
                  <span>{allItems.length}</span>
                </button>
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className={`flex min-h-[40px] items-center justify-between gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold ${
                      selectedCategoryId === cat.id
                        ? "bg-[#163A2B] text-white"
                        : "text-[#5A6560] hover:bg-[#FAFBF9]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedCategoryId(cat.id)}
                      className="min-h-[32px] min-w-0 flex-1 cursor-pointer text-left"
                    >
                      {translateCategoryName(cat.name, lang, cat.nameTranslations)} ({cat.items.length})
                    </button>
                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => openEditCategoryModal(cat)}
                        aria-label={`${t.common.edit} ${translateCategoryName(cat.name, lang, cat.nameTranslations)}`}
                        className="inline-flex min-h-[32px] min-w-[32px] cursor-pointer items-center justify-center rounded-lg opacity-75 hover:opacity-100"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      {cat.items.length === 0 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.id)}
                          aria-label={`${t.common.delete} ${translateCategoryName(cat.name, lang, cat.nameTranslations)}`}
                          className="inline-flex min-h-[32px] min-w-[32px] cursor-pointer items-center justify-center rounded-lg opacity-75 hover:opacity-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-[#E7ECE9] pt-3">
                <button
                  type="button"
                  onClick={openNewCategoryModal}
                  className="inline-flex min-h-[40px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-xs font-semibold text-[#163A2B] hover:border-[#163A2B]"
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" />
                  <span>{t.owner.newCategory}</span>
                </button>
              </div>
            </aside>

            {/* Dish List */}
            <section className="lg:col-span-3">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-semibold text-[#1D2422]">
                  {t.owner.menuItemsTitle}
                </h2>
                <button
                  type="button"
                  onClick={openNewDishModal}
                  className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#163A2B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E4D39]"
                >
                  <Plus className="h-4 w-4" />
                  <span>{t.owner.addDish}</span>
                </button>
              </div>

              <div className="divide-y divide-[#E7ECE9] overflow-hidden rounded-2xl border border-[#E7ECE9] bg-white">
                {visibleItems.length === 0 ? (
                  <div className="p-10 text-center text-sm text-[#5A6560]">
                    {t.owner.noDishesInCategory}
                  </div>
                ) : (
                  visibleItems.map((item) => {
                    const localizedDish = translateDish(
                      item.name,
                      item.description,
                      lang,
                      item.translations
                    );
                    return (
                      <div
                        key={item.id}
                        className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                      >
                        <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center sm:gap-3.5">
                          {item.imageUrl && (
                            <img
                              src={item.imageUrl}
                              alt={localizedDish.name}
                              className="h-14 w-14 shrink-0 rounded-xl border border-[#E7ECE9] object-cover"
                            />
                          )}
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="text-sm font-semibold leading-snug text-[#1D2422]">
                                {localizedDish.name}
                              </h3>
                              <span className="tabular-nums shrink-0 text-sm font-bold text-[#163A2B] sm:hidden">
                                {formatCents(item.priceCents)}
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-1.5">
                              <span className="rounded-md border border-[#E7ECE9] bg-[#FAFBF9] px-2 py-0.5 text-[11px] font-medium text-[#5A6560]">
                                {translateCategoryName(
                                  item.categoryName,
                                  lang,
                                  item.categoryNameTranslations
                                )}
                              </span>
                              {!item.isAvailable && (
                                <span className="rounded-md bg-stone-200 px-2 py-0.5 text-[11px] font-semibold text-stone-700">
                                  {t.owner.soldOut}
                                </span>
                              )}
                            </div>
                            {localizedDish.description && (
                              <p className="mt-1 line-clamp-1 text-xs text-[#5A6560]">
                                {localizedDish.description}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 sm:shrink-0 sm:justify-end sm:gap-3">
                          <span className="tabular-nums hidden text-sm font-bold text-[#163A2B] sm:inline">
                            {formatCents(item.priceCents)}
                          </span>

                          <button
                            type="button"
                            onClick={() => handleToggleAvailability(item)}
                            className={`min-h-[40px] flex-1 cursor-pointer rounded-xl border px-3 py-2 text-xs font-semibold transition sm:flex-initial ${
                              item.isAvailable
                                ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "border-stone-300 bg-stone-100 text-stone-700 hover:bg-stone-200"
                            }`}
                          >
                            {item.isAvailable ? t.owner.inStock : t.owner.soldOut}
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditDishModal(item)}
                            aria-label={`${t.common.edit} ${localizedDish.name}`}
                            className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-lg border border-[#E7ECE9] text-[#5A6560] hover:border-[#163A2B] hover:text-[#163A2B]"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteDish(item.id)}
                            aria-label={`${t.common.delete} ${localizedDish.name}`}
                            className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-lg border border-[#E7ECE9] text-[#5A6560] hover:border-red-300 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Temporary Online QR Codes Section */}
            <div>
              <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#1D2422]">
                    {t.owner.tempOnlineQrTitle}
                  </h2>
                  <p className="text-xs text-[#5A6560]">
                    {t.owner.tempOnlineQrDesc}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={openNewOnlineQrModal}
                  className="inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#163A2B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E4D39] sm:w-auto"
                >
                  <Plus className="h-4 w-4 shrink-0" />
                  <span>{t.owner.issueOnlineQr}</span>
                </button>
              </div>

              {onlineQrCodes.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#E7ECE9] bg-white p-6 text-center text-xs text-[#5A6560]">
                  {t.owner.noOnlineQrs}
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {onlineQrCodes.map((qr) => {
                    const isExpired =
                      qr.expiresAt ? new Date(qr.expiresAt).getTime() <= Date.now() : false;
                    const isUsedUp =
                      qr.maxUses !== null &&
                      qr.maxUses !== undefined &&
                      qr.usedCount >= qr.maxUses;
                    const isUsable = qr.isActive && !isExpired && !isUsedUp;
                    const localizedQr = translateOnlineQrText(
                      qr.label,
                      qr.note,
                      lang,
                      qr.labelTranslations,
                      qr.noteTranslations
                    );

                    return (
                      <div
                        key={qr.id}
                        className={`flex flex-col justify-between rounded-2xl border border-[#E7ECE9] bg-white p-5 ${
                          !isUsable ? "opacity-65" : ""
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <h3 className="text-base font-bold text-[#1D2422]">
                              {localizedQr.label}
                            </h3>
                            <p className="mt-0.5 text-xs text-[#5A6560]">
                              {t.owner.uses}: {qr.usedCount}
                              {qr.maxUses ? ` / ${qr.maxUses}` : ` (${t.owner.unlimited})`}
                              {qr.expiresAt
                                ? ` · ${t.owner.exp} ${new Date(qr.expiresAt).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}`
                                : ""}
                            </p>
                          </div>
                          <div className="flex shrink-0 items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleToggleOnlineQrActive(qr)}
                              className={`inline-flex min-h-[32px] cursor-pointer items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                                isUsable
                                  ? "bg-emerald-50 text-emerald-700"
                                  : isUsedUp || isExpired
                                    ? "bg-red-50 text-red-700"
                                    : "bg-stone-100 text-stone-600"
                              }`}
                            >
                              {isUsedUp
                                ? t.common.usedUp
                                : isExpired
                                  ? t.common.expired
                                  : qr.isActive
                                    ? t.common.active
                                    : t.common.paused}
                            </button>
                            <button
                              type="button"
                              aria-label={`${t.common.delete} ${localizedQr.label}`}
                              onClick={() => handleDeleteOnlineQr(qr.id)}
                              className="inline-flex min-h-[36px] min-w-[36px] cursor-pointer items-center justify-center rounded-lg border border-[#E7ECE9] text-[#5A6560] hover:border-red-300 hover:text-red-700"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </div>

                        <div className="my-4 flex flex-col items-center rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] p-3">
                          <img
                            src={`/api/online/qr?code=${encodeURIComponent(qr.code)}&format=svg`}
                            alt={`QR code for ${localizedQr.label}`}
                            className="h-44 w-auto rounded-lg bg-white"
                          />
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {qr.token && (
                            <button
                              type="button"
                              onClick={() => {
                                const url = `${window.location.origin}/o/${encodeURIComponent(qr.token!)}`;
                                navigator.clipboard?.writeText(url);
                                setCopiedQrId(qr.id);
                                setTimeout(() => setCopiedQrId(null), 2000);
                              }}
                              className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-1 whitespace-nowrap rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-xs font-semibold text-[#1D2422] hover:border-[#163A2B]"
                            >
                              {copiedQrId === qr.id ? (
                                <>
                                  <Check className="h-3.5 w-3.5 text-emerald-700" />
                                  <span>{t.common.copied}</span>
                                </>
                              ) : (
                                <span>{t.common.copy}</span>
                              )}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              downloadLabeledQrPng(
                                `/api/online/qr?code=${encodeURIComponent(qr.code)}&format=svg`,
                                `online-${qr.code.toLowerCase()}-qr.png`
                              )
                            }
                            className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E7ECE9] bg-white px-3 py-2 text-xs font-semibold text-[#1D2422] hover:border-[#163A2B]"
                          >
                            <Download className="h-3.5 w-3.5 shrink-0" />
                            <span>{t.common.downloadPng}</span>
                          </button>
                          {qr.token && isUsable && (
                            <Link
                              href={`/o/${encodeURIComponent(qr.token)}`}
                              target="_blank"
                              className="inline-flex min-h-[40px] items-center justify-center gap-1 whitespace-nowrap rounded-xl bg-[#163A2B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1E4D39]"
                            >
                              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                              <span>{t.common.open}</span>
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="font-display text-2xl font-semibold text-[#1D2422]">
                  {t.owner.tablesQrTitle}
                </h2>
                <p className="text-xs text-[#5A6560]">
                  {t.owner.tablesQrDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={openNewTableModal}
                className="inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#163A2B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E4D39] sm:w-auto"
              >
                <Plus className="h-4 w-4 shrink-0" />
                <span>{t.owner.addTable}</span>
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {tables.map((table) => (
                <div
                  key={table.id}
                  className={`flex flex-col justify-between rounded-2xl border border-[#E7ECE9] bg-white p-5 ${
                    !table.isActive ? "opacity-60" : ""
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-bold text-[#1D2422]">
                          {translateTableName(table.name, lang, table.nameTranslations)}
                        </h3>
                        <span className="rounded-md bg-[#EEF4F0] px-2 py-0.5 text-xs font-semibold text-[#163A2B]">
                          {table.code}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#5A6560]">
                        {table.seats} {t.owner.seats} · {table.orders.length}{" "}
                        {t.owner.activeOrdersCount}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleTableActive(table)}
                      className={`inline-flex min-h-[32px] cursor-pointer items-center rounded-full px-3 py-1 text-[11px] font-semibold ${
                        table.isActive
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-stone-100 text-stone-600"
                      }`}
                    >
                      {table.isActive ? t.common.active : t.common.inactive}
                    </button>
                  </div>

                  <div className="my-4 flex flex-col items-center rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] p-3">
                    <img
                      src={`/api/tables/${table.id}/qr?format=svg`}
                      alt={`QR code for ${table.name}`}
                      className="h-44 w-auto rounded-lg bg-white"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        downloadLabeledQrPng(
                          `/api/tables/${table.id}/qr?format=svg`,
                          `table-${table.code}-qr.png`
                        )
                      }
                      className="inline-flex min-h-[40px] flex-1 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E7ECE9] bg-white px-3 py-2 text-xs font-semibold text-[#1D2422] hover:border-[#163A2B]"
                    >
                      <Download className="h-3.5 w-3.5 shrink-0" />
                      <span>{t.common.downloadPng}</span>
                    </button>
                    {table.qrToken && (
                      <Link
                        href={`/t/${encodeURIComponent(table.qrToken)}`}
                        target="_blank"
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#163A2B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1E4D39]"
                      >
                        <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                        <span>{t.common.open}</span>
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Add/Edit Category Modal */}
      {categoryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#E7ECE9] pb-3">
              <h2 className="font-display text-base font-semibold text-[#1D2422] sm:text-lg">
                {editingCategory
                  ? t.owner.editCategoryModalTitle
                  : t.owner.addCategoryModalTitle}
              </h2>
              <button
                type="button"
                aria-label={t.common.close}
                onClick={() => setCategoryModalOpen(false)}
                className="inline-flex min-h-[40px] min-w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#5A6560] hover:bg-[#FAFBF9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveCategory} className="space-y-4">
              <FormLangTabs
                activeLang={categoryFormLang}
                onChange={setCategoryFormLang}
                filledMap={{
                  en: Boolean(categoryTranslations.en?.trim()),
                  zh: Boolean(categoryTranslations.zh?.trim()),
                  my: Boolean(categoryTranslations.my?.trim()),
                }}
                hint={t.owner.langTabHint}
              />

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                  {t.owner.categoryNameLabel} ({LANG_NATIVE_LABELS[categoryFormLang]})
                </label>
                <input
                  type="text"
                  value={categoryTranslations[categoryFormLang] ?? ""}
                  onChange={(e) =>
                    setCategoryTranslations({
                      ...categoryTranslations,
                      [categoryFormLang]: e.target.value,
                    })
                  }
                  placeholder={t.owner.categoryPlaceholder}
                  className="min-h-[42px] w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                />
              </div>

              {categoryError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {categoryError}
                </div>
              )}

              <button
                type="submit"
                disabled={isSavingCategory}
                className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#163A2B] py-2.5 text-sm font-semibold text-white hover:bg-[#1E4D39] disabled:opacity-60"
              >
                <Check className="h-4 w-4" />
                <span>
                  {editingCategory ? t.owner.saveCategory : t.owner.createCategory}
                </span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add/Edit Dish Modal */}
      {dishModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#E7ECE9] pb-3">
              <h2 className="font-display text-base font-semibold text-[#1D2422] sm:text-lg">
                {editingDish ? t.owner.editDishModalTitle : t.owner.addDishModalTitle}
              </h2>
              <button
                type="button"
                aria-label={t.common.close}
                onClick={() => setDishModalOpen(false)}
                className="inline-flex min-h-[40px] min-w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#5A6560] hover:bg-[#FAFBF9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDish} className="space-y-3.5">
              <FormLangTabs
                activeLang={dishFormLang}
                onChange={setDishFormLang}
                filledMap={{
                  en: Boolean(
                    dishForm.translations.en?.name?.trim() ||
                      dishForm.translations.en?.description?.trim()
                  ),
                  zh: Boolean(
                    dishForm.translations.zh?.name?.trim() ||
                      dishForm.translations.zh?.description?.trim()
                  ),
                  my: Boolean(
                    dishForm.translations.my?.name?.trim() ||
                      dishForm.translations.my?.description?.trim()
                  ),
                }}
                hint={t.owner.langTabHint}
              />

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                  {t.owner.dishNameLabel} ({LANG_NATIVE_LABELS[dishFormLang]})
                </label>
                <input
                  type="text"
                  value={dishForm.translations[dishFormLang]?.name ?? ""}
                  onChange={(e) =>
                    setDishForm({
                      ...dishForm,
                      translations: {
                        ...dishForm.translations,
                        [dishFormLang]: {
                          ...dishForm.translations[dishFormLang],
                          name: e.target.value,
                        },
                      },
                    })
                  }
                  placeholder={t.owner.dishNamePlaceholder}
                  className="min-h-[42px] w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                  {t.owner.descriptionLabel} ({LANG_NATIVE_LABELS[dishFormLang]})
                </label>
                <textarea
                  rows={2}
                  value={dishForm.translations[dishFormLang]?.description ?? ""}
                  onChange={(e) =>
                    setDishForm({
                      ...dishForm,
                      translations: {
                        ...dishForm.translations,
                        [dishFormLang]: {
                          ...dishForm.translations[dishFormLang],
                          description: e.target.value,
                        },
                      },
                    })
                  }
                  placeholder={t.owner.descriptionPlaceholder}
                  className="w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                    {t.owner.categoryLabel}
                  </label>
                  <select
                    required
                    value={dishForm.categoryId}
                    onChange={(e) =>
                      setDishForm({ ...dishForm, categoryId: e.target.value })
                    }
                    className="min-h-[42px] w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {translateCategoryName(c.name, lang, c.nameTranslations)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                    {t.owner.priceLabel}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={dishForm.priceDollars}
                    onChange={(e) =>
                      setDishForm({ ...dishForm, priceDollars: e.target.value })
                    }
                    placeholder="14.50"
                    className="min-h-[42px] w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                  {t.owner.tagsLabel}
                </label>
                <input
                  type="text"
                  value={dishForm.tags}
                  onChange={(e) =>
                    setDishForm({ ...dishForm, tags: e.target.value })
                  }
                  placeholder={t.owner.tagsPlaceholder}
                  className="min-h-[42px] w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                  {t.owner.imageUrlLabel}
                </label>
                <input
                  type="text"
                  value={dishForm.imageUrl}
                  onChange={(e) =>
                    setDishForm({ ...dishForm, imageUrl: e.target.value })
                  }
                  placeholder={t.owner.imageUrlPlaceholder}
                  className="min-h-[42px] w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                />
              </div>

              <label className="flex items-center gap-2 pt-1 text-sm text-[#1D2422]">
                <input
                  type="checkbox"
                  checked={dishForm.isAvailable}
                  onChange={(e) =>
                    setDishForm({ ...dishForm, isAvailable: e.target.checked })
                  }
                  className="h-4 w-4 accent-[#163A2B]"
                />
                <span>{t.owner.availableForOrdering}</span>
              </label>

              {dishError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {dishError}
                </div>
              )}

              <button
                type="submit"
                className="flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#163A2B] py-2.5 text-sm font-semibold text-white hover:bg-[#1E4D39]"
              >
                <Check className="h-4 w-4" />
                <span>
                  {editingDish ? t.owner.saveChanges : t.owner.createDish}
                </span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Table Modal */}
      {tableModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#E7ECE9] pb-3">
              <div className="flex min-w-0 items-center gap-2">
                <QrCode className="h-5 w-5 shrink-0 text-[#163A2B]" />
                <h2 className="font-display text-base font-semibold text-[#1D2422] sm:text-lg">
                  {t.owner.addTableModalTitle}
                </h2>
              </div>
              <button
                type="button"
                aria-label={t.common.close}
                onClick={() => setTableModalOpen(false)}
                className="inline-flex min-h-[40px] min-w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#5A6560] hover:bg-[#FAFBF9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTable} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                    {t.owner.tableCodeLabel}
                  </label>
                  <input
                    type="text"
                    required
                    value={tableForm.code}
                    onChange={(e) =>
                      setTableForm({ ...tableForm, code: e.target.value })
                    }
                    placeholder={t.owner.tableCodePlaceholder}
                    className="min-h-[42px] w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm uppercase outline-none focus:border-[#163A2B]"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                    {t.owner.seatsLabel}
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="24"
                    required
                    value={tableForm.seats}
                    onChange={(e) =>
                      setTableForm({ ...tableForm, seats: e.target.value })
                    }
                    className="min-h-[42px] w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                  />
                </div>
              </div>

              <FormLangTabs
                activeLang={tableFormLang}
                onChange={setTableFormLang}
                filledMap={{
                  en: Boolean(tableForm.nameTranslations.en?.trim()),
                  zh: Boolean(tableForm.nameTranslations.zh?.trim()),
                  my: Boolean(tableForm.nameTranslations.my?.trim()),
                }}
                hint={t.owner.langTabHint}
              />

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                  {t.owner.tableNameLabel} ({LANG_NATIVE_LABELS[tableFormLang]})
                </label>
                <input
                  type="text"
                  value={tableForm.nameTranslations[tableFormLang] ?? ""}
                  onChange={(e) =>
                    setTableForm({
                      ...tableForm,
                      nameTranslations: {
                        ...tableForm.nameTranslations,
                        [tableFormLang]: e.target.value,
                      },
                    })
                  }
                  placeholder={t.owner.tableNamePlaceholder}
                  className="min-h-[42px] w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                />
              </div>

              {tableError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {tableError}
                </div>
              )}

              <button
                type="submit"
                className="min-h-[44px] w-full cursor-pointer rounded-xl bg-[#163A2B] py-2.5 text-sm font-semibold text-white hover:bg-[#1E4D39]"
              >
                {t.owner.createTableQr}
              </button>
            </form>
          </div>
        </div>
      )}
      {/* New Labeled Online QR Modal */}
      {onlineQrModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-2 border-b border-[#E7ECE9] pb-3">
              <h2 className="font-display text-base font-semibold text-[#1D2422] sm:text-lg">
                {t.owner.issueQrModalTitle}
              </h2>
              <button
                type="button"
                aria-label={t.common.close}
                onClick={() => setOnlineQrModalOpen(false)}
                className="inline-flex min-h-[40px] min-w-[40px] shrink-0 cursor-pointer items-center justify-center rounded-lg text-[#5A6560] hover:bg-[#FAFBF9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOnlineQr} className="space-y-4">
              <FormLangTabs
                activeLang={onlineQrFormLang}
                onChange={setOnlineQrFormLang}
                filledMap={{
                  en: Boolean(
                    onlineQrForm.labelTranslations.en?.trim() ||
                      onlineQrForm.noteTranslations.en?.trim()
                  ),
                  zh: Boolean(
                    onlineQrForm.labelTranslations.zh?.trim() ||
                      onlineQrForm.noteTranslations.zh?.trim()
                  ),
                  my: Boolean(
                    onlineQrForm.labelTranslations.my?.trim() ||
                      onlineQrForm.noteTranslations.my?.trim()
                  ),
                }}
                hint={t.owner.langTabHint}
              />

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                  {t.owner.qrLabelInput} ({LANG_NATIVE_LABELS[onlineQrFormLang]})
                </label>
                <input
                  type="text"
                  value={onlineQrForm.labelTranslations[onlineQrFormLang] ?? ""}
                  onChange={(e) =>
                    setOnlineQrForm({
                      ...onlineQrForm,
                      labelTranslations: {
                        ...onlineQrForm.labelTranslations,
                        [onlineQrFormLang]: e.target.value,
                      },
                    })
                  }
                  placeholder={t.owner.qrLabelPlaceholder}
                  className="min-h-[44px] w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                  {t.owner.qrNoteLabel} ({LANG_NATIVE_LABELS[onlineQrFormLang]})
                </label>
                <input
                  type="text"
                  value={onlineQrForm.noteTranslations[onlineQrFormLang] ?? ""}
                  onChange={(e) =>
                    setOnlineQrForm({
                      ...onlineQrForm,
                      noteTranslations: {
                        ...onlineQrForm.noteTranslations,
                        [onlineQrFormLang]: e.target.value,
                      },
                    })
                  }
                  placeholder={t.owner.qrNotePlaceholder}
                  className="min-h-[42px] w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                    {t.owner.expiresAfter}
                  </label>
                  <select
                    value={onlineQrForm.expiresInMinutes}
                    onChange={(e) =>
                      setOnlineQrForm({
                        ...onlineQrForm,
                        expiresInMinutes: e.target.value,
                      })
                    }
                    className="min-h-[42px] w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                  >
                    <option value="30">{t.owner.mins30}</option>
                    <option value="120">{t.owner.hours2}</option>
                    <option value="720">{t.owner.hours12}</option>
                    <option value="1440">{t.owner.hours24}</option>
                    <option value="10080">{t.owner.days7}</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                    {t.owner.usageLimit}
                  </label>
                  <select
                    value={onlineQrForm.maxUses}
                    onChange={(e) =>
                      setOnlineQrForm({
                        ...onlineQrForm,
                        maxUses: e.target.value,
                      })
                    }
                    className="min-h-[42px] w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                  >
                    <option value="1">{t.owner.singleUse}</option>
                    <option value="5">{t.owner.fiveOrders}</option>
                    <option value="20">{t.owner.twentyOrders}</option>
                    <option value="UNLIMITED">{t.owner.unlimitedWithinExpiry}</option>
                  </select>
                </div>
              </div>

              {onlineQrError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {onlineQrError}
                </div>
              )}

              <button
                type="submit"
                className="min-h-[44px] w-full cursor-pointer rounded-xl bg-[#163A2B] py-2.5 text-sm font-semibold text-white hover:bg-[#1E4D39]"
              >
                {t.owner.createLabeledQr}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
