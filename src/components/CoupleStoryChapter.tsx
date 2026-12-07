import { weddingData } from '../data/weddingData';

interface CoupleStoryChapterProps {
  reducedMotion?: boolean;
}

const GUJARATI_NUMERALS = ['૦૧', '૦૨', '૦૩'];

/**
 * Chapter 04: Editorial Heirloom Couple Spread (v4).
 * Connects directly below Ch. 03's vertical center crimson-ivory thread on matching
 * cotton-rag paper. Content is always immediately crisp & legible (never hidden behind
 * late scroll-reveal triggers) with top clearance below the fixed crest bar.
 */
export function CoupleStoryChapter(_props: CoupleStoryChapterProps) {
  const { couple, storyMoments } = weddingData;

  return (
    <section
      id="story"
      aria-label="Couple Story — Meera and Aarav"
      style={{
        position: 'relative',
        overflowX: 'clip',
        backgroundColor: '#efe9db',
        backgroundImage: "url('/assets/static/ch04_backdrop.webp')",
        backgroundRepeat: 'repeat-y',
        backgroundSize: '100% auto',
        backgroundPosition: 'top center',
        paddingTop: 'max(74px, calc(env(safe-area-inset-top) + 60px))',
        paddingBottom: 68,
        paddingInline: 18,
      }}
    >
      {/* Top & bottom feather into cotton paper */}
      <div
        className="edge-feather-light"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 2 }}
        aria-hidden="true"
      />

      {/* Editorial Couple Header floating gently on cotton-rag backdrop */}
      <div
        style={{
          position: 'relative',
          zIndex: 5,
          background: 'radial-gradient(ellipse at center, rgba(247,242,231,0.97) 58%, rgba(247,242,231,0.82) 100%)',
          borderTop: '0.5px solid rgba(181, 138, 74, 0.58)',
          borderBottom: '0.5px solid rgba(181, 138, 74, 0.58)',
          padding: '22px 14px 20px',
          textAlign: 'center',
          marginBottom: 40,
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

        {/* Flanking bride & groom lineage aligned along the central physical thread */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: 16,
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
      <div style={{ display: 'flex', flexDirection: 'column', gap: 40, position: 'relative', zIndex: 5 }}>
        {storyMoments.map((moment, idx) => (
          <article key={moment.id} style={{ position: 'relative' }}>
            {/* Tiny kanku-brass knot tying mat cleanly to the central thread */}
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
              style={{
                background: '#f7f2e7',
                padding: '10px 10px 14px',
                border: '0.5px solid rgba(181, 138, 74, 0.65)',
                boxShadow: '0 16px 34px rgba(24, 37, 56, 0.12)',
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
