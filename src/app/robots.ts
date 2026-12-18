import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://www.bazaaraf.store';

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/api/',
          '/admin/',
          '/*/dashboard/',
          '/*/profile/',
          '/*/messages/',
          '/*/post-ad/',
          '/*/auth/',
        ],
      },
      {
        userAgent: 'Googlebot',
        allow: '/',
        disallow: [
          '/api/',
          '/admin/',
          '/*/dashboard/',
          '/*/profile/',
          '/*/messages/',
          '/*/post-ad/',
          '/*/auth/',
        ],
      },
      {
        userAgent: 'Bingbot',
        allow: '/',
        disallow: [
          '/api/',
          '/admin/',
          '/*/dashboard/',
          '/*/profile/',
          '/*/messages/',
          '/*/post-ad/',
          '/*/auth/',
        ],
      },
    ],
    sitemap: `${siteUrl}/sitemap.xml`,
    host: siteUrl,
  };
}