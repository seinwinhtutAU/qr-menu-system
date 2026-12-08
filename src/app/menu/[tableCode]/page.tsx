import Link from "next/link";
import { prisma } from "@/lib/db";
import { CustomerMenuClient } from "@/components/customer/CustomerMenuClient";
import { AlertCircle } from "lucide-react";

export const dynamic = "force-dynamic";

export default async function CustomerMenuPage({
  params,
}: {
  params: Promise<{ tableCode: string }>;
}) {
  const { tableCode } = await params;
  const normalizedCode = decodeURIComponent(tableCode).trim().toUpperCase();

  const table = await prisma.restaurantTable.findUnique({
    where: { code: normalizedCode },
  });

  if (!table || !table.isActive) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#FAFBF9] px-6 text-center">
        <div className="max-w-sm rounded-2xl border border-[#E7ECE9] bg-white p-8">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-[#B87D2B]">
            <AlertCircle className="h-6 w-6" />
          </div>
          <h1 className="font-display text-2xl font-semibold text-[#1D2422]">
            Table Not Available
          </h1>
          <p className="mt-2 text-sm text-[#5A6560]">
            We couldn&apos;t find an active table for code{" "}
            <span className="font-semibold text-[#1D2422]">{normalizedCode}</span>.
            Please ask a staff member for assistance.
          </p>
          <Link
            href="/"
            className="mt-6 inline-block rounded-xl bg-[#163A2B] px-5 py-2.5 text-sm font-medium text-white"
          >
            Back to Home
          </Link>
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
      table={{
        id: table.id,
        code: table.code,
        name: table.name,
        seats: table.seats,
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
