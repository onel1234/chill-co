import { Product } from '../types';
import { paymentTest } from './paymentTest';

export const products: Product[] = [
  {
    id: 'dutta',
    slug: 'dutta',
    name: 'Dutta',
    tagline: '“Courage Over Comfort”',
    price: 3699,
    description: 'Inspired by the legendary courage of Dutugamunu, this design reimagines bravery through bold contemporary artwork. Crafted from premium cotton in a relaxed oversized fit for exceptional comfort.',
    images: [
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797363091/WhatsApp_Image_2026-12-15_at_22.16.29_1_fkitfz.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797363090/WhatsApp_Image_2026-12-15_at_22.16.29_3_p7j82z.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797363092/WhatsApp_Image_2026-12-15_at_22.16.27_lib5hm.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797363091/WhatsApp_Image_2026-12-15_at_22.16.27_1_vbvqqc.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797363091/WhatsApp_Image_2026-12-15_at_22.16.28_j5v2zu.jpg',
    ],
    colors: [
      { name: 'Midnight Black', hex: '#1a1a1a' },
      { name: 'Ivory Cream', hex: '#E9D1AD' }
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
    tagline: '“Love Knows No Boundaries”',
    price: 3699,
    description: 'Inspired by a timeless love story that transcended social boundaries, this design captures the essence of unconditional love. Expressed through meaningful artwork on premium cotton with a relaxed oversized fit.',
    images: [
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797364219/WhatsApp_Image_2026-12-15_at_23.25.23_2_sicym4.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797364220/WhatsApp_Image_2026-12-15_at_23.25.23_1_p5lnee.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797364221/WhatsApp_Image_2026-12-15_at_23.25.22_lrnsmb.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797364221/WhatsApp_Image_2026-12-15_at_23.25.23_grn564.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797364221/WhatsApp_Image_2026-12-15_at_23.25.22_1_uwfadb.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797364222/WhatsApp_Image_2026-12-15_at_23.25.21_1_t2yu6j.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797364221/WhatsApp_Image_2026-12-15_at_23.25.22_2_ez6cdf.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797364226/WhatsApp_Image_2026-12-15_at_23.25.21_mylnle.jpg',
    ],
    colors: [
      { name: 'Midnight Black', hex: '#1a1a1a' },
      { name: 'Ivory Cream', hex: '#E9D1AD' }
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
    tagline: '“Rise Above Your Fears”',
    price: 3699,
    description: 'Inspired by Sri Lanka’s traditional mask artistry, this design embodies the power of overcoming fear. Intricate cultural details meet premium cotton and an effortlessly comfortable oversized fit.',
    images: [
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797361840/WhatsApp_Image_2026-12-15_at_21.53.12_2_qmeceh.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797361839/WhatsApp_Image_2026-12-15_at_21.53.13_bqxseo.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797361840/WhatsApp_Image_2026-12-15_at_21.53.13_2_skvjdp.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797361839/WhatsApp_Image_2026-12-15_at_21.53.14_la1v9a.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797361839/WhatsApp_Image_2026-12-15_at_21.53.12_1_tejep0.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797361839/WhatsApp_Image_2026-12-15_at_21.53.12_jop4jh.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797361839/WhatsApp_Image_2026-12-15_at_21.53.13_1_uehefj.jpg',
    ],
    colors: [
      { name: 'Midnight Black', hex: '#1a1a1a' },
      { name: 'Ivory Cream', hex: '#E9D1AD' }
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
    tagline: '“Rooted In Our Heritage”',
    price: 3699,
    description: 'A tribute to the rich cultural heritage of Sri Lanka, reimagined through contemporary streetwear. Crafted from premium cotton with an oversized silhouette for timeless style and everyday comfort.',
    images: [
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797363837/WhatsApp_Image_2026-12-15_at_23.24.45_rjbqd2.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797363835/WhatsApp_Image_2026-12-15_at_23.24.45_4_bsskt7.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797363836/WhatsApp_Image_2026-12-15_at_23.24.45_2_bsgwwa.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797363836/WhatsApp_Image_2026-12-15_at_23.24.45_1_cext0s.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797363836/WhatsApp_Image_2026-12-15_at_23.24.45_3_lm7nzu.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797363837/WhatsApp_Image_2026-12-15_at_23.24.44_debtku.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797363838/WhatsApp_Image_2026-12-15_at_23.24.44_1_qbldfv.jpg',
    ],
    colors: [
      { name: 'Midnight Black', hex: '#1a1a1a' },
      { name: 'Ivory Cream', hex: '#E9D1AD' }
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
    name: 'Chill Co. Society',
    tagline: '“More Than Just Clothing”',
    price: 3699,
    description: 'A celebration of individuality, cultural expression and belonging, brought to life through our signature artwork. Premium cotton and a comfortable oversized fit make it an everyday statement.',
    images: [
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797362619/WhatsApp_Image_2026-12-15_at_21.53.38_5_yc4hkh.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797362619/WhatsApp_Image_2026-12-15_at_21.53.38_3_szi95b.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797362622/WhatsApp_Image_2026-12-15_at_21.53.38_gop1k2.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797362617/WhatsApp_Image_2026-12-15_at_21.53.38_7_rxafpa.jpg',
      'https://res.cloudinary.com/dfxolekjs/image/upload/v1797362619/WhatsApp_Image_2026-12-15_at_21.53.38_6_yozfz8.jpg',
    ],
    colors: [
      { name: 'Midnight Black', hex: '#1a1a1a' },
      { name: 'Ivory Cream', hex: '#E9D1AD' }
    ],
    sizes: ['S', 'M', 'L', 'XL'],
    category: 'Tees',
    collection: 'Essentials',
    isNewArrival: false,
    loyaltyPoints: 10
  }
];

export const getProductBySlug = (slug: string): Product | undefined => {
  if (slug === paymentTest.slug) return paymentTest;
  return products.find(p => p.slug === slug);
};
