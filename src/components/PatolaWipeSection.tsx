import { useEffect, useRef } from 'react';

interface PatolaWipeSectionProps {
  reducedMotion: boolean;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * Full-bleed Compositor-Sticky Ch. 07 -> Ch. 08 Patan Patola Silk Interlude (v4).
 * Replaces clipped boxes with a seamless full-bleed double-ikat silk veil that expands
 * smoothly on GPU scale3d + opacity, keeping Gujarati & English calligraphy crisp at all scroll speeds.
 */
export function PatolaWipeSection({ reducedMotion }: PatolaWipeSectionProps) {
  const runwayRef = useRef<HTMLDivElement | null>(null);
  const clothImgRef = useRef<HTMLImageElement | null>(null);
  const centerVeilRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const runway = runwayRef.current;
    if (!runway) return;

    let rafId = 0;
    let inView = false;

    const update = () => {
      rafId = 0;
      const rect = runway.getBoundingClientRect();
      const vh = document.documentElement.clientHeight || window.innerHeight || 800;
      const travel = Math.max(1, rect.height - vh);
      const p = clamp01(-rect.top / travel);

      // Gentle 1.14 -> 1.0 depth breathe and peak richness around mid-interlude
      const wave = Math.sin(p * Math.PI);
      const scale = 1.12 - p * 0.12;
      const clothOpacity = 0.42 + wave * 0.52;

      if (clothImgRef.current) {
        clothImgRef.current.style.transform = `scale3d(${scale.toFixed(4)}, ${scale.toFixed(4)}, 1)`;
        clothImgRef.current.style.opacity = clothOpacity.toFixed(3);
      }
      if (centerVeilRef.current) {
        const lineScaleX = 0.65 + wave * 0.35;
        centerVeilRef.current.style.transform = `scale3d(${lineScaleX.toFixed(3)}, 1, 1)`;
      }
      if (labelRef.current) {
        const yOff = (0.5 - p) * 18;
        labelRef.current.style.transform = `translate3d(0, ${yOff.toFixed(1)}px, 0)`;
        labelRef.current.style.opacity = (0.78 + wave * 0.22).toFixed(3);
      }
    };

    const schedule = () => {
      if (!inView || rafId) return;
      rafId = requestAnimationFrame(update);
    };

    update();
    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              inView = entries.some((e) => e.isIntersecting);
              if (inView) schedule();
            },
            { rootMargin: '200px 0px' }
          )
        : null;

    io?.observe(runway);
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      io?.disconnect();
      window.removeEventListener('scroll', schedule);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [reducedMotion]);

  return (
    <div
      ref={runwayRef}
      aria-label="Patan Patola transition between Sangeet and Jaan"
      className="pin-runway is-nocturnal"
      style={!reducedMotion ? { height: '165svh' } : undefined}
    >
      <div
        className="sticky-stage is-nocturnal"
        style={{
          height: reducedMotion ? 'auto' : '100svh',
          minHeight: reducedMotion ? 240 : undefined,
          background: 'linear-gradient(180deg, #0f1826 0%, #153433 50%, #0f1826 100%)',
        }}
      >
        <div
          style={{
            position: 'relative',
            width: '100%',
            height: reducedMotion ? 240 : '100%',
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Full-bleed woven Patan Patola tapestry */}
          <img
            ref={clothImgRef}
            src="/assets/static/ch07_patola_wipe.webp"
            alt="Woven Patan Patola double-ikat silk border"
            loading="lazy"
            decoding="async"
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: reducedMotion ? 0.85 : 0.52,
              willChange: reducedMotion ? 'auto' : 'transform, opacity',
            }}
          />

          {/* Seamless top/bottom indigo dissolution + rich dark-gold centerpiece glow */}
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, #0f1826 0%, rgba(15,24,38,0.45) 26%, rgba(15,24,38,0.52) 50%, rgba(15,24,38,0.45) 74%, #0f1826 100%)',
              pointerEvents: 'none',
            }}
          />

          {/* Framed central brass medallion & typography (always legible at full brightness) */}
          <div
            ref={labelRef}
            style={{
              position: 'relative',
              zIndex: 4,
              width: 'min(90%, 360px)',
              padding: '28px 20px',
              textAlign: 'center',
              willChange: reducedMotion ? 'auto' : 'transform, opacity',
            }}
          >
            <div
              ref={centerVeilRef}
              aria-hidden="true"
              style={{
                height: '0.5px',
                background: 'linear-gradient(90deg, transparent, rgba(231, 198, 126, 0.85), transparent)',
                marginBottom: 18,
              }}
            />
            <div style={{ fontSize: 10.5, letterSpacing: '0.2em', color: '#ffcf7d', textTransform: 'uppercase', fontWeight: 700 }}>
              Patan Patola Silk Interlude
            </div>
            <span
              className="gu-text"
              style={{
                color: '#fff9ef',
                fontSize: 24,
                fontWeight: 700,
                marginTop: 6,
                textShadow: '0 2px 18px rgba(0, 0, 0, 0.88)',
              }}
            >
              પાટણ પટોળું · સંધ્યાથી જાન સુધી
            </span>
            <span
              className="en-display"
              style={{
                display: 'block',
                color: '#f2d9a0',
                fontSize: 16.5,
                fontStyle: 'italic',
                marginTop: 2,
                textShadow: '0 2px 12px rgba(0, 0, 0, 0.9)',
              }}
            >
              From courtyard diyas into the wedding procession
            </span>
            <div
              aria-hidden="true"
              style={{
                height: '0.5px',
                background: 'linear-gradient(90deg, transparent, rgba(231, 198, 126, 0.85), transparent)',
                marginTop: 18,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
