import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';

  return {
    rules: [
      {
        userAgent: '*',
        allow: ['/', '/product', '/pricing', '/blog', '/about', '/contact'],
        disallow: [
          '/chat',
          '/settings',
          '/admin',
          '/sign-in',
          '/sign-up',
          '/share',
          '/api',
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
