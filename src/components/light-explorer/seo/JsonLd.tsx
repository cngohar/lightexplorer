import { LIGHT_EXPLORER_SEO, SITE_URL } from "@/data/seo";

/**
 * JsonLd — server component emitting a single schema.org JSON-LD graph:
 * WebSite + WebPage (+ about Thing) + WebApplication + BreadcrumbList.
 * Data-driven from the locked SEO contract; no props, no client JS.
 */

const JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "ElectraSim",
      url: SITE_URL,
    },
    {
      "@type": "WebPage",
      "@id": `${LIGHT_EXPLORER_SEO.canonical}#webpage`,
      name: LIGHT_EXPLORER_SEO.h1,
      description: LIGHT_EXPLORER_SEO.description,
      url: LIGHT_EXPLORER_SEO.canonical,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: {
        "@type": "Thing",
        name: "Edison 1879 carbon-filament incandescent lamp",
      },
      inLanguage: "en",
    },
    {
      "@type": "WebApplication",
      "@id": `${LIGHT_EXPLORER_SEO.canonical}#application`,
      name: "Light Explorer",
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web browser",
      description: LIGHT_EXPLORER_SEO.description,
      url: LIGHT_EXPLORER_SEO.canonical,
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: LIGHT_EXPLORER_SEO.breadcrumb.map((crumb, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: crumb.name,
        item: crumb.url,
      })),
    },
  ],
};

export default function JsonLd() {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
    />
  );
}
