import { prisma } from "@/lib/db";
import { isOnlineQrValid } from "@/lib/format";
import { CustomerMenuClient } from "@/components/customer/CustomerMenuClient";
import { PortalGateMessage } from "@/components/PortalGateMessage";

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

  const validity = qrRecord
    ? isOnlineQrValid(qrRecord)
    : { valid: false, reason: "INACTIVE" as const };

  if (!qrRecord || !qrRecord.token || !validity.valid) {
    const variant =
      validity.reason === "EXPIRED"
        ? "ONLINE_EXPIRED"
        : validity.reason === "USED_UP"
          ? "ONLINE_USED_UP"
          : "ONLINE_INACTIVE";

    return <PortalGateMessage variant={variant} />;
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
      onlineLabelTranslations={qrRecord.labelTranslations}
      initialCategories={categories.map((cat) => ({
        id: cat.id,
        name: cat.name,
        nameTranslations: cat.nameTranslations,
        items: cat.items.map((item) => ({
          id: item.id,
          categoryId: item.categoryId,
          name: item.name,
          description: item.description,
          translations: item.translations,
          priceCents: item.priceCents,
          imageUrl: item.imageUrl,
          tags: item.tags,
          isAvailable: item.isAvailable,
        })),
      }))}
    />
  );
}
