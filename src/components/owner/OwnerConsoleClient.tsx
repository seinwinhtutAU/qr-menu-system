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
  priceCents: number;
  imageUrl: string | null;
  tags: string;
  isAvailable: boolean;
}

interface CategoryData {
  id: string;
  name: string;
  sortOrder: number;
  items: MenuItemData[];
}

interface TableData {
  id: string;
  code: string;
  name: string;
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
  note: string;
  isActive: boolean;
  expiresAt?: string | null;
  maxUses?: number | null;
  usedCount: number;
  createdAt: string;
}

export function OwnerConsoleClient({ user }: { user: OwnerUser }) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"MENU" | "TABLES">("MENU");
  const [categories, setCategories] = useState<CategoryData[]>([]);
  const [tables, setTables] = useState<TableData[]>([]);
  const [todayRevenueCents, setTodayRevenueCents] = useState(0);
  const [openOrdersCount, setOpenOrdersCount] = useState(0);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("ALL");

  // Category modal/input
  const [newCategoryName, setNewCategoryName] = useState("");
  const [isAddingCategory, setIsAddingCategory] = useState(false);

  // Dish modal
  const [dishModalOpen, setDishModalOpen] = useState(false);
  const [editingDish, setEditingDish] = useState<MenuItemData | null>(null);
  const [dishForm, setDishForm] = useState({
    name: "",
    categoryId: "",
    priceDollars: "",
    description: "",
    tags: "",
    imageUrl: "",
    isAvailable: true,
  });

  // Table modal
  const [tableModalOpen, setTableModalOpen] = useState(false);
  const [tableForm, setTableForm] = useState({
    code: "",
    name: "",
    seats: "4",
  });
  const [tableError, setTableError] = useState("");
  const [onlineQrCodes, setOnlineQrCodes] = useState<OnlineQrData[]>([]);
  const [onlineQrModalOpen, setOnlineQrModalOpen] = useState(false);
  const [onlineQrForm, setOnlineQrForm] = useState({
    label: "",
    note: "",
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
    const res = await fetch("/api/online-qr", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        label: onlineQrForm.label,
        note: onlineQrForm.note,
        expiresInMinutes: Number(onlineQrForm.expiresInMinutes) || 120,
        maxUses: onlineQrForm.maxUses === "UNLIMITED" ? null : Number(onlineQrForm.maxUses),
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setOnlineQrError(data.error || "Failed to create online QR code");
      return;
    }
    setOnlineQrModalOpen(false);
    setOnlineQrForm({ label: "", note: "", expiresInMinutes: "120", maxUses: "1" });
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
        cat.items.map((item) => ({ ...item, categoryName: cat.name }))
      ),
    [categories]
  );

  const visibleItems = useMemo(() => {
    if (selectedCategoryId === "ALL") return allItems;
    return allItems.filter((item) => item.categoryId === selectedCategoryId);
  }, [allItems, selectedCategoryId]);

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    setIsAddingCategory(true);
    const res = await fetch("/api/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: newCategoryName.trim(),
        sortOrder: categories.length + 1,
      }),
    });
    if (res.ok) {
      setNewCategoryName("");
      await fetchAll();
    }
    setIsAddingCategory(false);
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
    setDishForm({
      name: "",
      categoryId: categories[0]?.id ?? "",
      priceDollars: "",
      description: "",
      tags: "",
      imageUrl: "",
      isAvailable: true,
    });
    setDishModalOpen(true);
  }

  function openEditDishModal(item: MenuItemData) {
    setEditingDish(item);
    setDishForm({
      name: item.name,
      categoryId: item.categoryId,
      priceDollars: (item.priceCents / 100).toFixed(2),
      description: item.description,
      tags: item.tags,
      imageUrl: item.imageUrl ?? "",
      isAvailable: item.isAvailable,
    });
    setDishModalOpen(true);
  }

  async function handleSaveDish(e: React.FormEvent) {
    e.preventDefault();
    const priceCents = Math.round(parseFloat(dishForm.priceDollars) * 100);
    if (!Number.isFinite(priceCents) || priceCents < 0) return;

    const payload = {
      name: dishForm.name.trim(),
      categoryId: dishForm.categoryId,
      priceCents,
      description: dishForm.description.trim(),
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

  async function handleCreateTable(e: React.FormEvent) {
    e.preventDefault();
    setTableError("");
    const res = await fetch("/api/tables", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: tableForm.code.trim().toUpperCase(),
        name: tableForm.name.trim(),
        seats: Number(tableForm.seats) || 4,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setTableError(data.error || "Could not create table");
      return;
    }
    setTableModalOpen(false);
    setTableForm({ code: "", name: "", seats: "4" });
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
            <div className="min-w-0">
              <h1 className="font-display truncate text-lg font-semibold text-[#1D2422] sm:text-xl">
                Owner Console
              </h1>
              <p className="truncate text-xs text-[#5A6560]">
                Signed in as {user.name}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/staff"
              className="inline-flex min-h-[40px] items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-xs font-medium text-[#1D2422] hover:border-[#163A2B]"
            >
              <ClipboardList className="h-3.5 w-3.5 shrink-0 text-[#163A2B]" />
              <span className="sm:hidden">Staff</span>
              <span className="hidden sm:inline">Staff Workbench</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-[#E7ECE9] bg-white px-3 py-2 text-xs font-medium text-[#5A6560] hover:text-red-700"
            >
              <LogOut className="h-3.5 w-3.5 shrink-0" />
              <span>Sign Out</span>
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
            Menu Management ({allItems.length})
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
            Tables &amp; QR Codes ({tables.length})
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {/* Lightweight KPI Strip */}
        <div className="mb-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl border border-[#E7ECE9] bg-white p-4">
            <p className="text-xs font-medium text-[#5A6560]">Total Settled Revenue</p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-[#163A2B]">
              {formatCents(todayRevenueCents)}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E7ECE9] bg-white p-4">
            <p className="text-xs font-medium text-[#5A6560]">Open Table Orders</p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-[#1D2422]">
              {openOrdersCount}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E7ECE9] bg-white p-4">
            <p className="text-xs font-medium text-[#5A6560]">Menu Dishes</p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-[#1D2422]">
              {allItems.length}
            </p>
          </div>
          <div className="rounded-2xl border border-[#E7ECE9] bg-white p-4">
            <p className="text-xs font-medium text-[#5A6560]">Active Tables</p>
            <p className="tabular-nums mt-1 text-2xl font-bold text-[#1D2422]">
              {tables.filter((t) => t.isActive).length}
            </p>
          </div>
        </div>

        {activeTab === "MENU" ? (
          <div className="grid gap-6 lg:grid-cols-4">
            {/* Categories Sidebar */}
            <aside className="space-y-4 rounded-2xl border border-[#E7ECE9] bg-white p-4 lg:col-span-1">
              <h2 className="text-sm font-semibold text-[#1D2422]">Categories</h2>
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
                  <span>All Categories</span>
                  <span>{allItems.length}</span>
                </button>
                {categories.map((cat) => (
                  <div
                    key={cat.id}
                    className={`flex min-h-[40px] items-center justify-between rounded-xl px-3 py-1.5 text-xs font-semibold ${
                      selectedCategoryId === cat.id
                        ? "bg-[#163A2B] text-white"
                        : "text-[#5A6560] hover:bg-[#FAFBF9]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedCategoryId(cat.id)}
                      className="min-h-[32px] flex-1 cursor-pointer text-left"
                    >
                      {cat.name} ({cat.items.length})
                    </button>
                    {cat.items.length === 0 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteCategory(cat.id)}
                        title="Delete empty category"
                        className="ml-2 inline-flex min-h-[32px] min-w-[32px] cursor-pointer items-center justify-center opacity-70 hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddCategory} className="border-t border-[#E7ECE9] pt-3">
                <label className="mb-1.5 block text-xs font-medium text-[#5A6560]">
                  New Category
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    placeholder="e.g., Specials"
                    className="min-h-[40px] min-w-0 flex-1 rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-xs outline-none focus:border-[#163A2B]"
                  />
                  <button
                    type="submit"
                    disabled={isAddingCategory}
                    className="min-h-[40px] shrink-0 cursor-pointer rounded-xl bg-[#163A2B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E4D39]"
                  >
                    Add
                  </button>
                </div>
              </form>
            </aside>

            {/* Dish List */}
            <section className="lg:col-span-3">
              <div className="mb-4 flex items-center justify-between gap-3">
                <h2 className="font-display text-2xl font-semibold text-[#1D2422]">
                  Menu Items
                </h2>
                <button
                  type="button"
                  onClick={openNewDishModal}
                  className="inline-flex min-h-[40px] shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#163A2B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E4D39]"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Dish</span>
                </button>
              </div>

              <div className="divide-y divide-[#E7ECE9] overflow-hidden rounded-2xl border border-[#E7ECE9] bg-white">
                {visibleItems.length === 0 ? (
                  <div className="p-10 text-center text-sm text-[#5A6560]">
                    No dishes in this category yet.
                  </div>
                ) : (
                  visibleItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-3 sm:items-center sm:gap-3.5">
                        {item.imageUrl && (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="h-14 w-14 shrink-0 rounded-xl border border-[#E7ECE9] object-cover"
                          />
                        )}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-semibold leading-snug text-[#1D2422]">
                              {item.name}
                            </h3>
                            <span className="tabular-nums shrink-0 text-sm font-bold text-[#163A2B] sm:hidden">
                              {formatCents(item.priceCents)}
                            </span>
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-1.5">
                            <span className="rounded-md border border-[#E7ECE9] bg-[#FAFBF9] px-2 py-0.5 text-[11px] font-medium text-[#5A6560]">
                              {item.categoryName}
                            </span>
                            {!item.isAvailable && (
                              <span className="rounded-md bg-stone-200 px-2 py-0.5 text-[11px] font-semibold text-stone-700">
                                Sold Out
                              </span>
                            )}
                          </div>
                          {item.description && (
                            <p className="mt-1 line-clamp-1 text-xs text-[#5A6560]">
                              {item.description}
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
                          {item.isAvailable ? "In Stock" : "Sold Out"}
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditDishModal(item)}
                          aria-label={`Edit ${item.name}`}
                          className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-lg border border-[#E7ECE9] text-[#5A6560] hover:border-[#163A2B] hover:text-[#163A2B]"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteDish(item.id)}
                          aria-label={`Delete ${item.name}`}
                          className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-lg border border-[#E7ECE9] text-[#5A6560] hover:border-red-300 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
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
                    Temporary Online QR Codes
                  </h2>
                  <p className="text-xs text-[#5A6560]">
                    Issue time-limited or single-use QR codes for online pickup &amp; delivery orders
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setOnlineQrError("");
                    setOnlineQrModalOpen(true);
                  }}
                  className="inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#163A2B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E4D39] sm:w-auto"
                >
                  <Plus className="h-4 w-4" />
                  <span>Issue Online QR</span>
                </button>
              </div>

              {onlineQrCodes.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[#E7ECE9] bg-white p-6 text-center text-xs text-[#5A6560]">
                  No temporary Online QR codes issued yet. Click &ldquo;Issue Online QR&rdquo; to generate a time-limited or single-use code.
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

                    return (
                      <div
                        key={qr.id}
                        className={`flex flex-col justify-between rounded-2xl border border-[#E7ECE9] bg-white p-5 ${
                          !isUsable ? "opacity-65" : ""
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <h3 className="text-base font-bold text-[#1D2422]">
                              {qr.label}
                            </h3>
                            <p className="mt-0.5 text-xs text-[#5A6560]">
                              Uses: {qr.usedCount}
                              {qr.maxUses ? ` / ${qr.maxUses}` : " (unlimited)"}
                              {qr.expiresAt
                                ? ` · Exp ${new Date(qr.expiresAt).toLocaleTimeString([], {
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
                                ? "Used Up"
                                : isExpired
                                  ? "Expired"
                                  : qr.isActive
                                    ? "Active"
                                    : "Paused"}
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${qr.label}`}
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
                            alt={`QR code for ${qr.label}`}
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
                                  <span>Copied</span>
                                </>
                              ) : (
                                <span>Copy</span>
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
                            <Download className="h-3.5 w-3.5" />
                            <span>Download PNG</span>
                          </button>
                          {qr.token && isUsable && (
                            <Link
                              href={`/o/${encodeURIComponent(qr.token)}`}
                              target="_blank"
                              className="inline-flex min-h-[40px] items-center justify-center gap-1 whitespace-nowrap rounded-xl bg-[#163A2B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1E4D39]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              <span>Open</span>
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
                  Dining Tables &amp; QR Codes
                </h2>
                <p className="text-xs text-[#5A6560]">
                  Download or open each table&apos;s permanent QR ordering link
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTableModalOpen(true)}
                className="inline-flex min-h-[44px] w-full shrink-0 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#163A2B] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E4D39] sm:w-auto"
              >
                <Plus className="h-4 w-4" />
                <span>Add Table</span>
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
                          {table.name}
                        </h3>
                        <span className="rounded-md bg-[#EEF4F0] px-2 py-0.5 text-xs font-semibold text-[#163A2B]">
                          {table.code}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-[#5A6560]">
                        {table.seats} seats · {table.orders.length} active order(s)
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
                      {table.isActive ? "Active" : "Inactive"}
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
                      <Download className="h-3.5 w-3.5" />
                      <span>Download PNG</span>
                    </button>
                    {table.qrToken && (
                      <Link
                        href={`/t/${encodeURIComponent(table.qrToken)}`}
                        target="_blank"
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#163A2B] px-3 py-2 text-xs font-semibold text-white hover:bg-[#1E4D39]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Open</span>
                      </Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Add/Edit Dish Modal */}
      {dishModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6">
            <div className="mb-4 flex items-center justify-between border-b border-[#E7ECE9] pb-3">
              <h2 className="font-display text-xl font-semibold text-[#1D2422]">
                {editingDish ? "Edit Dish" : "Add New Dish"}
              </h2>
              <button
                type="button"
                aria-label="Close dish modal"
                onClick={() => setDishModalOpen(false)}
                className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-lg text-[#5A6560] hover:bg-[#FAFBF9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveDish} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                  Dish Name
                </label>
                <input
                  type="text"
                  required
                  value={dishForm.name}
                  onChange={(e) =>
                    setDishForm({ ...dishForm, name: e.target.value })
                  }
                  placeholder="e.g., Truffle Mushroom Pasta"
                  className="w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                    Category
                  </label>
                  <select
                    required
                    value={dishForm.categoryId}
                    onChange={(e) =>
                      setDishForm({ ...dishForm, categoryId: e.target.value })
                    }
                    className="w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                    Price ($)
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
                    className="w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={dishForm.description}
                  onChange={(e) =>
                    setDishForm({ ...dishForm, description: e.target.value })
                  }
                  placeholder="Ingredients, preparation, or flavor notes..."
                  className="w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={dishForm.tags}
                  onChange={(e) =>
                    setDishForm({ ...dishForm, tags: e.target.value })
                  }
                  placeholder="Popular, Spicy, Vegan"
                  className="w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                  Image URL (Optional)
                </label>
                <input
                  type="text"
                  value={dishForm.imageUrl}
                  onChange={(e) =>
                    setDishForm({ ...dishForm, imageUrl: e.target.value })
                  }
                  placeholder="/images/menu/truffle-fries.png or https://..."
                  className="w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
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
                <span>Available for ordering</span>
              </label>

              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#163A2B] py-2.5 text-sm font-semibold text-white hover:bg-[#1E4D39]"
              >
                <Check className="h-4 w-4" />
                <span>{editingDish ? "Save Changes" : "Create Dish"}</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Add Table Modal */}
      {tableModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6">
            <div className="mb-4 flex items-center justify-between border-b border-[#E7ECE9] pb-3">
              <div className="flex items-center gap-2">
                <QrCode className="h-5 w-5 text-[#163A2B]" />
                <h2 className="font-display text-xl font-semibold text-[#1D2422]">
                  Add Dining Table
                </h2>
              </div>
              <button
                type="button"
                aria-label="Close table modal"
                onClick={() => setTableModalOpen(false)}
                className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-lg text-[#5A6560] hover:bg-[#FAFBF9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateTable} className="space-y-3.5">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                  Table Code (URL slug)
                </label>
                <input
                  type="text"
                  required
                  value={tableForm.code}
                  onChange={(e) =>
                    setTableForm({ ...tableForm, code: e.target.value })
                  }
                  placeholder="e.g., T7"
                  className="w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm uppercase outline-none focus:border-[#163A2B]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                  Display Name
                </label>
                <input
                  type="text"
                  required
                  value={tableForm.name}
                  onChange={(e) =>
                    setTableForm({ ...tableForm, name: e.target.value })
                  }
                  placeholder="e.g., Table 7"
                  className="w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                  Seats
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
                  className="w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                />
              </div>

              {tableError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {tableError}
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-[#163A2B] py-2.5 text-sm font-semibold text-white hover:bg-[#1E4D39]"
              >
                Create Table &amp; QR Code
              </button>
            </form>
          </div>
        </div>
      )}
      {/* New Labeled Online QR Modal */}
      {onlineQrModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-2xl bg-white p-5 shadow-xl sm:p-6">
            <div className="mb-4 flex items-center justify-between border-b border-[#E7ECE9] pb-3">
              <h2 className="font-display text-xl font-semibold text-[#1D2422]">
                Issue Online QR
              </h2>
              <button
                type="button"
                aria-label="Close online QR modal"
                onClick={() => setOnlineQrModalOpen(false)}
                className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-lg text-[#5A6560] hover:bg-[#FAFBF9]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleCreateOnlineQr} className="space-y-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                  Label (Printed on QR) *
                </label>
                <input
                  type="text"
                  required
                  value={onlineQrForm.label}
                  onChange={(e) =>
                    setOnlineQrForm({ ...onlineQrForm, label: e.target.value })
                  }
                  placeholder="e.g., Customer Order, VIP Takeout"
                  className="min-h-[44px] w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                    Expires After
                  </label>
                  <select
                    value={onlineQrForm.expiresInMinutes}
                    onChange={(e) =>
                      setOnlineQrForm({
                        ...onlineQrForm,
                        expiresInMinutes: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                  >
                    <option value="30">30 minutes</option>
                    <option value="120">2 hours</option>
                    <option value="720">12 hours</option>
                    <option value="1440">24 hours</option>
                    <option value="10080">7 days</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                    Usage Limit
                  </label>
                  <select
                    value={onlineQrForm.maxUses}
                    onChange={(e) =>
                      setOnlineQrForm({
                        ...onlineQrForm,
                        maxUses: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                  >
                    <option value="1">Single-use (1 order)</option>
                    <option value="5">5 orders</option>
                    <option value="20">20 orders</option>
                    <option value="UNLIMITED">Unlimited (until expiry)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[#1D2422]">
                  Subtitle / Note on QR (Optional)
                </label>
                <input
                  type="text"
                  value={onlineQrForm.note}
                  onChange={(e) =>
                    setOnlineQrForm({ ...onlineQrForm, note: e.target.value })
                  }
                  placeholder="e.g., Scan for Pickup & Free Delivery"
                  className="w-full rounded-xl border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-2 text-sm outline-none focus:border-[#163A2B]"
                />
              </div>

              {onlineQrError && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {onlineQrError}
                </div>
              )}

              <button
                type="submit"
                className="w-full cursor-pointer rounded-xl bg-[#163A2B] py-2.5 text-sm font-semibold text-white hover:bg-[#1E4D39]"
              >
                Create Labeled Online QR
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
