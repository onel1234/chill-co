import Image from 'next/image';
import { siteLogoPath, siteName } from '@/lib/site';

type SiteLogoProps = {
  className: string;
  loading?: 'eager' | 'lazy';
};

export default function SiteLogo({ className, loading }: SiteLogoProps) {
  return (
    <span className={`relative block aspect-square shrink-0 overflow-hidden mix-blend-screen ${className}`}>
      <Image
        src={siteLogoPath}
        alt={siteName}
        width={566}
        height={530}
        sizes="220px"
        loading={loading}
        className="absolute top-1/2 left-1/2 h-auto w-[200%] max-w-none -translate-x-[51%] -translate-y-[54%]"
      />
    </span>
  );
}
