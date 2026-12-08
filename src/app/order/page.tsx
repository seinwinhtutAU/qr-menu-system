import { QrCode } from "lucide-react";

export const dynamic = "force-dynamic";

export default function OnlineOrderGatePage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAFBF9] px-6 text-center">
      <div className="max-w-sm rounded-2xl border border-[#E7ECE9] bg-white p-8">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-[#EEF4F0] text-[#163A2B]">
          <QrCode className="h-6 w-6" />
        </div>
        <h1 className="font-display text-2xl font-semibold text-[#1D2422]">
          Scan QR to Order Online
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[#5A6560]">
          Online ordering requires an active QR code from the restaurant. Please scan the latest QR code provided by our team.
        </p>
      </div>
    </main>
  );
}
