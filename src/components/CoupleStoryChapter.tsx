import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Pause, Play, Sparkles } from 'lucide-react';
import { assetUrl, weddingData } from '../data/weddingData';
import { TwistedSilkCord } from './RooftopToFamilyStage';

interface CoupleStoryChapterProps {
  reducedMotion?: boolean;
  onFilmPlayingChange?: (playing: boolean) => void;
}

const GUJARATI_NUMERALS = ['૦૧', '૦૨', '૦૩'];

/**
 * Hairline brass-kanku knot ornament tying album plates sparsely to the center stitch.
 */
function ThreadBinduKnot() {
  return (
    <div
      aria-hidden="true"
      style={{
        width: 10,
        height: 10,
        borderRadius: '50%',
        background: 'radial-gradient(circle at 35% 35%, #f2d590, #b83227)',
        border: '1.5px solid #f7f2e7',
        boxShadow: '0 2px 8px rgba(35, 28, 22, 0.24)',
      }}
    />
  );
}

/**
 * Chapter 04: Tactile Heirloom Family Album, Tucked ટહુકો Card & On-Demand Living Film.
 * Follows immediately after RooftopToFamilyStage settles Meera & Aarav on either side of
 * the joined silk thread — zero duplicate couple header, face-safe 3:4 crops, sparse
 * stitch ties between pages, interactive pocket Tahuko slip, and lazy-mounted film reel.
 */
export function CoupleStoryChapter({
  reducedMotion = false,
  onFilmPlayingChange,
}: CoupleStoryChapterProps) {
  const { couple, storyMoments, tahuko, storyFilm } = weddingData;

  const [tahukoOpen, setTahukoOpen] = useState(Boolean(reducedMotion));
  const [filmMounted, setFilmMounted] = useState(false);
  const [filmPlaying, setFilmPlaying] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const portraitRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const video = videoRef.current;
    if (!filmMounted || !video) return;
    const pauseHidden = () => { if (document.hidden) video.pause(); };
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) video.pause();
    });
    observer.observe(video);
    document.addEventListener('visibilitychange', pauseHidden);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', pauseHidden);
    };
  }, [filmMounted]);

  const handleStartFilm = () => {
    portraitRef.current?.scrollIntoView({ block: 'center', behavior: 'instant' });
    setFilmMounted(true);
  };

  const handleCloseFilm = () => {
    setFilmMounted(false);
    setFilmPlaying(false);
    onFilmPlayingChange?.(false);
  };

  const handleVideoState = (playing: boolean) => {
    setFilmPlaying(playing);
    onFilmPlayingChange?.(playing);
  };

  return (
    <section
      id="story"
      aria-label="Family Album — Meera and Aarav"
      style={{
        position: 'relative',
        overflowX: 'clip',
        backgroundColor: '#efe9db',
        backgroundImage: `url('${assetUrl('/assets/static/ch04_backdrop.webp')}')`,
        backgroundRepeat: 'repeat-y',
        backgroundSize: '100% auto',
        backgroundPosition: 'top center',
        paddingTop: 12,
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

      {/* Continuity stitch entering directly from Family Card spine above */}
      <div
        aria-hidden="true"
        style={{
          position: 'relative',
          zIndex: 5,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginBottom: 14,
        }}
      >
        <TwistedSilkCord height={28} />
        <ThreadBinduKnot />
      </div>

      {/* Three Face-Safe 3:4 Family Album Pages + Sparse Dori Ties + Tucked ટહુકો + Couple Film */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0, position: 'relative', zIndex: 5 }}>
        {storyMoments.map((moment, idx) => (
          <div key={moment.id}>
            <article style={{ position: 'relative' }}>
              <div
                style={{
                  background: '#f7f2e7',
                  padding: '10px 10px 15px',
                  border: '0.5px solid rgba(181, 138, 74, 0.65)',
                  boxShadow: '0 16px 34px rgba(24, 37, 56, 0.11)',
                }}
              >
                <div ref={idx === 1 ? portraitRef : undefined}
                  style={{
                    position: 'relative',
                    width: '100%',
                    aspectRatio: '3 / 4',
                    overflow: 'hidden',
                    border: '0.5px solid rgba(181, 138, 74, 0.35)',
                    backgroundColor: '#e9dfd0',
                  }}
                >
                  {idx === 1 && filmMounted ? (
                    <>
                      <video ref={videoRef}
                        src={storyFilm.videoSrc}
                        poster={storyFilm.posterSrc}
                        controls
                        autoPlay
                        playsInline
                        preload="metadata"
                        onPlay={() => handleVideoState(true)}
                        onPause={() => handleVideoState(false)}
                        onEnded={() => handleVideoState(false)}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          objectPosition: '50% 25%',
                          display: 'block',
                        }}
                      />
                      <button
                        type="button"
                        onClick={handleCloseFilm}
                        className="kankotri-btn kankotri-btn-brass"
                        style={{
                          position: 'absolute',
                          top: 10,
                          right: 10,
                          padding: '5px 10px',
                          fontSize: 11,
                        }}
                        aria-label="Close video and return to still portrait"
                      >
                        {filmPlaying ? <Pause size={12} /> : <Play size={12} />}
                        <span>Still Portrait</span>
                      </button>
                    </>
                  ) : (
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
                  )}
                  {idx === 1 && !filmMounted && (
                    <div className="portrait-play">
                      <button
                        type="button"
                        onClick={handleStartFilm}
                        className="kankotri-btn kankotri-btn-crimson"
                        style={{ padding: '9px 18px', fontSize: 12.5 }}
                        aria-label={`Play ${storyFilm.titleEn} video reel`}
                      >
                        <Play size={13} fill="currentColor" />
                        <span>ફિલ્મ જુઓ · {storyFilm.durationLabel}</span>
                      </button>
                    </div>
                  )}
                </div>

                <div style={{ paddingTop: 12, paddingInline: 6, textAlign: 'center' }}>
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
                  <p className="readable-copy" style={{ margin: '6px auto 0', maxWidth: 320, color: '#5a4e42' }}>
                    {moment.caption}
                  </p>


                </div>
              </div>
            </article>

            {/* Sparse dori stitch + Tucked Interactive ટહુકો Keepsake Card after Page I */}
            {idx === 0 && (
              <>
                <div
                  aria-hidden="true"
                  style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBlock: 2 }}
                >
                  <TwistedSilkCord height={26} />
                  <ThreadBinduKnot />
                </div>

                <aside
                  aria-label="Tahuko personal note keepsake"
                  style={{
                    position: 'relative',
                    background: 'linear-gradient(155deg, #fbf7ec 0%, #f1e8d4 100%)',
                    border: '0.5px solid rgba(181, 138, 74, 0.72)',
                    borderLeft: '3px solid #9c2219',
                    borderRadius: 6,
                    padding: '14px 16px',
                    boxShadow: '0 12px 26px rgba(24, 37, 56, 0.1)',
                    textAlign: 'left',
                  }}
                >
                  {/* Decorative dori stitch loop along top-left corner edge of the tucked slip */}
                  <div
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      top: -7,
                      left: 14,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 5,
                      background: '#f7f2e7',
                      padding: '1px 8px',
                      borderRadius: 999,
                      border: '0.5px solid rgba(181, 138, 74, 0.7)',
                      fontSize: 9.5,
                      fontWeight: 700,
                      letterSpacing: '0.12em',
                      textTransform: 'uppercase',
                      color: '#b83227',
                    }}
                  >
                    <Sparkles size={10} />
                    <span>Tucked Card</span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 10,
                      marginTop: 4,
                    }}
                  >
                    <div>
                      <div className="gu-ui" style={{ fontSize: 14.5, fontWeight: 700, color: '#9c2219' }}>
                        {tahuko.labelGu}
                      </div>
                      <div className="en-display" style={{ fontSize: 13.5, fontStyle: 'italic', color: '#7d5b28' }}>
                        {tahuko.labelEn}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setTahukoOpen((v) => !v)}
                      aria-expanded={tahukoOpen}
                      className="kankotri-btn kankotri-btn-brass"
                      style={{ padding: '6px 11px', fontSize: 11.5, flexShrink: 0 }}
                    >
                      <span>{tahukoOpen ? 'સંતાડો · Fold' : 'વાંચો · Unfold'}</span>
                      {tahukoOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                    </button>
                  </div>

                  {/* Peeking Gujarati whisper even when folded; opens smoothly on click */}
                  <p
                    className="gu-text"
                    style={{
                      margin: '8px 0 0',
                      fontSize: 14,
                      color: '#182538',
                      fontWeight: 600,
                    }}
                  >
                    “{tahuko.quoteGu}”
                  </p>

                  {tahukoOpen && (
                    <div
                      style={{
                        marginTop: 8,
                        paddingTop: 8,
                        borderTop: '0.5px dashed rgba(181, 138, 74, 0.55)',
                      }}
                    >
                      <p
                        className="en-display"
                        style={{
                          margin: 0,
                          fontSize: 15,
                          fontStyle: 'italic',
                          color: '#5a4e42',
                          lineHeight: 1.48,
                        }}
                      >
                        {tahuko.quoteEn}
                      </p>
                      <div
                        className="gu-ui"
                        style={{
                          marginTop: 6,
                          fontSize: 12,
                          fontWeight: 700,
                          color: '#9c2219',
                          textAlign: 'right',
                        }}
                      >
                        {tahuko.coupleSignGu}
                      </div>
                    </div>
                  )}
                </aside>
              </>
            )}

            {/* Stitch connector between Page II and Page III */}
            {idx === 1 ? (
              <div
                aria-hidden="true"
                style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBlock: 2 }}
              >
                <TwistedSilkCord height={28} />
                <ThreadBinduKnot />
              </div>
            ) : null}
          </div>
        ))}
      </div>
    </section>
  );
}
