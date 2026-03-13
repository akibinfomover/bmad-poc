import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getPrismaClient } from "@/lib/db/client";
import { generateCategoryMetadata, generateCategoryStructuredData } from "@/lib/seo";
import Image from "next/image";

interface CategoryPageProps {
   params: {
      slug: string;
   };
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
   try {
      // Check if params is a promise and await it if needed
      const resolvedParams = await params;
      const slug = resolvedParams?.slug || params.slug;

      if (!slug) {
         return {
            title: "Category Not Found",
            description: "The requested category could not be found.",
            robots: {
               index: false,
               follow: false,
            },
         };
      }

      const prisma = await getPrismaClient();
      const category = await prisma.category.findUnique({
         where: { slug: slug, isActive: true },
         include: {
            products: {
               where: { isActive: true },
               take: 10,
               include: {
                  category: true,
                  images: { take: 1 },
               },
            },
         },
      });

      if (!category) {
         return {
            title: "Category Not Found",
            description: "The requested category could not be found.",
            robots: {
               index: false,
               follow: false,
            },
         };
      }

      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
      const metadata = generateCategoryMetadata(category, baseUrl, category.products.length);

      return {
         title: metadata.title,
         description: metadata.description,
         alternates: {
            canonical: metadata.canonicalUrl,
         },
         openGraph: {
            title: metadata.ogTitle,
            description: metadata.ogDescription,
            url: metadata.ogUrl,
            images: metadata.ogImage ? [{ url: metadata.ogImage }] : [],
            type: "website",
         },
         twitter: {
            card: metadata.twitterCard,
            title: metadata.twitterTitle,
            description: metadata.twitterDescription,
            images: metadata.twitterImage ? [metadata.twitterImage] : [],
         },
         robots: {
            index: true,
            follow: true,
         },
      };
   } catch (error) {
      return {
         title: "Category Not Found",
         description: "The requested category could not be found.",
         robots: {
            index: false,
            follow: false,
         },
      };
   }
}

export default async function CategoryPage({ params }: CategoryPageProps) {
   try {
      // Check if params is a promise and await it if needed
      const resolvedParams = await params;
      const slug = resolvedParams?.slug || params.slug;

      if (!slug) {
         notFound();
      }

      const prisma = await getPrismaClient();
      const category = await prisma.category.findUnique({
         where: { slug: slug, isActive: true },
         include: {
            products: {
               where: { isActive: true },
               include: {
                  category: true,
                  images: { take: 1 },
               },
               orderBy: { createdAt: "desc" },
            },
         },
      });

      if (!category) {
         notFound();
      }

      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
      const structuredData = generateCategoryStructuredData(category, category.products, baseUrl);

      return (
         <div className="container mx-auto px-4 py-8">
            {/* Structured Data */}
            <script
               type="application/ld+json"
               dangerouslySetInnerHTML={{
                  __html: JSON.stringify(structuredData, null, 2),
               }}
            />

            {/* Category Header */}
            <div className="mb-8">
               <h1 className="text-4xl font-bold text-gray-900 mb-4">{category.name}</h1>
               {category.description && <p className="text-lg text-gray-600">{category.description}</p>}
            </div>

            {/* Products Grid */}
            {category.products.length > 0 ? (
               <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  {category.products.map((product: any) => {
                     const primaryImage = product.images[0]?.url || "/default-product.jpg";

                     return (
                        <div
                           key={product.id}
                           className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow"
                        >
                           <div className="aspect-square bg-gray-200">
                              <img src={primaryImage} alt={product.title} className="w-full h-full object-cover" loading="lazy" />
                           </div>
                           <div className="p-4">
                              <h3 className="font-semibold text-lg mb-2 line-clamp-2">{product.title}</h3>
                              <p className="text-gray-600 text-sm mb-3 line-clamp-3">
                                 {product.shortDescription || product.description || ""}
                              </p>
                              <div className="flex items-center justify-between">
                                 <span className="text-xl font-bold text-gray-900">₹{product.price.toLocaleString()}</span>
                                 <a
                                    href={`/products/${product.slug}`}
                                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
                                 >
                                    View Details
                                 </a>
                              </div>
                           </div>
                        </div>
                     );
                  })}
               </div>
            ) : (
               <div className="text-center py-12">
                  <p className="text-gray-500 text-lg">No products available in this category.</p>
               </div>
            )}
         </div>
      );
   } catch (error) {
      notFound();
   }
}
