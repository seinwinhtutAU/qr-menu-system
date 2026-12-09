import { prisma } from "@/lib/db";
import { CustomerMenuClient } from "@/components/customer/CustomerMenuClient";
import { PortalGateMessage } from "@/components/PortalGateMessage";

export const dynamic = "force-dynamic";

export default async function TableTokenMenuPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const cleanToken = decodeURIComponent(token).trim();

  const table = cleanToken
    ? await prisma.restaurantTable.findUnique({
        where: { qrToken: cleanToken },
      })
    : null;

  if (!table || !table.isActive || !table.qrToken) {
    return <PortalGateMessage variant="TABLE_UNAVAILABLE" />;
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
      mode="DINE_IN"
      table={{
        name: table.name,
        nameTranslations: table.nameTranslations,
        seats: table.seats,
        qrToken: table.qrToken,
      }}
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
