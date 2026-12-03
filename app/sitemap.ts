import type { MetadataRoute } from 'next';
import { products } from '@/lib/data/products';
import { siteUrl, storefrontPaths } from '@/lib/site';

export default function sitemap(): MetadataRoute.Sitemap {
  const productPaths = products.map(({ slug }) => `/product/${encodeURIComponent(slug)}`);

  return [...storefrontPaths, ...productPaths].map((path) => ({
    url: `${siteUrl}${path}`,
  }));
}
