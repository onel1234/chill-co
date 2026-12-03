import type { Metadata } from 'next';
import dynamic from 'next/dynamic';
import TopNavBar from '@/components/TopNavBar';
import HeroSection from '@/components/HeroSection';
import MarqueeQuote from '@/components/MarqueeQuote';
import CuratedSelection from '@/components/CuratedSelection';
import { siteName, siteUrl } from '@/lib/site';

const CustomPrintSection = dynamic(() => import('@/components/CustomPrintSection'));
const OurCollections = dynamic(() => import('@/components/OurCollections'));
const RewardsProgramSection = dynamic(() => import('@/components/RewardsProgramSection'));
const Manifesto = dynamic(() => import('@/components/Manifesto'));
const Newsletter = dynamic(() => import('@/components/Newsletter'));
const Footer = dynamic(() => import('@/components/Footer'));

export const metadata: Metadata = {
  alternates: { canonical: '/' },
};

const website = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: siteName,
  url: `${siteUrl}/`,
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(website).replace(/</g, '\\u003c') }}
      />
      <TopNavBar />
      <HeroSection />
      <MarqueeQuote />
      <CuratedSelection />
      <CustomPrintSection />
      <OurCollections />
      <RewardsProgramSection />
      <Manifesto />
      <Newsletter />
      <Footer />
    </>
  );
}
