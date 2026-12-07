import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { weddingData } from '../data/weddingData';

gsap.registerPlugin(ScrollTrigger);

interface CoupleStoryChapterProps {
  reducedMotion: boolean;
}

/**
 * Chapter 04: Couple Introductions & Heirloom Keepsake Portraits.
 * Seamlessly catches the descending vertical kanku-ivory thread from Chapter 03
 * at dead-center (x = 50%), uniting Meera & Aarav's story and portraits.
 */
export function CoupleStoryChapter({ reducedMotion }: CoupleStoryChapterProps) {
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (reducedMotion || !sectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>('.story-reveal-item').forEach((item) => {
        gsap.fromTo(
          item,
          { opacity: 0, y: 24 },
          {
            opacity: 1,
            y: 0,
            duration: 0.75,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: item,
              start: 'top 84%',
              once: true,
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
      style={{
        position: 'relative',
        overflowX: 'clip',
        backgroundColor: '#efe9db',
        backgroundImage: "url('/assets/static/ch04_backdrop.webp')",
        backgroundRepeat: 'repeat-y',
        backgroundSize: '100% auto',
        backgroundPosition: 'top center',
        paddingTop: 28,
        paddingBottom: 56,
        paddingInline: 18,
      }}
    >
      {/* Top thread-catch header connecting seamlessly from Ch.03 kite string */}
      <div
        className="story-reveal-item"
        style={{
          position: 'relative',
          zIndex: 2,
          background: 'rgba(247, 242, 231, 0.94)',
          border: '1px solid rgba(181, 138, 74, 0.45)',
          borderRadius: 16,
          padding: '18px 16px',
          textAlign: 'center',
          boxShadow: '0 10px 28px rgba(35, 28, 22, 0.08)',
          marginBottom: 24,
        }}
      >
        <div
          style={{
            fontSize: 11,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            color: '#b83227',
            fontWeight: 700,
          }}
        >
          Chapter 04 · वर–કન્યા પરિચય
        </div>
        <h2
          className="gu-text"
          style={{
            margin: '4px 0 0',
            fontSize: 28,
            color: '#182538',
            fontWeight: 700,
          }}
        >
          {couple.namesGu}
        </h2>
        <div
          className="en-display"
          style={{
            fontSize: 21,
            fontStyle: 'italic',
            color: '#7d5b28',
            marginTop: -2,
          }}
        >
          {couple.namesEn}
        </div>

        {/* Dual family bio flanking subtle divider */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 12,
            marginTop: 14,
            paddingTop: 14,
            borderTop: '1px solid rgba(181, 138, 74, 0.3)',
            textAlign: 'left',
          }}
        >
          <div>
            <div className="gu-ui" style={{ fontWeight: 700, fontSize: 15, color: '#b83227' }}>
              કન્યા · {couple.bride.firstGu}
            </div>
            <div style={{ fontWeight: 600, fontSize: 13.5, color: '#231c16' }}>{couple.bride.fullEn}</div>
            <p className="gu-ui" style={{ fontSize: 11.5, color: '#5a4e42', margin: '4px 0 2px' }}>
              {couple.bride.parentsGu}
            </p>
            <p style={{ fontSize: 11.5, color: '#5a4e42', margin: 0, lineHeight: 1.4 }}>{couple.bride.parentsEn}</p>
          </div>
          <div style={{ borderLeft: '1px solid rgba(181, 138, 74, 0.3)', paddingLeft: 12 }}>
            <div className="gu-ui" style={{ fontWeight: 700, fontSize: 15, color: '#1a4a46' }}>
              વરરાજા · {couple.groom.firstGu}
            </div>
            <div style={{ fontWeight: 600, fontSize: 13.5, color: '#231c16' }}>{couple.groom.fullEn}</div>
            <p className="gu-ui" style={{ fontSize: 11.5, color: '#5a4e42', margin: '4px 0 2px' }}>
              {couple.groom.parentsGu}
            </p>
            <p style={{ fontSize: 11.5, color: '#5a4e42', margin: 0, lineHeight: 1.4 }}>{couple.groom.parentsEn}</p>
          </div>
        </div>
      </div>

      {/* Three realistic heirloom couple portraits pinned along the vertical cotton thread */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 24, position: 'relative', zIndex: 2 }}>
        {storyMoments.map((moment, idx) => (
          <article
            key={moment.id}
            className="story-reveal-item"
            style={{
              background: '#f7f2e7',
              border: '1px solid rgba(181, 138, 74, 0.45)',
              borderRadius: 14,
              padding: 10,
              boxShadow: '0 14px 32px rgba(24, 37, 56, 0.1)',
              transform: reducedMotion ? 'none' : idx % 2 === 0 ? 'rotate(-0.6deg)' : 'rotate(0.6deg)',
            }}
          >
            {/* Tiny kanku-brass pin dot tying photo to the center thread */}
            <div
              aria-hidden="true"
              style={{
                width: 12,
                height: 12,
                borderRadius: '50%',
                background: 'radial-gradient(circle at 35% 35%, #df8b25, #b83227)',
                border: '2px solid #f7f2e7',
                boxShadow: '0 2px 6px rgba(0,0,0,0.2)',
                margin: '-16px auto 8px',
              }}
            />
            <div
              style={{
                width: '100%',
                aspectRatio: '3 / 4',
                borderRadius: 8,
                overflow: 'hidden',
                background: '#e2d8c3',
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
            <div style={{ padding: '10px 6px 4px' }}>
              <div style={{ fontSize: 10.5, fontWeight: 700, color: '#b83227', letterSpacing: '0.08em' }}>
                {moment.yearTag}
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
                <h3 className="gu-text" style={{ margin: '2px 0 0', fontSize: 18, color: '#182538', fontWeight: 700 }}>
                  {moment.titleGu}
                </h3>
                <span className="en-display" style={{ fontSize: 15, fontStyle: 'italic', color: '#7d5b28' }}>
                  {moment.titleEn}
                </span>
              </div>
              <p style={{ margin: '4px 0 0', fontSize: 13, lineHeight: 1.5, color: '#5a4e42' }}>{moment.caption}</p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
