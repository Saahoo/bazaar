import { MetadataRoute } from 'next';
import { createClient } from '@/lib/supabase/server';

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.bazaaraf.store';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = await createClient();

  const staticPages = [
    '',
    '/search',
    '/about-us',
    '/contact-us',
    '/safety-tips',
    '/help-center',
    '/terms-and-conditions',
    '/privacy-policy',
  ].flatMap((path) => [
    {
      url: `${siteUrl}/en${path}`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: path === '' ? 1.0 : 0.7,
      alternates: {
        languages: {
          en: `${siteUrl}/en${path}`,
          ps: `${siteUrl}/ps${path}`,
          fa: `${siteUrl}/fa${path}`,
        },
      },
    },
  ]);

  let listingPages: MetadataRoute.Sitemap = [];
  let categoryPages: MetadataRoute.Sitemap = [];

  try {
    const { data: listings } = await supabase
      .from('listings')
      .select('id, updated_at, category_id')
      .eq('status', 'active')
      .is('deleted_at', null)
      .order('updated_at', { ascending: false })
      .limit(10000);

    if (listings) {
      listingPages = listings.flatMap((listing: { id: string; updated_at: string }) => [
        {
          url: `${siteUrl}/en/listing/${listing.id}`,
          lastModified: new Date(listing.updated_at),
          changeFrequency: 'weekly' as const,
          priority: 0.8,
          alternates: {
            languages: {
              en: `${siteUrl}/en/listing/${listing.id}`,
              ps: `${siteUrl}/ps/listing/${listing.id}`,
              fa: `${siteUrl}/fa/listing/${listing.id}`,
            },
          },
        },
      ]);
    }

    const { data: categories } = await supabase
      .from('categories')
      .select('id, slug, created_at');

    if (categories) {
      categoryPages = categories.flatMap((category: { id: string; created_at: string }) => [
        {
          url: `${siteUrl}/en/search?category=${category.id}`,
          lastModified: new Date(category.created_at),
          changeFrequency: 'daily' as const,
          priority: 0.9,
          alternates: {
            languages: {
              en: `${siteUrl}/en/search?category=${category.id}`,
              ps: `${siteUrl}/ps/search?category=${category.id}`,
              fa: `${siteUrl}/fa/search?category=${category.id}`,
            },
          },
        },
      ]);
    }
  } catch {
    // Fallback to static pages only if database unavailable
  }

  return [
    ...staticPages,
    ...categoryPages,
    ...listingPages,
  ];
}