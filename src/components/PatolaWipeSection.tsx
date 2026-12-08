import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { assetUrl } from '../data/weddingData';

gsap.registerPlugin(ScrollTrigger);

interface PatolaWipeSectionProps {
  reducedMotion: boolean;
}

/**
 * Full-bleed GSAP ScrollTrigger Ch. 07 -> Ch. 08 Patan Patola Silk Interlude.
 * Coordinates on the same unified animation clock as all chapter stages.
 */
export function PatolaWipeSection({ reducedMotion }: PatolaWipeSectionProps) {
  const stageRef = useRef<HTMLElement | null>(null);
  const clothImgRef = useRef<HTMLImageElement | null>(null);
  const centerVeilRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (reducedMotion) return;
    const stage = stageRef.current;
    if (!stage) return;

    const applyProgress = (p: number) => {
      const wave = Math.sin(p * Math.PI);
      const scale = 1.12 - p * 0.12;
      const clothOpacity = 0.44 + wave * 0.5;

      if (clothImgRef.current) {
        clothImgRef.current.style.transform = `scale3d(${scale.toFixed(4)}, ${scale.toFixed(4)}, 1)`;
        clothImgRef.current.style.opacity = clothOpacity.toFixed(3);
      }
      if (centerVeilRef.current) {
        const lineScaleX = 0.65 + wave * 0.35;
        centerVeilRef.current.style.transform = `scale3d(${lineScaleX.toFixed(3)}, 1, 1)`;
      }
      if (labelRef.current) {
        const yOff = (0.5 - p) * 16;
        labelRef.current.style.transform = `translate3d(0, ${yOff.toFixed(1)}px, 0)`;
        labelRef.current.style.opacity = (0.8 + wave * 0.2).toFixed(3);
      }
    };

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: stage,
        start: 'top top',
        end: '+=105%',
        pin: true,
        pinSpacing: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        scrub: true,
        onUpdate: (self) => applyProgress(self.progress),
        onRefresh: (self) => applyProgress(self.progress),
      });
    }, stageRef);

    applyProgress(0);
    return () => ctx.revert();
  }, [reducedMotion]);

  return (
    <section
      id="patola-wipe"
      ref={stageRef}
      aria-label="Patan Patola transition between Sangeet and Jaan"
      className={reducedMotion ? 'is-nocturnal' : 'pinned-stage is-nocturnal'}
      style={{
        height: reducedMotion ? 'auto' : '100svh',
        minHeight: reducedMotion ? 260 : 560,
        paddingBlock: reducedMotion ? 36 : 0,
        background: 'linear-gradient(180deg, #0f1826 0%, #153433 50%, #0f1826 100%)',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      {/* Full-bleed woven Patan Patola tapestry */}
      <img
        ref={clothImgRef}
        src={assetUrl('/assets/static/ch07_patola_wipe.webp')}
        alt="Woven Patan Patola double-ikat silk border"
        loading="lazy"
        decoding="async"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          opacity: reducedMotion ? 0.85 : 0.44,
          willChange: reducedMotion ? 'auto' : 'transform, opacity',
        }}
      />

      {/* Seamless top/bottom indigo dissolution */}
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

      {/* Framed central brass medallion & typography */}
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
    </section>
  );
}
