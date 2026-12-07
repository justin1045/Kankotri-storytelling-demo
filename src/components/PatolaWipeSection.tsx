import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface PatolaWipeSectionProps {
  reducedMotion: boolean;
}

/**
 * Bespoke Ch. 07 -> Ch. 08 textile transition using the woven Patan Patola silk
 * motif shared with the envelope lining and evening courtyard drape.
 * Keeps typography outside the animated clip-path so Gujarati text is never sliced.
 */
export function PatolaWipeSection({ reducedMotion }: PatolaWipeSectionProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const clothRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !wrapRef.current || !clothRef.current) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        clothRef.current,
        {
          clipPath: 'polygon(50% 35%, 68% 50%, 50% 65%, 32% 50%)',
          scale: 1.06,
        },
        {
          clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
          scale: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: wrapRef.current,
            start: 'top 90%',
            end: 'bottom 38%',
            scrub: true,
          },
        }
      );
    }, wrapRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <div
      ref={wrapRef}
      aria-label="Patan Patola transition between Sangeet and Jaan"
      style={{
        position: 'relative',
        width: '100%',
        background: 'linear-gradient(180deg, #182538 0%, #1a4a46 50%, #182538 100%)',
        paddingBlock: 18,
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '16 / 9',
          overflow: 'hidden',
          borderTop: '1px solid rgba(181, 138, 74, 0.55)',
          borderBottom: '1px solid rgba(181, 138, 74, 0.55)',
        }}
      >
        <div
          ref={clothRef}
          style={{
            position: 'absolute',
            inset: 0,
          }}
        >
          <img
            src="/assets/static/ch07_patola_wipe.webp"
            alt="Woven Patan Patola double-ikat silk border"
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            loading="lazy"
            decoding="async"
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(circle, rgba(24,37,56,0.62) 0%, rgba(24,37,56,0.28) 75%)',
            }}
          />
        </div>

        {/* Unclipped typography layer centered cleanly over the textile wipe */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            paddingInline: 24,
          }}
        >
          <span
            className="gu-text"
            style={{
              color: '#f7f2e7',
              fontSize: 20,
              fontWeight: 600,
              textShadow: '0 2px 14px rgba(0,0,0,0.75)',
            }}
          >
            પાટણ પટોળું · સંધ્યાથી જાન સુધી
          </span>
          <span
            style={{
              color: '#f2d9a0',
              fontSize: 12,
              letterSpacing: '0.07em',
              textTransform: 'uppercase',
              textShadow: '0 2px 10px rgba(0,0,0,0.8)',
            }}
          >
            Day Two Begins · The Wedding Procession
          </span>
        </div>
      </div>
    </div>
  );
}
