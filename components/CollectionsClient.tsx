import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import CollectionSlideshow from './CollectionSlideshow';

export default function CollectionsClient() {
  return (
    <main style={{ backgroundColor: '#0d0a07', minHeight: '100vh', paddingTop: '80px', color: '#f0e6d3' }}>
      {/* Hero Section */}
      <section className="relative flex aspect-square items-center justify-center overflow-hidden md:aspect-auto md:h-[70vh] md:min-h-[500px]">
        <Image
          src="/images/collection_hero_1785312373972.jpg"
          alt="Kandyan dancer inspired streetwear collection"
          fill
          priority
          sizes="100vw"
          className="object-contain object-center opacity-60 md:object-cover"
        />
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(to bottom, rgba(13,10,7,0.8) 0%, rgba(13,10,7,0.3) 50%, rgba(13,10,7,1) 100%)',
        }} />
        
        <div className="relative z-10 max-w-[800px] px-4 text-center md:px-8">
          <p style={{ fontSize: '0.65rem', letterSpacing: '0.3em', textTransform: 'uppercase', color: '#c9a96e', fontWeight: 600, marginBottom: '1.5rem' }}>
            Est. 2024 · Designed Different
          </p>
          <h1 className="mb-6 text-[clamp(2rem,9vw,3rem)] leading-[0.9] font-extrabold tracking-[-0.02em] uppercase md:text-[clamp(3rem,8vw,6rem)]">
            <span style={{ color: '#f0e6d3', display: 'block' }}>The</span>
            <span className="gold-text" style={{ display: 'block' }}>Collections</span>
          </h1>
          <p style={{ fontSize: '0.9rem', color: 'rgba(240, 230, 211, 0.7)', maxWidth: '500px', margin: '0 auto', lineHeight: 1.8 }}>
            Pushing boundaries with innovative designs that challenge the norm. Ancient Sri Lankan heritage meets modern oversized silhouettes.
          </p>
        </div>
      </section>

      {/* Collections Grid */}
      <section className="mx-auto max-w-[1400px] px-4 py-12 md:px-8 md:py-24">
        
        {/* Collection 1: Ceylon Culture */}
        <div className="mb-12 grid grid-cols-1 items-center gap-4 md:mb-32 md:grid-cols-2 md:gap-16">
          <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-[#140d08] md:aspect-auto md:h-[600px]">
            <CollectionSlideshow collection="Ceylon Culture" />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(13,10,7,0.9), transparent)' }} />
          </div>
          <div style={{ padding: '2rem 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <span style={{ color: '#c9a96e', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.15em' }}>01</span>
              <div style={{ height: '1px', width: '40px', backgroundColor: '#7d5b31' }}></div>
              <span style={{ color: '#c9a96e', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.15em', textTransform: 'uppercase' }}>Ceylon Culture</span>
            </div>
            <h2 style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '1.5rem', lineHeight: 1 }}>
              Ceylon Culture
            </h2>
            <p style={{ color: 'rgba(240, 230, 211, 0.7)', fontSize: '0.95rem', lineHeight: 1.8, marginBottom: '2.5rem', maxWidth: '450px' }}>
              Rooted in Sri Lankan folklore, royal heritage, and traditional artistry. Heavyweight oversized silhouettes crafted to carry island stories forward — stay tuned for the reveal.
            </p>
            <Link href="/shop" className="btn-gold">
              <span>Explore Ceylon Culture</span>
            </Link>
          </div>
        </div>

        {/* Collection 2: Latest Drops */}
        <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-2 md:gap-16">
          <div className="relative aspect-[3/4] overflow-hidden rounded-sm bg-[#140d08] md:order-2 md:aspect-auto md:h-[600px]">
            <CollectionSlideshow collection="Latest Drops" />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(13,10,7,0.9), transparent)' }} />
            <div style={{ position: 'absolute', top: '2rem', right: '2rem', border: '1px solid #7d5b31', padding: '0.5rem 1rem', fontSize: '0.65rem', letterSpacing: '0.2em', color: '#c9a96e', textTransform: 'uppercase' }}>
              New Drop
            </div>
          </div>
          <div className="py-8 md:order-1">
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <span style={{ color: '#c9a96e', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.15em' }}>02</span>
              <div style={{ height: '1px', width: '40px', backgroundColor: '#7d5b31' }}></div>
              <span style={{ color: '#c9a96e', fontSize: '0.75rem', fontWeight: 600, letterSpacing: '0.15em', textTransform: 'uppercase' }}>Latest Drops</span>
            </div>
            <h2 style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '1.5rem', lineHeight: 1 }}>
              Latest Drops
            </h2>
            <p style={{ color: 'rgba(240, 230, 211, 0.7)', fontSize: '0.95rem', lineHeight: 1.8, marginBottom: '2.5rem', maxWidth: '450px' }}>
              Our upcoming release lineup featuring Dutta, Saliya Ashokamala, 18 Sanniya, Ceylon, and Chill Co Society. Stay tuned as each piece drops.
            </p>
            <Link href="/shop" className="btn-gold">
              <span>View Collection</span>
            </Link>
          </div>
        </div>

      </section>
    </main>
  );
}
