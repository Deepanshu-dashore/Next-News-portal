import type { MetadataRoute } from 'next';
import { FEATURE_FLAGS } from '@/src/lib/constants';

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const staticRoutes = [
    '',
    '/archive',
    '/categories',
    '/search',
    ...(FEATURE_FLAGS.enableVideos ? ['/videos'] : []),
    '/region/khandwa',
    '/region/nimar',
    '/category/local-news',
    '/category/politics',
    '/category/education',
    '/category/sports',
    '/category/business',
    '/about',
    '/contact',
    '/privacy',
    '/terms',
  ];

  return staticRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === '' ? 'hourly' : 'daily',
    priority: route === '' ? 1 : 0.8,
  }));
}
