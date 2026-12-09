import Link from "next/link";
import { QrCode, ClipboardList, Store, ArrowRight, ShieldCheck } from "lucide-react";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#FAFBF9] px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-12 flex flex-col gap-4 border-b border-[#E7ECE9] pb-8 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="font-display text-4xl font-semibold tracking-tight text-[#1D2422] sm:text-5xl">
              Restaurant Ordering Portal
            </h1>
            <p className="mt-2 max-w-xl text-base text-[#5A6560]">
              Table-side QR dining, temporary online ordering codes, live kitchen dispatch, and receipt management.
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#163A2B] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1E4D39]"
          >
            <span>Team Sign In</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </header>

        <section className="grid gap-6 md:grid-cols-3">
          {/* Guest Dining Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E7ECE9] bg-white p-6">
            <div>
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF4F0] text-[#163A2B]">
                <QrCode className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-[#1D2422]">Guest Ordering</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5A6560]">
                Dine-in guests scan the permanent QR code on their table. Online pickup and delivery orders use a time-limited QR code shared by the restaurant.
              </p>
            </div>
            <div className="mt-6 flex items-center gap-2 rounded-xl bg-[#FAFBF9] px-3.5 py-2.5 text-xs font-medium text-[#5A6560]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#163A2B]" />
              <span>Session-isolated per dining party</span>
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
                Receive table and online orders in real time, advance kitchen status, settle bills, and print thermal receipts.
              </p>
            </div>
            <Link
              href="/staff"
              className="mt-6 inline-flex min-h-[44px] items-center justify-between rounded-xl bg-[#163A2B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1E4D39]"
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
                Manage menu categories and dishes, generate permanent table QR codes, and issue expiring or single-use online ordering QR codes.
              </p>
            </div>
            <Link
              href="/owner"
              className="mt-6 inline-flex min-h-[44px] items-center justify-between rounded-xl bg-[#163A2B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1E4D39]"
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
