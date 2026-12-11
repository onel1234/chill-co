import { Product } from '../types';

export const products: Product[] = [
  {
    id: 'dutta',
    slug: 'dutta',
    name: 'Dutta',
    price: 3299,
    description: 'Inspired by royal Sri Lankan heritage. Crafted from premium heavyweight cotton with an oversized streetwear silhouette. Coming soon — stay tuned.',
    images: [
      '/images/stay-tuned.jpg',
    ],
    colors: [
      { name: 'Ceylon Cinnamon', hex: '#7d5b31' },
      { name: 'Midnight Black', hex: '#1a1a1a' }
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    category: 'Tees',
    collection: 'The Signature Series',
    isNewArrival: true,
    loyaltyPoints: 10
  },
  {
    id: 'saliya-ashokamala',
    slug: 'saliya-ashokamala',
    name: 'Saliya Ashokamala',
    price: 3299,
    description: 'A timeless tale woven into modern heavyweight cotton. Relaxed oversized fit celebrating iconic island folklore. Coming soon — stay tuned.',
    images: [
      '/images/stay-tuned.jpg',
    ],
    colors: [
      { name: 'Off-White', hex: '#F0EAD6' },
      { name: 'Ceylon Cinnamon', hex: '#7d5b31' }
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    category: 'Tees',
    collection: 'The Signature Series',
    isNewArrival: true,
    loyaltyPoints: 10
  },
  {
    id: '18-sanniya',
    slug: '18-sanniya',
    name: '18 Sanniya',
    price: 3299,
    description: 'Bold expression rooted in traditional Sri Lankan mask artistry, reimagined on heavyweight cotton. Coming soon — stay tuned.',
    images: [
      '/images/stay-tuned.jpg',
    ],
    colors: [
      { name: 'Pure Black', hex: '#111111' },
      { name: 'Heather Grey', hex: '#9CA3AF' }
    ],
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    category: 'Tees',
    collection: 'Urban Kinetic',
    isNewArrival: true,
    loyaltyPoints: 10
  },
  {
    id: 'ceylon',
    slug: 'ceylon',
    name: 'Ceylon',
    price: 3299,
    description: 'An ode to the island. Premium heavyweight cotton, clean architectural lines, and effortless everyday drape. Coming soon — stay tuned.',
    images: [
      '/images/stay-tuned.jpg',
    ],
    colors: [
      { name: 'Stone Grey', hex: '#8C8C8C' },
      { name: 'Dark Olive', hex: '#4a4a2a' }
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    category: 'Tees',
    collection: 'Essentials',
    isNewArrival: false,
    loyaltyPoints: 10
  },
  {
    id: 'chill-co-society',
    slug: 'chill-co-society',
    name: 'Chill Co Society',
    price: 3299,
    description: 'The flagship emblem of Chill Co. Heavyweight cotton, oversized silhouette, built for the society. Coming soon — stay tuned.',
    images: [
      '/images/stay-tuned.jpg',
    ],
    colors: [
      { name: 'Pure Black', hex: '#111111' },
      { name: 'Pure White', hex: '#FFFFFF' }
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    category: 'Tees',
    collection: 'Essentials',
    isNewArrival: false,
    loyaltyPoints: 10
  }
];

export const getProductBySlug = (slug: string): Product | undefined => {
  return products.find(p => p.slug === slug);
};
