import type { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: ['/', '/services', '/about', '/how-it-works', '/faq', '/book', '/retainer'],
      disallow: ['/admin', '/portal', '/api'],
    },
  };
}
