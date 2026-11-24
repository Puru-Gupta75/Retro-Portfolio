import { ImageResponse } from 'next/og';

export const OG_SIZE = { width: 1200, height: 630 };

/** Shared AMBER_OS-styled Open Graph card (amber on near-black, mono label). */
export function renderOgImage({ label, title, subtitle }: { label: string; title: string; subtitle?: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '72px',
          background: '#0D0D0D',
          color: '#FFB000',
          border: '12px solid #2a1d00',
          fontFamily: 'monospace',
        }}
      >
        <div style={{ display: 'flex', fontSize: 28, letterSpacing: 6, opacity: 0.85 }}>{`> ${label}`}</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div style={{ display: 'flex', fontSize: 84, fontWeight: 700, lineHeight: 1.05, color: '#FFD580' }}>{title}</div>
          {subtitle && <div style={{ display: 'flex', fontSize: 34, opacity: 0.9 }}>{subtitle}</div>}
        </div>
        <div style={{ display: 'flex', fontSize: 24, letterSpacing: 4, opacity: 0.75 }}>PURU_GUPTA // AMBER_OS</div>
      </div>
    ),
    OG_SIZE,
  );
}
