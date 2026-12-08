import { prisma } from "@/lib/db";
import { CustomerMenuClient } from "@/components/customer/CustomerMenuClient";
import { AlertCircle } from "lucide-react";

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
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAFBF9] px-6 text-center">
        <div className="max-w-sm rounded-2xl border border-[#E7ECE9] bg-white p-8">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-[#B87D2B]">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-[#1D2422]">
            Table Unavailable
          </h1>
          <p className="mt-2 text-sm text-[#5A6560]">
            This table QR code is currently inactive. Please ask a staff member for assistance.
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
      mode="DINE_IN"
      table={{
        name: table.name,
        seats: table.seats,
        qrToken: table.qrToken,
      }}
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
