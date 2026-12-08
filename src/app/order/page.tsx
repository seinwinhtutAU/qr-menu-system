import { prisma } from "@/lib/db";
import { CustomerMenuClient } from "@/components/customer/CustomerMenuClient";

export const dynamic = "force-dynamic";

export default async function OnlineOrderPage() {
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
