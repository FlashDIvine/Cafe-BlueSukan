import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const ESKRIM_CATEGORIES = [
  { id: 'eskrim', name: 'Eskrim', image: null },
  { id: 'topping-eskrim', name: 'Topping Eskrim', image: null },
];

const ESKRIM_MENUS = [
  {
    category_id: 'eskrim',
    name: 'Eskrim Vanila',
    price: 10000,
    stock: 20,
    is_available: true,
    description: 'Eskrim vanila di antara dua biskuit.',
    is_popular: false,
  },
  {
    category_id: 'eskrim',
    name: 'Eskrim Chocolate',
    price: 10000,
    stock: 20,
    is_available: true,
    description: 'Eskrim coklat di antara dua biskuit.',
    is_popular: false,
  },
  {
    category_id: 'eskrim',
    name: 'Eskrim Strawberry',
    price: 10000,
    stock: 20,
    is_available: true,
    description: 'Eskrim strawberry di antara dua biskuit.',
    is_popular: false,
  },
  {
    category_id: 'eskrim',
    name: 'Eskrim Cookies and Cream',
    price: 10000,
    stock: 20,
    is_available: true,
    description: 'Eskrim cookies and cream di antara dua biskuit.',
    is_popular: false,
  },
  {
    category_id: 'eskrim',
    name: 'Eskrim Matcha',
    price: 10000,
    stock: 20,
    is_available: true,
    description: 'Eskrim matcha di antara dua biskuit.',
    is_popular: false,
  },
  {
    category_id: 'topping-eskrim',
    name: 'Topping Selai Chocolate',
    price: 5000,
    stock: 20,
    is_available: true,
    description: 'Tambahan untuk eskrim.',
    is_popular: false,
  },
  {
    category_id: 'topping-eskrim',
    name: 'Topping Seres',
    price: 5000,
    stock: 20,
    is_available: true,
    description: 'Tambahan untuk eskrim.',
    is_popular: false,
  },
  {
    category_id: 'topping-eskrim',
    name: 'Topping Susu Kental Manis',
    price: 5000,
    stock: 20,
    is_available: true,
    description: 'Tambahan untuk eskrim.',
    is_popular: false,
  },
  {
    category_id: 'topping-eskrim',
    name: 'Topping Caramel Sauce',
    price: 5000,
    stock: 20,
    is_available: true,
    description: 'Tambahan untuk eskrim.',
    is_popular: false,
  },
];

async function main() {
  console.log('🍨 Menjalankan sinkronisasi aman kategori & menu Eskrim ke database...');

  // 1. Upsert 2 kategori baru tanpa menimpa kategori yang sudah ada
  for (const cat of ESKRIM_CATEGORIES) {
    await prisma.category.upsert({
      where: { id: cat.id },
      update: {},
      create: { id: cat.id, name: cat.name, image: cat.image },
    });
  }
  console.log(`✅ Kategori eskrim tersinkron (${ESKRIM_CATEGORIES.length} kategori).`);

  // 2. Sinkronkan sequence auto-increment PostgreSQL agar create tidak bentrok dengan ID yang sudah ada
  try {
    await prisma.$executeRawUnsafe(
      "SELECT setval(pg_get_serial_sequence('menus', 'id'), COALESCE((SELECT MAX(id) FROM menus), 0) + 1, false);"
    );
  } catch {
    // Abaikan jika bukan PostgreSQL
  }

  // 3. Insert menu yang belum ada (cek berdasarkan category_id + name agar tidak menimpa stok/harga produksi)
  let insertedCount = 0;
  let skippedCount = 0;

  for (const item of ESKRIM_MENUS) {
    const existing = await prisma.menu.findFirst({
      where: {
        category_id: item.category_id,
        name: item.name,
      },
    });

    if (existing) {
      skippedCount++;
      console.log(`↷ Lewati "${item.name}" (sudah ada, id=${existing.id}).`);
    } else {
      const created = await prisma.menu.create({ data: item });
      insertedCount++;
      console.log(`+ Tambah "${created.name}" (id=${created.id}).`);
    }
  }

  console.log(`✅ Selesai. Ditambahkan: ${insertedCount}, dilewati: ${skippedCount}.`);
}

main()
  .catch((e) => {
    console.error('❌ Gagal menjalankan seed-eskrim:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
