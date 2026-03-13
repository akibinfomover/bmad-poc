import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function seedTestData() {
  try {
    console.log('Seeding test data...');

    // Check if categories exist, if not create them
    let category1 = await prisma.category.findUnique({ where: { slug: 'electronics' } });
    let category2 = await prisma.category.findUnique({ where: { slug: 'fashion' } });
    let category3 = await prisma.category.findUnique({ where: { slug: 'home-garden' } });

    if (!category1) {
      category1 = await prisma.category.create({
        data: {
          name: 'Electronics',
          slug: 'electronics',
          description: 'Latest electronic gadgets and devices',
          isActive: true,
        },
      });
    }

    if (!category2) {
      category2 = await prisma.category.create({
        data: {
          name: 'Fashion',
          slug: 'fashion',
          description: 'Trending fashion and accessories',
          isActive: true,
        },
      });
    }

    if (!category3) {
      category3 = await prisma.category.create({
        data: {
          name: 'Home & Garden',
          slug: 'home-garden',
          description: 'Home improvement and garden supplies',
          isActive: true,
        },
      });
    }

    console.log('Using categories:', category1.name, category2.name, category3.name);

    // Check if users exist, if not create them
    let seller = await prisma.user.findUnique({ where: { email: 'seller@example.com' } });
    let user = await prisma.user.findUnique({ where: { email: 'test@example.com' } });

    if (!seller) {
      seller = await prisma.user.create({
        data: {
          firstName: 'Test',
          lastName: 'Seller',
          email: 'seller@example.com',
          passwordHash: '$2b$10$test.hash.for.testing.purposes.only',
          role: 'SELLER',
          isVerified: true,
        },
      });
    }

    if (!user) {
      user = await prisma.user.create({
        data: {
          firstName: 'Test',
          lastName: 'User',
          email: 'test@example.com',
          passwordHash: '$2b$10$test.hash.for.testing.purposes.only',
          role: 'BUYER',
          isVerified: true,
        },
      });
    }

    console.log('Using seller:', seller.firstName, seller.lastName);
    console.log('Using user:', user.firstName, user.lastName);

    // Create test products
    const product1 = await prisma.product.create({
      data: {
        title: 'Wireless Bluetooth Headphones',
        slug: 'wireless-bluetooth-headphones',
        shortDescription: 'Premium noise-cancelling wireless headphones',
        description: 'Experience crystal-clear audio with our premium wireless Bluetooth headphones. Features active noise cancellation, 30-hour battery life, and comfortable over-ear design.',
        price: 2999,
        stockQuantity: 50,
        isActive: true,
        category: {
          connect: { id: category1.id },
        },
        seller: {
          connect: { id: seller.id },
        },
        images: {
          create: [
            {
              url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80',
              altText: 'Wireless Bluetooth Headphones',
              order: 1,
            },
          ],
        },
      },
    });

    const product2 = await prisma.product.create({
      data: {
        title: 'Smart Fitness Watch',
        slug: 'smart-fitness-watch',
        shortDescription: 'Track your fitness goals with style',
        description: 'Stay connected and track your health metrics with our advanced smart fitness watch. Monitor heart rate, sleep patterns, and daily activity.',
        price: 1999,
        stockQuantity: 30,
        isActive: true,
        category: {
          connect: { id: category1.id },
        },
        seller: {
          connect: { id: seller.id },
        },
        images: {
          create: [
            {
              url: 'https://images.unsplash.com/photo-1523275335682-92da4c34ce4c?w=400&q=80',
              altText: 'Smart Fitness Watch',
              order: 1,
            },
          ],
        },
      },
    });

    const product3 = await prisma.product.create({
      data: {
        title: 'Designer Sunglasses',
        slug: 'designer-sunglasses',
        shortDescription: 'Stylish UV-protected sunglasses',
        description: 'Protect your eyes in style with our designer sunglasses. Features 100% UV protection and premium lens technology.',
        price: 1299,
        stockQuantity: 25,
        isActive: true,
        category: {
          connect: { id: category2.id },
        },
        seller: {
          connect: { id: seller.id },
        },
        images: {
          create: [
            {
              url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=400&q=80',
              altText: 'Designer Sunglasses',
              order: 1,
            },
          ],
        },
      },
    });

    const product4 = await prisma.product.create({
      data: {
        title: 'Garden Tool Set',
        slug: 'garden-tool-set',
        shortDescription: 'Complete gardening toolkit',
        description: 'Everything you need for your garden. Includes trowel, pruners, gloves, and watering can.',
        price: 899,
        stockQuantity: 40,
        isActive: true,
        category: {
          connect: { id: category3.id },
        },
        seller: {
          connect: { id: seller.id },
        },
        images: {
          create: [
            {
              url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?w=400&q=80',
              altText: 'Garden Tool Set',
              order: 1,
            },
          ],
        },
      },
    });

    console.log('Created products:', product1.title, product2.title, product3.title, product4.title);

    // Create test reviews
    await prisma.productReview.create({
      data: {
        productId: product1.id,
        buyerId: user.id,
        rating: 4,
        comment: 'Great sound quality and comfortable to wear!',
      },
    });

    await prisma.productReview.create({
      data: {
        productId: product2.id,
        buyerId: user.id,
        rating: 5,
        comment: 'Perfect for tracking my workouts!',
      },
    });

    console.log('Created test user and reviews');
    console.log('✅ Test data seeded successfully!');
    console.log('');
    console.log('You can now visit these pages:');
    console.log('http://localhost:3001/categories/electronics');
    console.log('http://localhost:3001/categories/fashion');
    console.log('http://localhost:3001/categories/home-garden');
    console.log('http://localhost:3001/products/wireless-bluetooth-headphones');
    console.log('http://localhost:3001/products/smart-fitness-watch');

  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

seedTestData();