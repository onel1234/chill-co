import type { Metadata } from 'next';
import TopNavBar from '@/components/TopNavBar';
import ShopClient from '@/components/ShopClient';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  alternates: { canonical: '/shop' },
};

export default function ShopPage() {
  return (
    <>
      <TopNavBar />
      <ShopClient />
      <Footer />
    </>
  );
}
