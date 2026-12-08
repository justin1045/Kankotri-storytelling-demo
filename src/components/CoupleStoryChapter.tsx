import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ChevronDown, ChevronUp, Pause, Play, Sparkles } from 'lucide-react';
import { assetUrl, weddingData } from '../data/weddingData';
import { TwistedSilkCord } from './RooftopToFamilyStage';

gsap.registerPlugin(ScrollTrigger);

interface CoupleStoryChapterProps {
  reducedMotion?: boolean;
  onFilmPlayingChange?: (playing: boolean) => void;
}

const GUJARATI_NUMERALS = ['૦૧', '૦૨', '૦૩'];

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
 * Chapter 04: Responsive Heirloom Family Album, Tucked ટહુકો Slip & Lazy Living Reel.
 * - Mobile (< 768px): Vertical family album stitched continuously by silk cord nodes.
 * - Tablet / Desktop (>= 768px): Staggered 2-column gallery spread pairing portrait
 *   plates alongside the handmade ટહુકો card and unhurried serif storytelling notes.
 * - Unobstructed Play control sits cleanly below Page II caption (never over faces/hands).
 */
export function CoupleStoryChapter({
  reducedMotion = false,
  onFilmPlayingChange,
}: CoupleStoryChapterProps) {
  const { couple, storyMoments, tahuko, storyFilm } = weddingData;

  const sectionRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const portraitRef = useRef<HTMLDivElement | null>(null);

  const [tahukoOpen, setTahukoOpen] = useState(Boolean(reducedMotion));
  const [filmMounted, setFilmMounted] = useState(false);
  const [filmPlaying, setFilmPlaying] = useState(false);

  // Clean GPU staggered entrance for album plates
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;
    const ctx = gsap.context(() => {
      const plates = el.querySelectorAll('.album-reveal-item');
      plates.forEach((plate) => {
        gsap.fromTo(
          plate,
          { opacity: 0, y: 26 },
          {
            opacity: 1,
            y: 0,
            duration: 0.72,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: plate,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [reducedMotion]);

  // Pause active video automatically when tab hides or viewer scrolls away
  useEffect(() => {
    const video = videoRef.current;
    if (!filmMounted || !video) return;
    const pauseHidden = () => {
      if (document.hidden) video.pause();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) video.pause();
      },
      { threshold: 0.15 }
    );
    observer.observe(video);
    document.addEventListener('visibilitychange', pauseHidden);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', pauseHidden);
    };
  }, [filmMounted]);

  const handleStartFilm = () => {
    portraitRef.current?.scrollIntoView({ block: 'center', behavior: reducedMotion ? 'auto' : 'smooth' });
    setFilmMounted(true);
    setFilmPlaying(true);
    onFilmPlayingChange?.(true);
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

  const renderMomentCard = (moment: (typeof storyMoments)[number], idx: number) => (
    <article key={moment.id} className="album-reveal-item" style={{ position: 'relative' }}>
      <div
        style={{
          background: '#f7f2e7',
          padding: '12px 12px 18px',
          border: '0.5px solid rgba(181, 138, 74, 0.65)',
          boxShadow: '0 18px 38px rgba(24, 37, 56, 0.1)',
        }}
      >
        <div
          ref={idx === 1 ? portraitRef : undefined}
          className="album-photo-frame"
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
              <video
                ref={videoRef}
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
                data-cursor="STILL"
                className="kankotri-btn kankotri-btn-brass"
                style={{
                  position: 'absolute',
                  top: 10,
                  right: 10,
                  padding: '6px 12px',
                  fontSize: 11,
                  minHeight: 36,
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
        </div>

        <div style={{ paddingTop: 14, paddingInline: 8, textAlign: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
            <span className="gu-ui" style={{ fontSize: 12.5, fontWeight: 700, color: '#b58a4a' }}>
              {GUJARATI_NUMERALS[idx] ?? ''}
            </span>
            <span className="editorial-kicker" style={{ color: '#b83227' }}>
              {moment.yearTag}
            </span>
          </div>

          <h3 className="gu-text" style={{ margin: '3px 0 0', fontSize: 21, color: '#182538', fontWeight: 700 }}>
            {moment.titleGu}
          </h3>
          <div className="en-display" style={{ fontSize: 17, fontStyle: 'italic', color: '#7d5b28', marginTop: -2 }}>
            {moment.titleEn}
          </div>
          <p className="readable-copy" style={{ margin: '7px auto 0', maxWidth: 360, color: '#5a4e42' }}>
            {moment.caption}
          </p>

          {/* Unobstructed Play button strictly below Page II caption (never covering portrait imagery) */}
          {idx === 1 && !filmMounted && (
            <div className="portrait-play">
              <button
                type="button"
                onClick={handleStartFilm}
                data-cursor="PLAY FILM"
                className="kankotri-btn kankotri-btn-crimson"
                style={{ padding: '10px 20px', fontSize: 12.5 }}
                aria-label={`Play ${storyFilm.titleEn} video reel`}
              >
                <Play size={13} fill="currentColor" />
                <span>ફિલ્મ જુઓ · {storyFilm.durationLabel}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );

  return (
    <section
      id="story"
      ref={sectionRef}
      aria-label="Family Album — Meera and Aarav"
      style={{
        position: 'relative',
        overflowX: 'clip',
        backgroundColor: '#efe9db',
        backgroundImage: `url('${assetUrl('/assets/static/ch04_backdrop.webp')}')`,
        backgroundRepeat: 'repeat-y',
        backgroundSize: '100% auto',
        backgroundPosition: 'top center',
        paddingTop: 14,
        paddingBottom: 76,
        paddingInline: 'clamp(16px, 4vw, 48px)',
      }}
    >
      <div
        className="edge-feather-light"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 2 }}
        aria-hidden="true"
      />

      {/* Continuity stitch entering directly from Family Card spine */}
      <div
        aria-hidden="true"
        style={{
          position: 'relative',
          zIndex: 5,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          marginBottom: 20,
        }}
      >
        <TwistedSilkCord height={30} />
        <ThreadBinduKnot />
      </div>

      <div className="album-gallery-grid" style={{ position: 'relative', zIndex: 5 }}>
        {/* Row 1: Page I Portrait + Interactive Tucked ટહુકો Card */}
        <div className="album-spread-row">
          {renderMomentCard(storyMoments[0], 0)}

          <div className="album-reveal-item" style={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch' }}>
            <div
              className="hide-on-desktop-stitch"
              aria-hidden="true"
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBlock: 4 }}
            >
              <TwistedSilkCord height={24} />
              <ThreadBinduKnot />
            </div>

            <aside
              aria-label="Tahuko personal note keepsake"
              style={{
                position: 'relative',
                background: 'linear-gradient(155deg, #fbf7ec 0%, #f1e8d4 100%)',
                border: '0.5px solid rgba(181, 138, 74, 0.72)',
                borderLeft: '3.5px solid #9c2219',
                borderRadius: 8,
                padding: '20px 20px 18px',
                boxShadow: '0 16px 34px rgba(24, 37, 56, 0.1)',
                textAlign: 'left',
              }}
            >
              <div
                aria-hidden="true"
                style={{
                  position: 'absolute',
                  top: -9,
                  left: 16,
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  background: '#f7f2e7',
                  padding: '2px 10px',
                  borderRadius: 999,
                  border: '0.5px solid rgba(181, 138, 74, 0.72)',
                  fontSize: 9.5,
                  fontWeight: 700,
                  letterSpacing: '0.14em',
                  textTransform: 'uppercase',
                  color: '#b83227',
                }}
              >
                <Sparkles size={10} />
                <span>Tucked Card · ટહુકો</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  marginTop: 4,
                }}
              >
                <div>
                  <div className="gu-ui" style={{ fontSize: 15.5, fontWeight: 700, color: '#9c2219' }}>
                    {tahuko.labelGu}
                  </div>
                  <div className="en-display" style={{ fontSize: 15, fontStyle: 'italic', color: '#7d5b28' }}>
                    {tahuko.labelEn}
                  </div>
                </div>

                <button
                  type="button"
                  data-cursor={tahukoOpen ? 'FOLD' : 'UNFOLD'}
                  onClick={() => setTahukoOpen((v) => !v)}
                  aria-expanded={tahukoOpen}
                  className="kankotri-btn kankotri-btn-brass"
                  style={{ padding: '7px 13px', fontSize: 11.5, flexShrink: 0 }}
                >
                  <span>{tahukoOpen ? 'સંતાડો · Fold' : 'વાંચો · Unfold'}</span>
                  {tahukoOpen ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                </button>
              </div>

              <p
                className="gu-text"
                style={{
                  margin: '12px 0 0',
                  fontSize: 15,
                  color: '#182538',
                  fontWeight: 600,
                }}
              >
                “{tahuko.quoteGu}”
              </p>

              {tahukoOpen && (
                <div
                  style={{
                    marginTop: 10,
                    paddingTop: 10,
                    borderTop: '0.5px dashed rgba(181, 138, 74, 0.55)',
                  }}
                >
                  <p
                    className="en-display"
                    style={{
                      margin: 0,
                      fontSize: 16.5,
                      fontStyle: 'italic',
                      color: '#5a4e42',
                      lineHeight: 1.5,
                    }}
                  >
                    {tahuko.quoteEn}
                  </p>
                  <div
                    className="gu-ui"
                    style={{
                      marginTop: 8,
                      fontSize: 12.5,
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
          </div>
        </div>

        {/* Inter-row Continuity Stitch */}
        <div
          aria-hidden="true"
          style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBlock: 16 }}
        >
          <TwistedSilkCord height={32} />
          <ThreadBinduKnot />
        </div>

        {/* Row 2: Page II Living Film Portrait beside Page III Lantern Portrait */}
        <div className="album-spread-row">
          {renderMomentCard(storyMoments[1], 1)}
          <div style={{ paddingTop: 0 }}>{renderMomentCard(storyMoments[2], 2)}</div>
        </div>
      </div>
    </section>
  );
}
