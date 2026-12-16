"use client";

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { products } from '@/lib/data/products';

const collectionSlides = {
  'Latest Drops': products.map(product => ({ src: product.images[0], name: product.name })),
  'Ceylon Culture': products.map(product => ({ src: product.images[1], name: product.name })),
};

export default function CollectionSlideshow({ collection }: { collection: keyof typeof collectionSlides }) {
  const slides = collectionSlides[collection];
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: ReturnType<typeof setInterval> | undefined;

    function updateAutoplay() {
      clearInterval(timer);
      if (!motion.matches) {
        timer = setInterval(() => {
          setActiveIndex(index => (index + 1) % slides.length);
        }, 5000);
      }
    }

    updateAutoplay();
    motion.addEventListener('change', updateAutoplay);
    return () => {
      clearInterval(timer);
      motion.removeEventListener('change', updateAutoplay);
    };
  }, [slides.length]);

  return (
    <div className="absolute inset-0">
      {slides.map(({ src, name }, index) => (
        <Image
          key={src}
          src={src}
          alt={name}
          aria-hidden={index !== activeIndex}
          fill
          sizes="(max-width: 767px) calc(100vw - 2rem), 50vw"
          className={`object-contain object-center md:object-cover motion-safe:transition-opacity motion-safe:duration-700 ${index === activeIndex ? 'opacity-100' : 'opacity-0'}`}
        />
      ))}
    </div>
  );
}
