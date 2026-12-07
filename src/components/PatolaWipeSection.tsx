import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

interface PatolaWipeSectionProps {
  reducedMotion: boolean;
}

/**
 * Bespoke pinned Ch. 07 -> Ch. 08 Patan Patola silk transition.
 * Opens dynamically as a double-ikat woven curtain between twilight Sangeet
 * and the night Jaan procession, keeping typography unclipped on top.
 */
export function PatolaWipeSection({ reducedMotion }: PatolaWipeSectionProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const clothRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !wrapRef.current || !clothRef.current) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: wrapRef.current,
          start: 'top top',
          end: '+=85%',
          pin: true,
          scrub: 0.7,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      });

      tl.fromTo(
        clothRef.current,
        {
          clipPath: 'polygon(50% 38%, 62% 50%, 50% 62%, 38% 50%)',
          scale: 1.08,
        },
        {
          clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
          scale: 1,
          ease: 'none',
          duration: 0.75,
        }
      );

      if (labelRef.current) {
        tl.fromTo(
          labelRef.current,
          { opacity: 0.35, y: 12 },
          { opacity: 1, y: 0, duration: 0.45 },
          0.2
        );
      }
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
        height: reducedMotion ? 'auto' : '100svh',
        minHeight: reducedMotion ? 0 : 600,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'linear-gradient(180deg, #0f1826 0%, #163a37 50%, #0f1826 100%)',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '16 / 10',
          overflow: 'hidden',
          borderTop: '0.5px solid rgba(223, 139, 37, 0.65)',
          borderBottom: '0.5px solid rgba(223, 139, 37, 0.65)',
        }}
      >
        <div ref={clothRef} style={{ position: 'absolute', inset: 0 }}>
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
              background: 'radial-gradient(circle, rgba(15,24,38,0.68) 0%, rgba(15,24,38,0.28) 80%)',
            }}
          />
        </div>

        <div
          ref={labelRef}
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
          <div style={{ fontSize: 10, letterSpacing: '0.2em', color: '#f2d9a0', textTransform: 'uppercase', fontWeight: 700 }}>
            Patan Patola Silk Interlude
          </div>
          <span
            className="gu-text"
            style={{
              color: '#fff9ef',
              fontSize: 23,
              fontWeight: 700,
              marginTop: 4,
              textShadow: '0 2px 16px rgba(0,0,0,0.8)',
            }}
          >
            પાટણ પટોળું · સંધ્યાથી જાન સુધી
          </span>
          <span
            className="en-display"
            style={{
              color: '#f2d9a0',
              fontSize: 16,
              fontStyle: 'italic',
              textShadow: '0 2px 10px rgba(0,0,0,0.85)',
            }}
          >
            From courtyard diyas into the wedding procession
          </span>
        </div>
      </div>
    </div>
  );
}
