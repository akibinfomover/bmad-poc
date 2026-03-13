import { notFound } from "next/navigation";
import { Metadata } from "next";
import { getPrismaClient } from "@/lib/db/client";
import { generateProductMetadata, generateProductStructuredData } from "@/lib/seo";
import Image from "next/image";

interface ProductPageProps {
   params: {
      slug: string;
   };
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
   try {
      // Check if params is a promise and await it if needed
      const resolvedParams = await params;
      const slug = resolvedParams?.slug || params.slug;

      if (!slug) {
         return {
            title: "Product Not Found",
            description: "The requested product could not be found.",
            robots: {
               index: false,
               follow: false,
            },
         };
      }

      const prisma = await getPrismaClient();
      const product = await prisma.product.findUnique({
         where: { slug: slug, isActive: true },
         include: {
            category: true,
            images: true,
            seller: {
               select: {
                  firstName: true,
                  lastName: true,
                  email: true,
               },
            },
         },
      });

      if (!product) {
         return {
            title: "Product Not Found",
            description: "The requested product could not be found.",
            robots: {
               index: false,
               follow: false,
            },
         };
      }

      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
      const metadata = generateProductMetadata(product, baseUrl);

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
         title: "Product Not Found",
         description: "The requested product could not be found.",
         robots: {
            index: false,
            follow: false,
         },
      };
   }
}

export default async function ProductPage({ params }: ProductPageProps) {
   try {
      // Check if params is a promise and await it if needed
      const resolvedParams = await params;
      const slug = resolvedParams?.slug || params.slug;

      if (!slug) {
         notFound();
      }

      const prisma = await getPrismaClient();
      const product = await prisma.product.findUnique({
         where: { slug: slug, isActive: true },
         include: {
            category: true,
            images: true,
            seller: {
               select: {
                  firstName: true,
                  lastName: true,
                  email: true,
               },
            },
            reviews: {
               include: {
                  buyer: {
                     select: {
                        firstName: true,
                        lastName: true,
                     },
                  },
               },
               orderBy: { createdAt: "desc" },
               take: 10,
            },
         },
      });

      if (!product) {
         notFound();
      }

      const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
      const structuredData = generateProductStructuredData(product, baseUrl);

      const primaryImage = product.images[0]?.url || "/default-product.jpg";
      const averageRating =
         product.reviews.length > 0
            ? product.reviews.reduce((sum: number, review: any) => sum + review.rating, 0) / product.reviews.length
            : 0;

      return (
         <div className="container mx-auto px-4 py-8">
            {/* Structured Data */}
            <script
               type="application/ld+json"
               dangerouslySetInnerHTML={{
                  __html: JSON.stringify(structuredData, null, 2),
               }}
            />

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
               {/* Product Images */}
               <div className="space-y-4">
                  <div className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
                     <img src={primaryImage} alt={product.title} className="w-full h-full object-cover" loading="lazy" />
                  </div>
                  {product.images.length > 1 && (
                     <div className="grid grid-cols-4 gap-2">
                        {product.images.slice(1).map((image: any) => (
                           <div key={image.id} className="aspect-square bg-gray-200 rounded-lg overflow-hidden">
                              <img
                                 src={image.url}
                                 alt={`${product.title} - ${image.alt || "image"}`}
                                 className="w-full h-full object-cover"
                                 loading="lazy"
                              />
                           </div>
                        ))}
                     </div>
                  )}
               </div>

               {/* Product Details */}
               <div className="space-y-6">
                  <div>
                     <span className="inline-block px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                        {product.category.name}
                     </span>
                     <h1 className="text-3xl font-bold text-gray-900 mt-2">{product.title}</h1>
                     {product.shortDescription && <p className="text-gray-600 mt-2">{product.shortDescription}</p>}
                  </div>

                  <div className="flex items-center space-x-4">
                     <span className="text-3xl font-bold text-gray-900">₹{product.price.toLocaleString()}</span>
                     {product.compareAtPrice && (
                        <span className="text-lg text-gray-500 line-through">₹{product.compareAtPrice.toLocaleString()}</span>
                     )}
                  </div>

                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                     <span>Stock: {product.stockQuantity} available</span>
                     <span>
                        Sold by: {product.seller.firstName} {product.seller.lastName}
                     </span>
                  </div>

                  {/* Rating */}
                  {product.reviews.length > 0 && (
                     <div className="flex items-center space-x-2">
                        <div className="flex items-center">
                           {[...Array(5)].map((_, i) => (
                              <svg
                                 key={i}
                                 className={`w-5 h-5 ${i < Math.round(averageRating) ? "text-yellow-400" : "text-gray-300"}`}
                                 fill="currentColor"
                                 viewBox="0 0 20 20"
                              >
                                 <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                              </svg>
                           ))}
                        </div>
                        <span className="text-gray-600">
                           {averageRating.toFixed(1)} ({product.reviews.length} reviews)
                        </span>
                     </div>
                  )}

                  {/* Add to Cart */}
                  <div className="space-y-4">
                     <div className="flex items-center space-x-4">
                        <label htmlFor="quantity" className="text-sm font-medium text-gray-700">
                           Quantity:
                        </label>
                        <input
                           type="number"
                           id="quantity"
                           min="1"
                           max={product.stockQuantity}
                           defaultValue="1"
                           className="w-20 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                     </div>
                     <button className="w-full bg-blue-600 text-white py-3 px-4 rounded-md hover:bg-blue-700 transition-colors font-semibold">
                        Add to Cart
                     </button>
                  </div>

                  {/* Product Description */}
                  {product.description && (
                     <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-2">Description</h2>
                        <div className="text-gray-700 whitespace-pre-wrap">{product.description}</div>
                     </div>
                  )}

                  {/* Reviews */}
                  {product.reviews.length > 0 && (
                     <div>
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">Customer Reviews</h2>
                        <div className="space-y-4">
                           {product.reviews.map((review: any) => (
                              <div key={review.id} className="border-b border-gray-200 pb-4">
                                 <div className="flex items-center space-x-2 mb-2">
                                    <span className="font-medium">
                                       {review.buyer.firstName} {review.buyer.lastName}
                                    </span>
                                    <div className="flex">
                                       {[...Array(5)].map((_, i) => (
                                          <svg
                                             key={i}
                                             className={`w-4 h-4 ${i < review.rating ? "text-yellow-400" : "text-gray-300"}`}
                                             fill="currentColor"
                                             viewBox="0 0 20 20"
                                          >
                                             <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                                          </svg>
                                       ))}
                                    </div>
                                 </div>
                                 <p className="text-gray-600">{review.comment}</p>
                              </div>
                           ))}
                        </div>
                     </div>
                  )}
               </div>
            </div>
         </div>
      );
   } catch (error) {
      notFound();
   }
}
