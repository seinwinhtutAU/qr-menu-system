import { prisma } from "@/lib/db";
import { isOnlineQrValid } from "@/lib/format";
import { CustomerMenuClient } from "@/components/customer/CustomerMenuClient";
import { AlertCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function OnlineTokenOrderPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const cleanToken = decodeURIComponent(token).trim();

  const qrRecord = cleanToken
    ? await prisma.onlineQrCode.findUnique({
        where: { token: cleanToken },
      })
    : null;

  const validity = qrRecord ? isOnlineQrValid(qrRecord) : { valid: false, reason: "INACTIVE" as const };

  if (!qrRecord || !qrRecord.token || !validity.valid) {
    const message =
      validity.reason === "EXPIRED"
        ? "This online ordering QR code has expired. Please request a new one from the restaurant."
        : validity.reason === "USED_UP"
          ? "This online ordering QR code has already been used. Please request a new one from the restaurant."
          : "This online ordering link is no longer active. Please contact the restaurant for a valid QR code.";

    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAFBF9] px-6 text-center">
        <div className="max-w-sm rounded-2xl border border-[#E7ECE9] bg-white p-8">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-[#B87D2B]">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-[#1D2422]">
            Ordering Link Unavailable
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5A6560]">
            {message}
          </p>
        </div>
      </main>
    );
  }

  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    include: {
      items: {
        orderBy: [{ createdAt: "asc" }],
      },
    },
  });

  return (
    <CustomerMenuClient
      mode="ONLINE"
      onlineQrToken={qrRecord.token}
      onlineLabel={qrRecord.label}
      initialCategories={categories.map((cat) => ({
        id: cat.id,
        name: cat.name,
        items: cat.items.map((item) => ({
          id: item.id,
          categoryId: item.categoryId,
          name: item.name,
          description: item.description,
          priceCents: item.priceCents,
          imageUrl: item.imageUrl,
          tags: item.tags,
          isAvailable: item.isAvailable,
        })),
      }))}
    />
  );
}
