import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: [
      'https://capitalsense.trade/sitemap.xml',
      'https://capitalsense.trade/stride/sitemap.xml',
      'https://capitalsense.trade/paisaan/sitemap.xml',
      'https://capitalsense.trade/bhavcheck/sitemap.xml',
    ],
    host: 'https://capitalsense.trade',
  };
}
