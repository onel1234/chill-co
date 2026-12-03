import type { Metadata } from 'next';
import TopNavBar from '@/components/TopNavBar';
import CollectionsClient from '@/components/CollectionsClient';
import Footer from '@/components/Footer';

export const metadata: Metadata = {
  alternates: { canonical: '/collections' },
};

export default function CollectionsPage() {
  return (
    <>
      <TopNavBar />
      <CollectionsClient />
      <Footer />
    </>
  );
}
