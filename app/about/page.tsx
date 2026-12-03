import type { Metadata } from 'next';
import TopNavBar from '@/components/TopNavBar';
import AboutClient from '@/components/AboutClient';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  alternates: { canonical: '/about' },
};

export default function AboutPage() {
  return (
    <>
      <TopNavBar />
      <AboutClient />
      <Footer />
    </>
  );
}
