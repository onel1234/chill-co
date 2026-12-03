import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';
import { siteLogoPath } from '@/lib/site';

export const size = { width: 192, height: 192 };
export const contentType = 'image/png';

export default async function Icon() {
  const image = await readFile(join(process.cwd(), 'public', siteLogoPath));
  const dataUrl = `data:image/png;base64,${image.toString('base64')}`;

  return new ImageResponse(
    <div style={{ display: 'flex', width: '100%', height: '100%', overflow: 'hidden' }}>
      {/* ImageResponse renders the embedded source directly. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={dataUrl}
        alt=""
        width={384}
        height={360}
        style={{ position: 'absolute', left: -100, top: -98 }}
      />
    </div>,
    size,
  );
}
