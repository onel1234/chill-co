import type { Product } from '../types';

// Available by direct URL only, outside the storefront and search results.
export const paymentTest: Product = {
  id: 'test-product',
  slug: 'test-product',
  name: 'test product',
  price: 50,
  description: 'Live payment test. Add one to an empty bag and choose Pay Online. No physical item will be shipped.',
  images: ['/images/chillco-new%20logo.png'],
  colors: [{ name: 'Gold', hex: '#c9a96e' }],
  sizes: ['N/A'],
  category: 'Accessories',
  collection: 'Payment test',
  isNewArrival: false,
  loyaltyPoints: 0,
};

export function isTestOrder(items: { productId: string }[]) {
  return items.length > 0 && items.every(item => item.productId === paymentTest.id);
}
