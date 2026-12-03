import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';

const products = [
  {
    id: '550e8400-e29b-41d4-a716-446655440001',
    name: 'Camiseta básica',
    description: 'Camiseta de algodón para pruebas del catálogo.',
    quantity: 25,
    price: 45000,
    images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab'],
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440002',
    name: 'Taza de cerámica',
    description: 'Taza blanca de 350 ml para pruebas de compra.',
    quantity: 18,
    price: 28000,
    images: ['https://images.unsplash.com/photo-1514228742587-6b1558fcca3d'],
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440003',
    name: 'Mochila urbana',
    description: 'Mochila liviana con compartimento principal.',
    quantity: 12,
    price: 89000,
    images: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62'],
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440004',
    name: 'Cuaderno de notas',
    description: 'Cuaderno de tapa dura para uso diario.',
    quantity: 40,
    price: 22000,
    images: ['https://images.unsplash.com/photo-1531346878377-a5be20888e57'],
  },
  {
    id: '550e8400-e29b-41d4-a716-446655440005',
    name: 'Botella reutilizable',
    description: 'Botella de acero inoxidable de 600 ml.',
    quantity: 0,
    price: 56000,
    images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8'],
  },
];

async function seed() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('The reproducible test-product seed cannot run in production');
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error('DATABASE_URL must be set before running the seed');
  }

  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString }),
  });
  try {
    for (const product of products) {
      await prisma.product.upsert({
        where: { id: product.id },
        create: product,
        update: {
          name: product.name,
          description: product.description,
          quantity: product.quantity,
          price: product.price,
          images: product.images,
        },
      });
    }
    console.log(`Seeded ${products.length} reproducible products.`);
  } finally {
    await prisma.$disconnect();
  }
}

seed().catch((error: unknown) => {
  console.error('Product seed failed:', error);
  process.exitCode = 1;
});
