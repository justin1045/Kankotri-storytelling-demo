import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { weddingData } from '../data/weddingData';

gsap.registerPlugin(ScrollTrigger);

interface CoupleStoryChapterProps {
  reducedMotion: boolean;
}

const GUJARATI_NUMERALS = ['૦૧', '૦૨', '૦૩'];

/**
 * Chapter 04: Editorial Heirloom Couple Spread.
 * Directly catches Ch. 03's vertical crimson-ivory thread at x=50% on matching
 * cotton-rag paper, presenting Meera & Aarav's families and gallery keepsakes
 * with subtle scroll-linked depth instead of boxed web cards.
 */
export function CoupleStoryChapter({ reducedMotion }: CoupleStoryChapterProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.editorial-fade').forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: 0.9,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      // Subtle luxury 3D parallax float on each heirloom portrait
      gsap.utils.toArray<HTMLElement>('.portrait-float').forEach((frame, idx) => {
        const dir = idx % 2 === 0 ? -1 : 1;
        gsap.fromTo(
          frame,
          { y: 18, rotateY: dir * 2.5 },
          {
            y: -18,
            rotateY: -dir * 2.5,
            ease: 'none',
            scrollTrigger: {
              trigger: frame,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.8,
            },
          }
        );
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  const { couple, storyMoments } = weddingData;

  return (
    <section
      id="story"
      ref={sectionRef}
      aria-label="Couple Story — Meera and Aarav"
      className="edge-feather-light"
      style={{
        position: 'relative',
        overflowX: 'clip',
        backgroundColor: '#efe9db',
        backgroundImage: "url('/assets/static/ch04_backdrop.webp')",
        backgroundRepeat: 'repeat-y',
        backgroundSize: '100% auto',
        backgroundPosition: 'top center',
        paddingTop: 52,
        paddingBottom: 72,
        paddingInline: 20,
      }}
    >
      {/* Editorial Couple Header floating gently on cotton-rag backdrop */}
      <div
        className="editorial-fade"
        style={{
          position: 'relative',
          zIndex: 5,
          background: 'radial-gradient(ellipse at center, rgba(247,242,231,0.96) 55%, rgba(247,242,231,0.72) 100%)',
          borderTop: '0.5px solid rgba(181, 138, 74, 0.55)',
          borderBottom: '0.5px solid rgba(181, 138, 74, 0.55)',
          padding: '22px 14px 20px',
          textAlign: 'center',
          marginBottom: 42,
        }}
      >
        <div style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#b83227', fontWeight: 700 }}>
          Chapter IV · વર–કન્યા પરિચય
        </div>

        <h2 className="gu-text" style={{ margin: '6px 0 0', fontSize: 30, color: '#182538', fontWeight: 700 }}>
          {couple.namesGu}
        </h2>
        <div className="en-display" style={{ fontSize: 22, fontStyle: 'italic', color: '#7d5b28', marginTop: -4 }}>
          {couple.namesEn}
        </div>

        <div className="editorial-rule" style={{ marginBlock: 14 }}>
          <span className="editorial-diamond" />
        </div>

        {/* Flanking bride & groom lineage aligned along the physical central thread */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 18,
            textAlign: 'center',
          }}
        >
          <div style={{ paddingRight: 4 }}>
            <div className="gu-ui" style={{ fontWeight: 700, fontSize: 14.5, color: '#b83227' }}>
              કન્યા · {couple.bride.firstGu}
            </div>
            <div className="en-display" style={{ fontWeight: 600, fontSize: 16, color: '#231c16' }}>
              {couple.bride.fullEn}
            </div>
            <p className="gu-ui" style={{ fontSize: 11.5, color: '#5a4e42', margin: '4px 0 2px' }}>
              {couple.bride.parentsGu}
            </p>
            <p style={{ fontSize: 11, color: '#6b5b4b', margin: 0, lineHeight: 1.4 }}>{couple.bride.parentsEn}</p>
          </div>

          <div style={{ paddingLeft: 4 }}>
            <div className="gu-ui" style={{ fontWeight: 700, fontSize: 14.5, color: '#1a4a46' }}>
              વરરાજા · {couple.groom.firstGu}
            </div>
            <div className="en-display" style={{ fontWeight: 600, fontSize: 16, color: '#231c16' }}>
              {couple.groom.fullEn}
            </div>
            <p className="gu-ui" style={{ fontSize: 11.5, color: '#5a4e42', margin: '4px 0 2px' }}>
              {couple.groom.parentsGu}
            </p>
            <p style={{ fontSize: 11, color: '#6b5b4b', margin: 0, lineHeight: 1.4 }}>{couple.groom.parentsEn}</p>
          </div>
        </div>
      </div>

      {/* Three Heirloom Museum-Matted Couple Portraits */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 44, position: 'relative', zIndex: 5 }}>
        {storyMoments.map((moment, idx) => (
          <article
            key={moment.id}
            className="editorial-fade"
            style={{
              position: 'relative',
              perspective: '900px',
            }}
          >
            {/* Tiny kanku-brass knot tying mat to the center thread */}
            <div
              aria-hidden="true"
              style={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 35% 35%, #f2d590, #b83227)',
                border: '1.5px solid #f7f2e7',
                boxShadow: '0 2px 8px rgba(35, 28, 22, 0.28)',
                margin: '0 auto 10px',
              }}
            />

            <div
              className="portrait-float"
              style={{
                background: '#f7f2e7',
                padding: '10px 10px 14px',
                border: '0.5px solid rgba(181, 138, 74, 0.65)',
                boxShadow: '0 22px 46px rgba(24, 37, 56, 0.14)',
              }}
            >
              <div
                style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '3 / 4',
                  overflow: 'hidden',
                  border: '0.5px solid rgba(181, 138, 74, 0.35)',
                }}
              >
                <img
                  src={moment.image}
                  alt={`${moment.titleEn} — ${couple.namesEn}`}
                  loading="lazy"
                  decoding="async"
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    objectPosition: moment.focalPoint,
                    display: 'block',
                  }}
                />
              </div>

              <div style={{ paddingTop: 12, paddingInline: 4, textAlign: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                  <span className="gu-ui" style={{ fontSize: 12, fontWeight: 700, color: '#b58a4a' }}>
                    {GUJARATI_NUMERALS[idx] ?? ''}
                  </span>
                  <span style={{ fontSize: 10, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#b83227', fontWeight: 700 }}>
                    {moment.yearTag}
                  </span>
                </div>

                <h3 className="gu-text" style={{ margin: '2px 0 0', fontSize: 20, color: '#182538', fontWeight: 700 }}>
                  {moment.titleGu}
                </h3>
                <div className="en-display" style={{ fontSize: 16, fontStyle: 'italic', color: '#7d5b28', marginTop: -2 }}>
                  {moment.titleEn}
                </div>
                <p style={{ margin: '6px auto 0', maxWidth: 320, fontSize: 12.5, lineHeight: 1.55, color: '#5a4e42' }}>
                  {moment.caption}
                </p>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
