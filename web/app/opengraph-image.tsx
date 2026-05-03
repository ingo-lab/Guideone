// Server Component — programmatic OG image (1200x630)
import { ImageResponse } from 'next/og';

export const dynamic = 'force-static';

export const alt = 'GuideOne — 한국 임상 가이드라인, 한 손에';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OGImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: 1200,
          height: 630,
          background: 'linear-gradient(135deg, #0f7575 0%, #063c3c 100%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          justifyContent: 'center',
          padding: '80px 100px',
          fontFamily: 'sans-serif',
          position: 'relative',
        }}
      >
        {/* Background circles */}
        <div
          style={{
            position: 'absolute',
            top: -80,
            right: -80,
            width: 400,
            height: 400,
            borderRadius: '50%',
            background: 'rgba(255,255,255,0.05)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: -60,
            left: 200,
            width: 280,
            height: 280,
            borderRadius: '50%',
            background: 'rgba(5,150,105,0.2)',
          }}
        />

        {/* Badge */}
        <div
          style={{
            background: 'rgba(255,255,255,0.15)',
            color: '#a7f3d0',
            fontSize: 22,
            fontWeight: 700,
            padding: '8px 20px',
            borderRadius: 100,
            marginBottom: 28,
            display: 'flex',
            alignItems: 'center',
          }}
        >
          Beta Coming Soon
        </div>

        {/* Title */}
        <div
          style={{
            color: 'white',
            fontSize: 64,
            fontWeight: 900,
            lineHeight: 1.1,
            marginBottom: 24,
            letterSpacing: '-2px',
          }}
        >
          GuideOne
        </div>

        {/* Subtitle */}
        <div
          style={{
            color: 'rgba(255,255,255,0.8)',
            fontSize: 32,
            fontWeight: 400,
            marginBottom: 48,
            lineHeight: 1.4,
          }}
        >
          한국 임상 가이드라인, 한 손에
        </div>

        {/* Stats row */}
        <div
          style={{
            display: 'flex',
            gap: 40,
          }}
        >
          {[
            { v: '665+', l: '가이드라인' },
            { v: '45+', l: '계산기' },
            { v: '138+', l: '보험 코드' },
            { v: '5개', l: 'Regions' },
          ].map((s) => (
            <div
              key={s.l}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'flex-start',
              }}
            >
              <span
                style={{
                  color: '#6ee7b7',
                  fontSize: 36,
                  fontWeight: 900,
                  lineHeight: 1,
                }}
              >
                {s.v}
              </span>
              <span
                style={{
                  color: 'rgba(255,255,255,0.6)',
                  fontSize: 18,
                  marginTop: 4,
                }}
              >
                {s.l}
              </span>
            </div>
          ))}
        </div>
      </div>
    ),
    { ...size }
  );
}
