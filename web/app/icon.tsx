// Server Component — programmatic favicon
import { ImageResponse } from 'next/og';

export const dynamic = 'force-static';

export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 32,
          height: 32,
          background: '#0f7575',
          borderRadius: 8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: 'white',
          fontWeight: 900,
          fontSize: 18,
          fontFamily: 'sans-serif',
          letterSpacing: '-1px',
        }}
      >
        G
      </div>
    ),
    { ...size }
  );
}
