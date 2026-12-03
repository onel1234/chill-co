import type { Metadata } from 'next';
import { products, getProductBySlug } from '@/lib/data/products';
import { notFound } from 'next/navigation';
import ProductClient from '@/components/ProductClient';
import TopNavBar from '@/components/TopNavBar';
import Footer from '@/components/Footer';

type ProductPageProps = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return products.map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  return {
    alternates: { canonical: `/product/${encodeURIComponent(slug)}` },
  };
}

export default async function ProductPage(props: ProductPageProps) {
  const params = await props.params;
  const product = getProductBySlug(params.slug);

  if (!product) {
    notFound();
  }

  return (
    <>
      <header className="absolute inset-x-0 top-0 z-50">
        <TopNavBar />
      </header>
      <ProductClient product={product} />
      <Footer />
    </>
  );
}
