interface ListingJsonLdProps {
  listing: {
    id: string;
    title: string;
    description: string | null;
    price: number;
    currency: string;
    condition: string;
    city: string;
    created_at: string;
    photos: string[];
    category_id: number;
    metadata?: Record<string, unknown>;
  };
  seller: {
    id: string;
    display_name: string;
    verified?: boolean;
  };
  locale: string;
  siteUrl: string;
}

const getCategoryType = (categoryId: number): string => {
  const categoryTypes: Record<number, string> = {
    1: 'Product', // Vehicles
    2: 'Product', // Real Estate
    3: 'Product', // Electronics
    4: 'Product', // Fashion
    5: 'Product', // Spare Parts
    6: 'Product', // Home & Furniture
    8: 'JobPosting', // Jobs
    9: 'Service', // Services
    10: 'Product', // Animals
    11: 'Product', // Food & Agriculture
    12: 'Product', // Books & Education
    13: 'Product', // Health & Beauty
    14: 'Product', // Sports & Hobbies
    15: 'Product', // Kids & Baby
    16: 'Product', // Business & Industry
    17: 'Product', // Shopping & Groceries
    18: 'Product', // Construction Materials
  };
  return categoryTypes[categoryId] || 'Product';
};

export function ListingJsonLd({ listing, seller, locale, siteUrl }: ListingJsonLdProps) {
  const schemaType = getCategoryType(listing.category_id);

  const baseUrl = `https://schema.org`;
  const itemListSchema = {
    '@context': baseUrl,
    '@type': 'ItemList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        item: {
          '@type': schemaType,
          name: listing.title,
          description: listing.description?.slice(0, 500) || '',
          image: listing.photos.length > 0 ? listing.photos : undefined,
          url: `${siteUrl}/${locale}/listing/${listing.id}`,
          offers: {
            '@type': 'Offer',
            price: listing.price,
            priceCurrency: listing.currency,
            availability: 'https://schema.org/InStock',
            url: `${siteUrl}/${locale}/listing/${listing.id}`,
            seller: {
              '@type': 'Person',
              name: seller.display_name,
            },
          },
          itemCondition: listing.condition
            ? `https://schema.org/${listing.condition
                .toLowerCase()
                .replace(/\s+/g, '')
                .replace('likenew', 'RefurbishedCondition')
                .replace('used', 'UsedCondition')}`
            : undefined,
        },
      },
    ],
  };

  const breadcrumbSchema = {
    '@context': baseUrl,
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: siteUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: locale === 'en' ? 'Marketplace' : locale === 'ps' ? 'پلورنځی' : 'بازار',
        item: `${siteUrl}/${locale}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: listing.title,
        item: `${siteUrl}/${locale}/listing/${listing.id}`,
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemListSchema) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
    </>
  );
}

export function OrganizationJsonLd({ siteUrl }: { siteUrl: string }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Bazaar',
    url: siteUrl,
    logo: `${siteUrl}/icon.svg`,
    description: 'Premium classifieds marketplace for Afghanistan - Buy & Sell Anything',
    sameAs: [],
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      availableLanguage: ['English', 'Pashto', 'Dari'],
    },
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}

export function WebsiteJsonLd({ siteUrl }: { siteUrl: string }) {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Bazaar',
    url: siteUrl,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${siteUrl}/search?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
    inLanguage: ['en', 'ps', 'fa'],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}