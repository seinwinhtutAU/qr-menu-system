"use client";

import { AlertCircle, QrCode } from "lucide-react";
import { LanguageSwitcher, useLanguage } from "@/components/LanguageProvider";

export function PortalGateMessage({
  variant,
}: {
  variant:
    | "TABLE_UNAVAILABLE"
    | "ONLINE_EXPIRED"
    | "ONLINE_USED_UP"
    | "ONLINE_INACTIVE"
    | "SCAN_QR_REQUIRED";
}) {
  const { t } = useLanguage();

  let title: string = t.gates.scanQrTitle;
  let description: string = t.gates.scanQrDesc;
  let isQrIcon = true;

  if (variant === "TABLE_UNAVAILABLE") {
    title = t.gates.tableUnavailableTitle;
    description = t.gates.tableUnavailableDesc;
    isQrIcon = false;
  } else if (variant === "ONLINE_EXPIRED") {
    title = t.gates.onlineUnavailableTitle;
    description = t.gates.onlineExpiredDesc;
    isQrIcon = false;
  } else if (variant === "ONLINE_USED_UP") {
    title = t.gates.onlineUnavailableTitle;
    description = t.gates.onlineUsedUpDesc;
    isQrIcon = false;
  } else if (variant === "ONLINE_INACTIVE") {
    title = t.gates.onlineUnavailableTitle;
    description = t.gates.onlineInactiveDesc;
    isQrIcon = false;
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAFBF9] px-5 py-8 text-center">
      <div className="mb-4">
        <LanguageSwitcher compact />
      </div>
      <div className="w-full max-w-sm rounded-2xl border border-[#E7ECE9] bg-white p-7 sm:p-8">
        <div
          className={`mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full ${
            isQrIcon
              ? "bg-[#EEF4F0] text-[#163A2B]"
              : "bg-amber-50 text-[#B87D2B]"
          }`}
        >
          {isQrIcon ? (
            <QrCode className="h-6 w-6" />
          ) : (
            <AlertCircle className="h-6 w-6" />
          )}
        </div>
        <h1 className="font-display text-2xl font-semibold text-[#1D2422]">
          {title}
        </h1>
        <p className="mt-2.5 text-sm leading-relaxed text-[#5A6560]">
          {description}
        </p>
      </div>
    </main>
  );
}
