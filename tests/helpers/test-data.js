import { getPrismaClient } from '../../src/lib/db/client.js';

export async function createTestUser(prisma, userData = {}) {
  return await prisma.user.create({
    data: {
      name: userData.name || 'Test User',
      email: userData.email || 'test@example.com',
      passwordHash: '$2b$10$test.hash.for.testing.purposes.only',
      role: userData.role || 'BUYER',
      isVerified: userData.isVerified ?? true,
      isActive: userData.isActive ?? true,
    },
  });
}

export async function createTestCategory(prisma, categoryData = {}) {
  return await prisma.category.create({
    data: {
      name: categoryData.name || 'Test Category',
      slug: categoryData.slug || 'test-category',
      description: categoryData.description || 'Test category description',
      isActive: categoryData.isActive ?? true,
    },
  });
}

export async function createTestProduct(prisma, productData = {}) {
  const category = productData.categoryId 
    ? await prisma.category.findUnique({ where: { id: productData.categoryId } })
    : await createTestCategory(prisma);

  return await prisma.product.create({
    data: {
      title: productData.title || 'Test Product',
      slug: productData.slug || 'test-product',
      shortDescription: productData.shortDescription || 'Test product description',
      description: productData.description || 'Detailed product description',
      price: productData.price || 999,
      compareAtPrice: productData.compareAtPrice,
      stockQuantity: productData.stockQuantity || 10,
      categoryId: category.id,
      isActive: productData.isActive ?? true,
      images: {
        create: productData.images || [
          {
            url: '/test-image.jpg',
            alt: 'Test product image',
            order: 1,
          },
        ],
      },
    },
  });
}

export async function createTestReview(prisma, reviewData = {}) {
  const product = reviewData.productId 
    ? await prisma.product.findUnique({ where: { id: reviewData.productId } })
    : await createTestProduct(prisma);

  const user = reviewData.buyerId
    ? await prisma.user.findUnique({ where: { id: reviewData.buyerId } })
    : await createTestUser(prisma, { role: 'BUYER' });

  return await prisma.productReview.create({
    data: {
      productId: product.id,
      buyerId: user.id,
      rating: reviewData.rating || 4,
      comment: reviewData.comment || 'Great product!',
    },
  });
}