import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import {
  buildOrderItemTranslationsSnapshot,
  getSeededCategoryTranslations,
  getSeededDishTranslations,
  getSeededTableTranslations,
} from "../src/lib/i18n";

const prisma = new PrismaClient();

async function main() {
  const ownerPassword = await bcrypt.hash("owner123", 10);
  const staffPassword = await bcrypt.hash("staff123", 10);

  await prisma.user.upsert({
    where: { username: "owner" },
    update: {},
    create: {
      username: "owner",
      passwordHash: ownerPassword,
      name: "Alex Morgan (Owner)",
      role: "OWNER",
    },
  });

  await prisma.user.upsert({
    where: { username: "staff" },
    update: {},
    create: {
      username: "staff",
      passwordHash: staffPassword,
      name: "Jamie Chen (Staff)",
      role: "STAFF",
    },
  });

  const tables = [
    { code: "T1", name: "Table 1", seats: 2 },
    { code: "T2", name: "Table 2", seats: 4 },
    { code: "T3", name: "Table 3", seats: 4 },
    { code: "T4", name: "Table 4", seats: 6 },
    { code: "T5", name: "Patio 1", seats: 4 },
    { code: "T6", name: "Counter 1", seats: 2 },
  ];

  for (const table of tables) {
    const nameTranslations = getSeededTableTranslations(table.name);
    await prisma.restaurantTable.upsert({
      where: { code: table.code },
      update: { nameTranslations },
      create: { ...table, nameTranslations },
    });
  }

  const existingCategories = await prisma.category.count();
  if (existingCategories === 0) {
    const starters = await prisma.category.create({
      data: { name: "Starters", sortOrder: 1 },
    });
    const mains = await prisma.category.create({
      data: { name: "Mains", sortOrder: 2 },
    });
    const drinks = await prisma.category.create({
      data: { name: "Drinks", sortOrder: 3 },
    });
    const desserts = await prisma.category.create({
      data: { name: "Desserts", sortOrder: 4 },
    });

    await prisma.menuItem.createMany({
      data: [
        {
          categoryId: starters.id,
          name: "Crispy Truffle Fries",
          description: "Hand-cut Yukon potatoes tossed in white truffle oil, aged parmesan, and fresh rosemary.",
          priceCents: 950,
          imageUrl: "/images/menu/truffle-fries.jpg",
          tags: "Popular,Vegetarian",
          isAvailable: true,
        },
        {
          categoryId: starters.id,
          name: "Charred Edamame",
          description: "Blistered pods glazed with smoked sea salt, chili crisp, and toasted sesame.",
          priceCents: 750,
          imageUrl: "/images/menu/charred-edamame.jpg",
          tags: "Spicy,Vegan",
          isAvailable: true,
        },
        {
          categoryId: starters.id,
          name: "Crispy Calamari",
          description: "Lightly dusted squid rings served with charred lemon and garlic aioli.",
          priceCents: 1350,
          imageUrl: "/images/menu/crispy-calamari.jpg",
          tags: "Popular",
          isAvailable: true,
        },
        {
          categoryId: mains.id,
          name: "Wagyu Smash Burger",
          description: "Double seared Wagyu patties, aged cheddar, caramelized onion, and house pickles on brioche.",
          priceCents: 1950,
          imageUrl: "/images/menu/wagyu-burger.jpg",
          tags: "Chef's Pick,Popular",
          isAvailable: true,
        },
        {
          categoryId: mains.id,
          name: "Miso Glazed Salmon",
          description: "Pan-roasted Atlantic salmon with sweet white miso glaze, bok choy, and jasmine rice.",
          priceCents: 2400,
          imageUrl: "/images/menu/miso-salmon.jpg",
          tags: "Gluten-Free",
          isAvailable: true,
        },
        {
          categoryId: mains.id,
          name: "Wild Mushroom Risotto",
          description: "Creamy Arborio rice simmered with shiitake, oyster mushrooms, thyme, and pecorino.",
          priceCents: 1850,
          imageUrl: "/images/menu/mushroom-risotto.jpg",
          tags: "Vegetarian",
          isAvailable: true,
        },
        {
          categoryId: mains.id,
          name: "Spicy Dan Dan Noodles",
          description: "Hand-pulled wheat noodles in sesame chili broth with crispy shallots and scallions.",
          priceCents: 1650,
          imageUrl: "/images/menu/dandan-noodles.jpg",
          tags: "Spicy,Popular",
          isAvailable: true,
        },
        {
          categoryId: drinks.id,
          name: "Yuzu Sparkling Spritz",
          description: "Japanese yuzu citrus pressed over crushed ice with sparkling mineral water and mint.",
          priceCents: 650,
          imageUrl: "/images/menu/yuzu-spritz.jpg",
          tags: "Refreshing",
          isAvailable: true,
        },
        {
          categoryId: drinks.id,
          name: "Iced Matcha Oat Latte",
          description: "Ceremonial-grade Uji matcha whisked over creamy oat milk and light cane syrup.",
          priceCents: 700,
          imageUrl: "/images/menu/matcha-latte.jpg",
          tags: "Popular,Vegan",
          isAvailable: true,
        },
        {
          categoryId: drinks.id,
          name: "Cold Brew Tonic",
          description: "Slow-steeped single-origin espresso layered with botanical tonic and orange peel.",
          priceCents: 600,
          imageUrl: "/images/menu/cold-brew-tonic.jpg",
          tags: "",
          isAvailable: true,
        },
        {
          categoryId: desserts.id,
          name: "Burnt Basque Cheesecake",
          description: "Caramelized crust with a velvety vanilla bean center and berry compote.",
          priceCents: 1050,
          imageUrl: "/images/menu/basque-cheesecake.jpg",
          tags: "Popular,Vegetarian",
          isAvailable: true,
        },
        {
          categoryId: desserts.id,
          name: "Matcha Tiramisu",
          description: "Espresso-soaked savoiardi layered with mascarpone cream and ceremonial matcha dust.",
          priceCents: 1100,
          imageUrl: "/images/menu/matcha-tiramisu.jpg",
          tags: "Vegetarian",
          isAvailable: true,
        },
      ],
    });
  }

  const imageMap: Record<string, string> = {
    "Crispy Truffle Fries": "/images/menu/truffle-fries.jpg",
    "Charred Edamame": "/images/menu/charred-edamame.jpg",
    "Crispy Calamari": "/images/menu/crispy-calamari.jpg",
    "Wagyu Smash Burger": "/images/menu/wagyu-burger.jpg",
    "Miso Glazed Salmon": "/images/menu/miso-salmon.jpg",
    "Wild Mushroom Risotto": "/images/menu/mushroom-risotto.jpg",
    "Spicy Dan Dan Noodles": "/images/menu/dandan-noodles.jpg",
    "Yuzu Sparkling Spritz": "/images/menu/yuzu-spritz.jpg",
    "Iced Matcha Oat Latte": "/images/menu/matcha-latte.jpg",
    "Cold Brew Tonic": "/images/menu/cold-brew-tonic.jpg",
    "Burnt Basque Cheesecake": "/images/menu/basque-cheesecake.jpg",
    "Matcha Tiramisu": "/images/menu/matcha-tiramisu.jpg",
  };

  for (const [name, imageUrl] of Object.entries(imageMap)) {
    await prisma.menuItem.updateMany({
      where: { name, imageUrl: null },
      data: { imageUrl },
    });
  }

  // Backfill trilingual DB translations for existing categories, menu items, and historical order items
  const allCategories = await prisma.category.findMany();
  for (const cat of allCategories) {
    if (!cat.nameTranslations) {
      await prisma.category.update({
        where: { id: cat.id },
        data: { nameTranslations: getSeededCategoryTranslations(cat.name) },
      });
    }
  }

  const allItems = await prisma.menuItem.findMany();
  for (const item of allItems) {
    if (!item.translations) {
      await prisma.menuItem.update({
        where: { id: item.id },
        data: {
          translations: getSeededDishTranslations(item.name, item.description),
        },
      });
    }
  }

  const orderItemsWithoutSnapshot = await prisma.orderItem.findMany({
    where: { nameTranslationsSnapshot: { equals: null as never } },
    include: { menuItem: { select: { name: true, translations: true } } },
  });
  for (const oi of orderItemsWithoutSnapshot) {
    const snapshot = buildOrderItemTranslationsSnapshot(
      oi.menuItem?.name || oi.nameSnapshot,
      oi.menuItem?.translations
    );
    await prisma.orderItem.update({
      where: { id: oi.id },
      data: { nameTranslationsSnapshot: snapshot },
    });
  }

  console.log("Seed completed successfully.");
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
