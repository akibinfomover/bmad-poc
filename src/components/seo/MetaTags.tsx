import React from "react";

interface MetaTagsProps {
   title: string;
   description: string;
   canonicalUrl: string;
   ogTitle?: string;
   ogDescription?: string;
   ogImage?: string;
   ogUrl?: string;
   twitterCard?: string;
   twitterTitle?: string;
   twitterDescription?: string;
   twitterImage?: string;
   structuredData?: any;
}

export const MetaTags: React.FC<MetaTagsProps> = ({
   title,
   description,
   canonicalUrl,
   ogTitle,
   ogDescription,
   ogImage,
   ogUrl,
   twitterCard = "summary",
   twitterTitle,
   twitterDescription,
   twitterImage,
   structuredData,
}) => {
   return (
      <>
         {/* Basic meta tags */}
         <title>{title}</title>
         <meta name="description" content={description} />
         <link rel="canonical" href={canonicalUrl} />

         {/* Open Graph tags */}
         {ogTitle && <meta property="og:title" content={ogTitle} />}
         {ogDescription && <meta property="og:description" content={ogDescription} />}
         {ogImage && <meta property="og:image" content={ogImage} />}
         {ogUrl && <meta property="og:url" content={ogUrl} />}
         <meta property="og:type" content={structuredData?.["@type"] === "Product" ? "product" : "website"} />

         {/* Twitter Card tags */}
         <meta name="twitter:card" content={twitterCard} />
         {twitterTitle && <meta name="twitter:title" content={twitterTitle} />}
         {twitterDescription && <meta name="twitter:description" content={twitterDescription} />}
         {twitterImage && <meta name="twitter:image" content={twitterImage} />}

         {/* Structured data */}
         {structuredData && (
            <script
               type="application/ld+json"
               dangerouslySetInnerHTML={{
                  __html: JSON.stringify(structuredData, null, 2),
               }}
            />
         )}
      </>
   );
};

export default MetaTags;
