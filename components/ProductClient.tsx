"use client";

import React, { useState, useEffect, useId, useRef } from 'react';
import Image from 'next/image';
import { Product } from '@/lib/types';
import { paymentTest } from '@/lib/data/paymentTest';
import { useCart } from '@/lib/context/CartContext';

interface ProductClientProps {
  product: Product;
}

export default function ProductClient({ product }: ProductClientProps) {
  const { addToCart, openCart } = useCart();
  const isTest = product.id === paymentTest.id;
  const sizeGuideDialog = useRef<HTMLDialogElement>(null);
  const sizeGuideTitleId = useId();
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [selectedSize, setSelectedSize] = useState(product.sizes[0]);
  const [isAdding, setIsAdding] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const images = product.images;
  const hasSlideshow = images.length > 1;

  useEffect(() => {
    if (!hasSlideshow) return;

    const timer = setInterval(() => {
      setActiveImageIndex((prev) => (prev + 1) % images.length);
    }, 5000);

    return () => clearInterval(timer);
  }, [hasSlideshow, images.length, activeImageIndex]);

  const goToPrevImage = () => {
    setActiveImageIndex((prev) => (prev - 1 + images.length) % images.length);
  };

  const goToNextImage = () => {
    setActiveImageIndex((prev) => (prev + 1) % images.length);
  };

  const handleAddToBag = () => {
    setIsAdding(true);
    addToCart({
      id: `${product.id}-${selectedColor.name}-${selectedSize}`,
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0],
      color: selectedColor.name,
      size: selectedSize,
      quantity: 1,
      loyaltyPoints: product.loyaltyPoints,
    });
    
    // Simulate short loading state and open cart drawer
    setTimeout(() => {
      setIsAdding(false);
      openCart();
    }, 400);
  };

  return (
    <main className="pt-[90px] pb-section-gap px-margin-mobile md:px-margin-desktop max-w-full mx-auto">
      <div className="grid grid-cols-4 md:grid-cols-12 gap-gutter">
        {/* Left Gallery Column */}
        <div className="col-span-4 md:col-span-7 flex flex-col gap-stack-md">
          <div className="bg-surface-container-low w-full aspect-[3/4] md:aspect-auto md:h-[80vh] relative group overflow-hidden">
            {images.map((img, idx) => (
              <img
                key={img}
                alt={`${product.name} view ${idx + 1}`}
                src={img}
                className={`absolute inset-0 w-full h-full object-cover object-center transition-all duration-700 group-hover:scale-105 ${
                  idx === activeImageIndex ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
                }`}
              />
            ))}
            <div className="absolute top-8 left-8 text-primary opacity-50 hidden md:block z-10 pointer-events-none">
              <svg fill="none" height="40" viewBox="0 0 40 40" width="40" xmlns="http://www.w3.org/2000/svg">
                <path d="M20 0L23.5 16.5L40 20L23.5 23.5L20 40L16.5 23.5L0 20L16.5 16.5L20 0Z" fill="currentColor"></path>
              </svg>
            </div>

            {hasSlideshow && (
              <>
                <button
                  type="button"
                  onClick={goToPrevImage}
                  aria-label="Previous image"
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 flex items-center justify-center bg-[#0d0a07]/70 hover:bg-[#0d0a07]/90 border border-[#c9a96e]/40 text-[#c9a96e] transition-opacity opacity-90 md:opacity-0 md:group-hover:opacity-100 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-xl">chevron_left</span>
                </button>
                <button
                  type="button"
                  onClick={goToNextImage}
                  aria-label="Next image"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 flex items-center justify-center bg-[#0d0a07]/70 hover:bg-[#0d0a07]/90 border border-[#c9a96e]/40 text-[#c9a96e] transition-opacity opacity-90 md:opacity-0 md:group-hover:opacity-100 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-xl">chevron_right</span>
                </button>
                <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 bg-[#0d0a07]/70 backdrop-blur-sm px-3 py-1.5 rounded-full border border-[#c9a96e]/30">
                  {images.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImageIndex(idx)}
                      aria-label={`View image ${idx + 1}`}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === activeImageIndex ? 'w-5 bg-[#c9a96e]' : 'w-2 bg-[#f0e6d3]/40 hover:bg-[#f0e6d3]/70'
                      }`}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
          {hasSlideshow && (
            <div className="grid grid-cols-4 sm:grid-cols-7 gap-2">
              {images.map((img, i) => (
                <button
                  key={img}
                  type="button"
                  onClick={() => setActiveImageIndex(i)}
                  aria-label={`Select ${product.name} image ${i + 1}`}
                  className={`bg-surface-container-low aspect-[3/4] relative overflow-hidden border transition-all cursor-pointer ${
                    i === activeImageIndex
                      ? 'border-[#c9a96e] ring-1 ring-[#c9a96e]'
                      : 'border-transparent opacity-60 hover:opacity-100'
                  }`}
                >
                  <img alt={`${product.name} thumbnail ${i + 1}`} className="w-full h-full object-cover" src={img} />
                </button>
              ))}
            </div>
          )}
        </div>
        
        {/* Right Sticky Column */}
        <div className="col-span-4 md:col-span-5 md:pl-gutter relative">
          <div className="md:sticky md:top-[120px] flex flex-col gap-stack-lg">
            <div>
              <div className="flex items-center gap-2 mb-2">
                {product.isNewArrival && (
                  <span className="font-label-caps text-label-caps text-primary border border-primary px-2 py-1">New Arrival</span>
                )}
                <span className="font-label-caps text-label-caps text-tertiary">{product.category}</span>
              </div>
              <h1 className="font-headline-lg text-headline-lg-mobile md:text-headline-lg text-on-surface mb-stack-sm uppercase">{product.name}</h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant">LKR {product.price.toLocaleString('en-LK')}</p>
            </div>
            <div>
              <p className="font-body-md text-body-md text-on-surface-variant max-w-[400px]">
                {product.description}
              </p>
            </div>
            
            {!isTest && <>
            {/* Colors */}
            <div className="flex flex-col gap-stack-sm">
              <span className="font-label-caps text-label-caps text-on-surface">Color: <span className="text-tertiary ml-1">{selectedColor.name}</span></span>
              <div className="flex gap-4">
                {product.colors.map((color) => (
                  <button 
                    key={color.name}
                    onClick={() => setSelectedColor(color)}
                    aria-label={`Select ${color.name}`} 
                    className={`w-10 h-10 rounded-full border-2 border-surface transition-all ${selectedColor.name === color.name ? 'ring-2 ring-primary ring-offset-2' : 'hover:ring-2 hover:ring-secondary-container hover:ring-offset-2 opacity-80 hover:opacity-100'}`}
                    style={{ backgroundColor: color.hex }}
                  ></button>
                ))}
              </div>
            </div>
            
            {/* Sizes */}
            <div className="flex flex-col gap-stack-sm">
              <div className="flex justify-between items-center max-w-[320px]">
                <span className="font-label-caps text-label-caps text-on-surface">Size</span>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => sizeGuideDialog.current?.showModal()}
                  className="font-label-caps text-label-caps text-tertiary underline hover:text-primary transition-colors"
                >
                  Size Guide
                </button>
              </div>
              <div className="grid grid-cols-4 gap-2 max-w-[320px]">
                {product.sizes.map((size) => (
                  <button 
                    key={size}
                    onClick={() => setSelectedSize(size)}
                    className={`py-3 border text-center font-button-text text-button-text transition-colors ${selectedSize === size ? 'border-primary bg-primary text-on-primary' : 'border-surface-variant text-on-surface hover:border-primary hover:text-primary'}`}
                  >
                    {size}
                  </button>
                ))}
              </div>
            </div>
            
            </>}
            {/* Add to Bag */}
            <div className="pt-stack-md border-t border-surface-variant max-w-[400px]">
              <button 
                onClick={handleAddToBag}
                disabled={isAdding}
                className="w-full bg-[#c9a96e] hover:bg-[#e3bd79] text-[#0d0a07] font-bold border border-[#e8d5b0]/50 shadow-[0_8px_28px_rgba(201,169,110,0.25)] py-4 px-8 font-button-text text-button-text uppercase tracking-wider active:scale-[0.98] transition-all flex justify-center items-center gap-2 cursor-pointer disabled:opacity-70 disabled:cursor-not-allowed"
              >
                <span>{isAdding ? 'Added to Bag' : 'Add to Bag'}</span>
                <span className="material-symbols-outlined text-[#0d0a07]">{isAdding ? 'check' : 'shopping_bag'}</span>
              </button>
              <p className="text-center font-label-caps text-label-caps text-on-surface-variant mt-stack-sm">{isTest ? 'No shipping fee for a test-only order' : 'Free shipping on orders over Rs. 15,000'}</p>
            </div>
          </div>
        </div>
      </div>
      {!isTest && (
        <dialog
          ref={sizeGuideDialog}
          aria-labelledby={sizeGuideTitleId}
          className="m-auto max-h-[90dvh] w-[calc(100%-2rem)] max-w-3xl overflow-y-auto rounded-lg border border-outline-variant bg-surface-container p-4 text-on-surface backdrop:bg-black/75"
        >
          <div className="mb-3 flex items-center justify-between gap-4">
            <h2 id={sizeGuideTitleId} className="font-label-caps text-label-caps">Size Guide</h2>
            <form method="dialog">
              <button type="submit" className="px-3 py-2 text-sm text-primary hover:underline">
                Close
              </button>
            </form>
          </div>
          <Image
            src="https://res.cloudinary.com/dfxolekjs/image/upload/v1797404827/Chill_Co._Vintage_T-Shirt_Size_Chart_hinps4.png"
            alt="Chill Co. Vintage T-shirt size chart"
            width={1448}
            height={1086}
            unoptimized
            className="mx-auto h-auto max-w-full"
          />
        </dialog>
      )}
    </main>
  );
}
