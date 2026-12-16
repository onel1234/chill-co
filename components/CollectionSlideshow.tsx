"use client";

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { products } from '@/lib/data/products';

const collectionSlides = {
  'Latest Drops': products.map(product => ({ src: product.images[0], name: product.name })),
  'Ceylon Culture': products.map(product => ({ src: product.images[1], name: product.name })),
};

const SLIDE_TRANSITION = {
  duration: 1.1,
  ease: [0.22, 1, 0.36, 1] as const,
  zIndex: { duration: 0 },
};

export default function CollectionSlideshow({ collection }: { collection: keyof typeof collectionSlides }) {
  const slides = collectionSlides[collection];
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let timer: ReturnType<typeof setInterval> | undefined;

    function updateAutoplay() {
      clearInterval(timer);
      if (!motionQuery.matches) {
        timer = setInterval(() => {
          setActiveIndex(index => (index + 1) % slides.length);
        }, 5000);
      }
    }

    updateAutoplay();
    motionQuery.addEventListener('change', updateAutoplay);
    return () => {
      clearInterval(timer);
      motionQuery.removeEventListener('change', updateAutoplay);
    };
  }, [slides.length]);

  const activeSlide = slides[activeIndex];

  return (
    <MotionConfig reducedMotion="user">
      <div className="absolute inset-0 isolate overflow-hidden">
        {/* Keep all collection images preloaded so transitions never flash */}
        <div className="pointer-events-none absolute inset-0 opacity-0" aria-hidden="true">
          {slides.map(({ src }) => (
            <Image
              key={`preload-${src}`}
              src={src}
              alt=""
              fill
              sizes="(max-width: 767px) calc(100vw - 2rem), 50vw"
              className="object-contain object-center md:object-cover"
            />
          ))}
        </div>

        <AnimatePresence initial={false} mode="sync">
          <motion.div
            key={activeSlide.src}
            initial={{ opacity: 0, scale: 1.06, zIndex: 2 }}
            animate={{ opacity: 1, scale: 1, zIndex: 2 }}
            exit={{ opacity: 1, scale: 0.97, zIndex: 1 }}
            transition={SLIDE_TRANSITION}
            className="absolute inset-0 will-change-transform"
          >
            <Image
              src={activeSlide.src}
              alt={activeSlide.name}
              fill
              sizes="(max-width: 767px) calc(100vw - 2rem), 50vw"
              className="object-contain object-center md:object-cover"
            />
          </motion.div>
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
