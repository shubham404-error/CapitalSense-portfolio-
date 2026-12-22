import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [{
    url: 'https://capitalsense.trade/stride/',
    changeFrequency: 'weekly',
    priority: 0.9,
  }];
}
