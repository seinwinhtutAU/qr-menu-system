import Link from "next/link";
import { QrCode, ClipboardList, Store, ArrowRight, ShoppingBag } from "lucide-react";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  let tables: { id: string; code: string; name: string }[] = [];
  try {
    tables = await prisma.restaurantTable.findMany({
      where: { isActive: true },
      orderBy: { code: "asc" },
      take: 6,
      select: { id: true, code: true, name: true },
    });
  } catch {
    // Database might not be pushed yet during initial build
  }

  return (
    <main className="min-h-screen bg-[#FAFBF9] px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-12 flex flex-col gap-4 border-b border-[#E7ECE9] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-4xl font-semibold tracking-tight text-[#1D2422] sm:text-5xl">
              QR Menu &amp; Table Ordering
            </h1>
            <p className="mt-2 max-w-xl text-base text-[#5A6560]">
              A unified dining system connecting table-side QR ordering for guests, live kitchen &amp; receipt checkout for staff, and menu management for owners.
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#163A2B] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1E4D39]"
          >
            <span>Staff &amp; Owner Sign In</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </header>

        <section className="grid gap-6 md:grid-cols-3">
          {/* Customer Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E7ECE9] bg-white p-6">
            <div>
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF4F0] text-[#163A2B]">
                <QrCode className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-[#1D2422]">Customer Menu</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5A6560]">
                No sign-in required. Guests scan a table QR code to browse dishes, add notes, place orders, and track live preparation status.
              </p>
              <div className="mt-5">
                <p className="mb-2 text-xs font-medium text-[#5A6560]">
                  Jump to a demo table:
                </p>
                <div className="flex flex-wrap gap-2">
                  {(tables.length > 0
                    ? tables
                    : [
                        { id: "1", code: "T1", name: "Table 1" },
                        { id: "2", code: "T2", name: "Table 2" },
                        { id: "3", code: "T3", name: "Table 3" },
                      ]
                  ).map((table) => (
                    <Link
                      key={table.id}
                      href={`/menu/${table.code}`}
                      className="rounded-lg border border-[#E7ECE9] bg-[#FAFBF9] px-3 py-1.5 text-xs font-medium text-[#163A2B] transition hover:border-[#163A2B] hover:bg-[#EEF4F0]"
                    >
                      {table.name} ({table.code})
                    </Link>
                  ))}
                </div>
              </div>
            </div>
            <div className="mt-6 flex flex-col gap-2.5">
              <Link
                href="/order"
                className="inline-flex items-center justify-between rounded-xl bg-[#163A2B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1E4D39]"
              >
                <span className="inline-flex items-center gap-2">
                  <ShoppingBag className="h-4 w-4" />
                  <span>Order Online (Pickup / Delivery)</span>
                </span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/menu/T1"
                className="inline-flex items-center justify-between rounded-xl border border-[#E7ECE9] px-4 py-2.5 text-sm font-medium text-[#1D2422] transition hover:border-[#163A2B] hover:text-[#163A2B]"
              >
                <span>Open Table 1 Menu</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Staff Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E7ECE9] bg-white p-6">
            <div>
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#FDF6EB] text-[#B87D2B]">
                <ClipboardList className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-[#1D2422]">Staff Workbench</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5A6560]">
                Receive incoming table orders in real time, advance kitchen status, settle tables after dining, and print thermal receipts.
              </p>
              <div className="mt-5 rounded-xl bg-[#FAFBF9] p-3 text-xs text-[#5A6560]">
                <p className="font-medium text-[#1D2422]">Demo Staff Account</p>
                <p className="mt-0.5">Username: <code className="text-[#163A2B]">staff</code> · Password: <code className="text-[#163A2B]">staff123</code></p>
              </div>
            </div>
            <Link
              href="/staff"
              className="mt-6 inline-flex items-center justify-between rounded-xl bg-[#163A2B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1E4D39]"
            >
              <span>Open Staff Portal</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Owner Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E7ECE9] bg-white p-6">
            <div>
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF4F0] text-[#163A2B]">
                <Store className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-[#1D2422]">Owner Console</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5A6560]">
                Manage menu categories, create or edit dishes, toggle sold-out availability, and generate printable per-table QR codes.
              </p>
              <div className="mt-5 rounded-xl bg-[#FAFBF9] p-3 text-xs text-[#5A6560]">
                <p className="font-medium text-[#1D2422]">Demo Owner Account</p>
                <p className="mt-0.5">Username: <code className="text-[#163A2B]">owner</code> · Password: <code className="text-[#163A2B]">owner123</code></p>
              </div>
            </div>
            <Link
              href="/owner"
              className="mt-6 inline-flex items-center justify-between rounded-xl bg-[#163A2B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1E4D39]"
            >
              <span>Open Owner Console</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
