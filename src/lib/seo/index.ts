import { Prisma } from "@prisma/client";

/**
 * SEO utilities for generating structured data and metadata
 */

// Type definitions for our models
type Product = Prisma.ProductGetPayload<{
   include: {
      category: true;
      images: true;
   };
}>;

type Category = Prisma.CategoryGetPayload<{
   include: {
      products: {
         include: {
            category: true;
            images: true;
         };
      };
   };
}>;

export interface ProductStructuredData {
   "@context": "https://schema.org";
   "@type": "Product";
   name: string;
   description: string;
   image: string[];
   sku?: string;
   mpn?: string;
   brand?: {
      "@type": "Brand";
      name: string;
   };
   offers: {
      "@type": "Offer";
      price: number;
      priceCurrency: string;
      availability: string;
      url: string;
   };
   aggregateRating?: {
      "@type": "AggregateRating";
      ratingValue: number;
      reviewCount: number;
   };
}

export interface CategoryStructuredData {
   "@context": "https://schema.org";
   "@type": "CollectionPage";
   name: string;
   description: string;
   url: string;
   mainEntity?: {
      "@type": "ItemList";
      itemListElement: Array<{
         "@type": "ListItem";
         position: number;
         item: ProductStructuredData;
      }>;
   };
}

export interface SeoMetadata {
   title: string;
   description: string;
   canonicalUrl: string;
   ogTitle?: string;
   ogDescription?: string;
   ogImage?: string;
   ogUrl?: string;
   twitterCard?: "summary" | "summary_large_image" | "player" | "app";
   twitterTitle?: string;
   twitterDescription?: string;
   twitterImage?: string;
   structuredData?: ProductStructuredData | CategoryStructuredData;
}

/**
 * Generate structured data for a product
 */
export function generateProductStructuredData(
   product: Product & {
      category?: Category;
      images?: Array<{ url: string; altText?: string }>;
      averageRating?: number;
      reviewCount?: number;
   },
   baseUrl: string,
): ProductStructuredData {
   const primaryImage = product.images?.find(img => img.url) || { url: "/default-product.jpg" };
   const allImages = product.images?.map(img => img.url) || [primaryImage.url];

   const structuredData: ProductStructuredData = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: product.title,
      description: product.shortDescription || product.description || "",
      image: allImages,
      sku: product.sku || undefined,
      offers: {
         "@type": "Offer",
         price: product.price,
         priceCurrency: product.currency || "INR",
         availability: product.stockQuantity > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
         url: `${baseUrl}/products/${product.slug}`,
      },
   };

   // Add brand information if available
   if (product.category) {
      structuredData.brand = {
         "@type": "Brand",
         name: product.category.name,
      };
   }

   // Add aggregate rating if available
   if (product.averageRating && product.reviewCount) {
      structuredData.aggregateRating = {
         "@type": "AggregateRating",
         ratingValue: product.averageRating,
         reviewCount: product.reviewCount,
      };
   }

   return structuredData;
}

/**
 * Generate structured data for a category page
 */
export function generateCategoryStructuredData(
   category: Category,
   products: Array<
      Product & {
         category?: Category;
         images?: Array<{ url: string; altText?: string }>;
         averageRating?: number;
         reviewCount?: number;
      }
   >,
   baseUrl: string,
): CategoryStructuredData {
   const structuredData: CategoryStructuredData = {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: category.name,
      description: category.description || `${category.name} collection`,
      url: `${baseUrl}/categories/${category.slug}`,
   };

   if (products.length > 0) {
      structuredData.mainEntity = {
         "@type": "ItemList",
         itemListElement: products.map((product, index) => ({
            "@type": "ListItem",
            position: index + 1,
            item: generateProductStructuredData(product, baseUrl),
         })),
      };
   }

   return structuredData;
}

/**
 * Generate SEO metadata for a product page
 */
export function generateProductMetadata(
   product: Product & {
      category?: Category;
      images?: Array<{ url: string; altText?: string }>;
   },
   baseUrl: string,
): SeoMetadata {
   const primaryImage = product.images?.find(img => img.url) || { url: "/default-product.jpg" };
   const title = `${product.title} - ${product.category?.name || "Akik Products"}`;
   const description = product.shortDescription || product.description || `${product.title} available for purchase`;

   return {
      title,
      description,
      canonicalUrl: `${baseUrl}/products/${product.slug}`,
      ogTitle: title,
      ogDescription: description,
      ogImage: primaryImage.url,
      ogUrl: `${baseUrl}/products/${product.slug}`,
      twitterCard: "summary_large_image",
      twitterTitle: title,
      twitterDescription: description,
      twitterImage: primaryImage.url,
      structuredData: generateProductStructuredData(product, baseUrl),
   };
}

/**
 * Generate SEO metadata for a category page
 */
export function generateCategoryMetadata(category: Category, baseUrl: string, productsCount: number = 0): SeoMetadata {
   const title = `${category.name} - Akik Products Collection`;
   const description = category.description || `${category.name} collection featuring authentic Akik products`;

   return {
      title,
      description,
      canonicalUrl: `${baseUrl}/categories/${category.slug}`,
      ogTitle: title,
      ogDescription: description,
      ogImage: category.image || "/default-category.jpg",
      ogUrl: `${baseUrl}/categories/${category.slug}`,
      twitterCard: "summary",
      twitterTitle: title,
      twitterDescription: description,
      twitterImage: category.image || "/default-category.jpg",
      structuredData: generateCategoryStructuredData(category, [], baseUrl),
   };
}

/**
 * Generate JSON-LD script tag for structured data
 */
export function generateJsonLdScript(structuredData: ProductStructuredData | CategoryStructuredData): string {
   return `<script type="application/ld+json">${JSON.stringify(structuredData, null, 2)}</script>`;
}

/**
 * Generate meta tags for Open Graph and Twitter Cards
 */
export function generateMetaTags(metadata: SeoMetadata): string {
   const tags: string[] = [];

   // Basic meta tags
   tags.push(`<title>${metadata.title}</title>`);
   tags.push(`<meta name="description" content="${metadata.description}" />`);
   tags.push(`<link rel="canonical" href="${metadata.canonicalUrl}" />`);

   // Open Graph tags
   if (metadata.ogTitle) tags.push(`<meta property="og:title" content="${metadata.ogTitle}" />`);
   if (metadata.ogDescription) tags.push(`<meta property="og:description" content="${metadata.ogDescription}" />`);
   if (metadata.ogImage) tags.push(`<meta property="og:image" content="${metadata.ogImage}" />`);
   if (metadata.ogUrl) tags.push(`<meta property="og:url" content="${metadata.ogUrl}" />`);
   tags.push(`<meta property="og:type" content="${metadata.structuredData?.["@type"] === "Product" ? "product" : "website"}" />`);

   // Twitter Card tags
   if (metadata.twitterCard) tags.push(`<meta name="twitter:card" content="${metadata.twitterCard}" />`);
   if (metadata.twitterTitle) tags.push(`<meta name="twitter:title" content="${metadata.twitterTitle}" />`);
   if (metadata.twitterDescription) tags.push(`<meta name="twitter:description" content="${metadata.twitterDescription}" />`);
   if (metadata.twitterImage) tags.push(`<meta name="twitter:image" content="${metadata.twitterImage}" />`);

   return tags.join("\n");
}
