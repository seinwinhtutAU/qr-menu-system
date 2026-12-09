"use client";

import Link from "next/link";
import { QrCode, ClipboardList, Store, ArrowRight, ShieldCheck } from "lucide-react";
import { LanguageSwitcher, useLanguage } from "@/components/LanguageProvider";

export function HomePortalClient() {
  const { t } = useLanguage();

  return (
    <main className="min-h-screen bg-[#FAFBF9] px-4 py-8 sm:px-8 sm:py-12">
      <div className="mx-auto max-w-5xl">
        <div className="mb-6 flex justify-end">
          <LanguageSwitcher />
        </div>

        <header className="mb-10 flex flex-col gap-5 border-b border-[#E7ECE9] pb-8 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
          <div className="min-w-0">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-[#1D2422] sm:text-5xl">
              {t.home.title}
            </h1>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#5A6560] sm:text-base">
              {t.home.subtitle}
            </p>
          </div>
          <Link
            href="/login"
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#163A2B] px-5 py-3 text-sm font-medium text-white transition hover:bg-[#1E4D39]"
          >
            <span>{t.common.teamSignIn}</span>
            <ArrowRight className="h-4 w-4 shrink-0" />
          </Link>
        </header>

        <section className="grid gap-6 md:grid-cols-3">
          {/* Guest Dining Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E7ECE9] bg-white p-6">
            <div>
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF4F0] text-[#163A2B]">
                <QrCode className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-[#1D2422]">
                {t.home.guestTitle}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5A6560]">
                {t.home.guestDesc}
              </p>
            </div>
            <div className="mt-6 flex items-center gap-2 rounded-xl bg-[#FAFBF9] px-3.5 py-2.5 text-xs font-medium text-[#5A6560]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#163A2B]" />
              <span>{t.home.sessionIsolated}</span>
            </div>
          </div>

          {/* Staff Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E7ECE9] bg-white p-6">
            <div>
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#FDF6EB] text-[#B87D2B]">
                <ClipboardList className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-[#1D2422]">
                {t.home.staffTitle}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5A6560]">
                {t.home.staffDesc}
              </p>
            </div>
            <Link
              href="/staff"
              className="mt-6 inline-flex min-h-[44px] items-center justify-between gap-2 rounded-xl bg-[#163A2B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1E4D39]"
            >
              <span>{t.home.openStaffPortal}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          </div>

          {/* Owner Card */}
          <div className="flex flex-col justify-between rounded-2xl border border-[#E7ECE9] bg-white p-6">
            <div>
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-[#EEF4F0] text-[#163A2B]">
                <Store className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold text-[#1D2422]">
                {t.home.ownerTitle}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#5A6560]">
                {t.home.ownerDesc}
              </p>
            </div>
            <Link
              href="/owner"
              className="mt-6 inline-flex min-h-[44px] items-center justify-between gap-2 rounded-xl bg-[#163A2B] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#1E4D39]"
            >
              <span>{t.home.openOwnerConsole}</span>
              <ArrowRight className="h-4 w-4 shrink-0" />
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
