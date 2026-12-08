import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type Lenis from 'lenis';
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  Check,
  ChevronDown,
  Share2,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { assetUrl, weddingData } from './data/weddingData';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { SoundSceneKey, useAmbientAudio } from './hooks/useAmbientAudio';
import { EditorialCursor } from './components/EditorialCursor';
import { SequenceStage } from './components/SequenceStage';
import { RooftopToFamilyStage, TwistedSilkCord } from './components/RooftopToFamilyStage';
import { CoupleStoryChapter } from './components/CoupleStoryChapter';
import { CeremonyLeaves } from './components/CeremonyLeaves';
import { ScheduleSection } from './components/ScheduleSection';
import { QuickScheduleModal } from './components/QuickScheduleModal';

const CoverTactileCanvas = lazy(() =>
  import('./components/CoverTactileCanvas').then((m) => ({ default: m.CoverTactileCanvas }))
);
const StudioRoute = lazy(() =>
  import('./components/StudioRoute').then((m) => ({ default: m.StudioRoute }))
);

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export default function App() {
  const isStudioRoute =
    typeof window !== 'undefined' && window.location.pathname.startsWith('/studio');

  if (isStudioRoute) {
    return (
      <Suspense
        fallback={
          <div className="cotton-grain" style={{ minHeight: '100svh', display: 'grid', placeItems: 'center', color: '#7d5b28' }}>
            Loading Kankotri Studio...
          </div>
        }
      >
        <StudioRoute />
      </Suspense>
    );
  }

  return <GuestInvitationView />;
}

type DockSection = 'cover' | 'story' | 'schedule' | 'venues';

function GuestInvitationView() {
  const reducedMotion = usePrefersReducedMotion();

  const shellRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const coverProgressRef = useRef(0);
  const ch01TopTitleRef = useRef<HTMLDivElement | null>(null);
  const ch01InnerCardRef = useRef<HTMLDivElement | null>(null);
  const ch01WaxSealRef = useRef<HTMLButtonElement | null>(null);

  const envelopeOpenedRef = useRef(false);

  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [isNocturnal, setIsNocturnal] = useState(false);
  const [coverTouched, setCoverTouched] = useState(false);
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [filmPlaying, setFilmPlaying] = useState(false);
  const [dockOverCompactContent, setDockOverCompactContent] = useState(true);
  const [activeDockTab, setActiveDockTab] = useState<DockSection>('cover');
  const [aPlusMode, setAPlusMode] = useState(false);
  const [audioScene, setAudioScene] = useState<SoundSceneKey>('kankotri');
  const [copiedInvite, setCopiedInvite] = useState(false);

  const { soundEnabled, toggleSound } = useAmbientAudio(audioScene);

  const guestParam =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('to') ||
        new URLSearchParams(window.location.search).get('guest')
      : null;

  useEffect(() => {
    document.documentElement.classList.toggle('a-plus-mode', aPlusMode);
  }, [aPlusMode]);

  // Trigger lightweight cover frame pre-fetch on first intent (scroll, hover, pointerdown, touch)
  useEffect(() => {
    if (reducedMotion || coverTouched) return;
    const awaken = () => setCoverTouched(true);
    window.addEventListener('scroll', awaken, { passive: true, once: true });
    window.addEventListener('pointerdown', awaken, { passive: true, once: true });
    window.addEventListener('touchstart', awaken, { passive: true, once: true });
    return () => {
      window.removeEventListener('scroll', awaken);
      window.removeEventListener('pointerdown', awaken);
      window.removeEventListener('touchstart', awaken);
    };
  }, [coverTouched, reducedMotion]);

  // Refresh ScrollTrigger ONLY on horizontal shell width changes (fixes orientation/viewport shifts with 0 mobile bar jitter)
  useEffect(() => {
    const shell = shellRef.current;
    if (!shell || typeof ResizeObserver === 'undefined') return;
    let lastW = Math.round(shell.getBoundingClientRect().width);
    const ro = new ResizeObserver((entries) => {
      const nextW = Math.round(entries[0]?.contentRect.width ?? lastW);
      if (Math.abs(nextW - lastW) > 2) {
        lastW = nextW;
        ScrollTrigger.refresh(true);
      }
    });
    ro.observe(shell);
    return () => ro.disconnect();
  }, []);

  // Unified GSAP + Desktop-only Lenis clock (keeps mobile native inertial touch 100% pure!)
  useEffect(() => {
    if (reducedMotion) return;
    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches;
    if (!isFinePointer) {
      const onResize = () => ScrollTrigger.refresh();
      window.addEventListener('orientationchange', onResize, { passive: true });
      return () => window.removeEventListener('orientationchange', onResize);
    }

    let destroyed = false;
    let cleanup: (() => void) | undefined;

    import('lenis').then(({ default: LenisCtor }) => {
      if (destroyed) return;
      const lenis = new LenisCtor({
        lerp: 0.088,
        smoothWheel: true,
        syncTouch: false,
      });
      lenisRef.current = lenis;
      lenis.on('scroll', ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const handleAnchorClick = (e: MouseEvent) => {
        const anchor = (e.target as HTMLElement | null)?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
        if (!anchor) return;
        const hashId = anchor.getAttribute('href')?.slice(1);
        if (!hashId) return;
        const target = document.getElementById(hashId);
        if (!target) return;
        e.preventDefault();
        lenis.scrollTo(target, { duration: 1.05 });
      };
      document.addEventListener('click', handleAnchorClick);

      cleanup = () => {
        document.removeEventListener('click', handleAnchorClick);
        lenisRef.current = null;
        gsap.ticker.remove(tick);
        lenis.destroy();
      };
    });

    return () => {
      destroyed = true;
      cleanup?.();
    };
  }, [reducedMotion]);

  useEffect(() => {
    const refreshId = window.setTimeout(() => {
      ScrollTrigger.refresh();
      const rawHash = window.location.hash?.replace(/^#/, '');
      if (rawHash) {
        const el = document.getElementById(rawHash);
        if (el) {
          const y = el.getBoundingClientRect().top + window.scrollY;
          window.scrollTo({ top: Math.max(0, y), behavior: 'auto' });
        }
      }
    }, 340);

    const ctx = gsap.context(() => {
      // Hairline scroll progress thread inside top bar (pure GPU transform scaleX)
      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          if (progressBarRef.current) {
            progressBarRef.current.style.transform = `scaleX(${self.progress.toFixed(4)})`;
          }
        },
      });

      const bindRange = (
        id: string,
        night: boolean | 'preserve',
        audio: SoundSceneKey,
        dockSection: DockSection,
        yieldDock = false
      ) => {
        const el = document.getElementById(id);
        if (!el) return;
        const apply = () => {
          if (night !== 'preserve') setIsNocturnal(night);
          setAudioScene(audio);
          setActiveDockTab(dockSection);
          setDockOverCompactContent(yieldDock);
        };
        ScrollTrigger.create({
          trigger: el,
          start: 'top center',
          end: 'bottom center',
          onEnter: apply,
          onEnterBack: apply,
        });
      };

      bindRange('top', false, 'kankotri', 'cover', true);
      bindRange('ganesh-scene', false, 'kankotri', 'story', true);
      bindRange('kites-scene', false, 'morning', 'story', false);
      bindRange('story', false, 'morning', 'story', false);
      bindRange('family-scene', false, 'morning', 'story', false);
      bindRange('courtyard-scene', 'preserve', 'morning', 'story', false);
      bindRange('jaan-scene', true, 'jaan', 'story', false);
      bindRange('mandap-scene', true, 'mandap', 'story', true);
      bindRange('schedule', false, 'mandap', 'schedule', false);
      bindRange('venues', false, 'mandap', 'venues', false);
      bindRange('blessings', false, 'mandap', 'schedule', true);
    });

    return () => {
      window.clearTimeout(refreshId);
      ctx.revert();
    };
  }, []);

  const handleCh01Scrub = useCallback((d: number) => {
    coverProgressRef.current = d;

    if (ch01WaxSealRef.current) {
      const sealOp = d <= 0.04 ? 1 : clamp01(1 - (d - 0.04) / 0.12);
      ch01WaxSealRef.current.style.opacity = sealOp.toFixed(3);
      ch01WaxSealRef.current.style.pointerEvents = sealOp > 0.2 ? 'auto' : 'none';
      ch01WaxSealRef.current.tabIndex = sealOp > 0.2 ? 0 : -1;
    }

    const titleOut = clamp01(1 - (d - 0.16) / 0.24);
    if (ch01TopTitleRef.current) {
      ch01TopTitleRef.current.style.opacity = titleOut.toFixed(3);
      ch01TopTitleRef.current.style.transform = `translate3d(0, ${(-(1 - titleOut) * 14).toFixed(1)}px, 0)`;
    }

    const innerIn = clamp01((d - 0.56) / 0.16);
    if (ch01InnerCardRef.current) {
      ch01InnerCardRef.current.style.opacity = innerIn.toFixed(3);
      const s = 0.94 + innerIn * 0.06;
      ch01InnerCardRef.current.style.transform = `translate3d(0, -50%, 0) scale3d(${s.toFixed(3)}, ${s.toFixed(3)}, 1)`;
    }

    const openedNow = d >= 0.62;
    if (openedNow !== envelopeOpenedRef.current) {
      envelopeOpenedRef.current = openedNow;
      setEnvelopeOpened(openedNow);
    }
  }, []);

  const scrollToTarget = useCallback(
    (targetId: string) => {
      setQuickModalOpen(false);
      const el = document.getElementById(targetId);
      if (!el) return;
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(el, { duration: 1.05 });
        return;
      }
      const y = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: Math.max(0, y), behavior: reducedMotion ? 'auto' : 'smooth' });
    },
    [reducedMotion]
  );

  // Shared opening sequence triggered by BOTH burgundy wax seal and Open Invite button
  const handleOpenEnvelope = useCallback(() => {
    if (reducedMotion) {
      scrollToTarget('ganesh-scene');
      return;
    }
    setCoverTouched(true);
    const unfoldTargetY = Math.round((document.getElementById('top')?.offsetHeight ?? window.innerHeight) * 0.52);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(unfoldTargetY, { duration: 1.0 });
    } else {
      window.scrollTo({ top: unfoldTargetY, behavior: 'smooth' });
    }
  }, [reducedMotion, scrollToTarget]);

  const handleShareInvite = async () => {
    const shareText = `${weddingData.brand.shreeGanesh}\n${weddingData.brand.kankotriLabel} — ${weddingData.couple.namesGu} (${weddingData.couple.namesEn})\n${weddingData.weddingDates.summaryEn} · ${weddingData.weddingDates.cityEn}`;
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: weddingData.brand.gujaratiTitle, text: shareText, url });
        return;
      } catch {
        // Fallback
      }
    }
    try {
      await navigator.clipboard.writeText(`${shareText}\n${url}`);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 2400);
    } catch {
      // Ignore
    }
  };

  const showOpenedEnvelope = reducedMotion || envelopeOpened;

  return (
    <>
      <EditorialCursor reducedMotion={reducedMotion} />

      <header className={`top-crest-bar ${isNocturnal ? 'is-nocturnal' : ''}`}>
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget('top');
          }}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            textDecoration: 'none',
            color: 'inherit',
            minWidth: 0,
          }}
        >
          <span className="gu-ui" style={{ fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap' }}>
            {weddingData.brand.gujaratiTitle}
          </span>
          <span style={{ opacity: 0.4, fontSize: 12 }}>·</span>
          <span className="en-display" style={{ fontSize: 16, fontStyle: 'italic', whiteSpace: 'nowrap' }}>
            M &amp; A
          </span>
        </a>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute ambient sound' : 'Play ambient wedding sound'}
            title={soundEnabled ? 'Sound On' : 'Sound Off'}
            className="kankotri-icon-btn"
          >
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>

          <button
            type="button"
            onClick={() => setQuickModalOpen(true)}
            data-cursor="SCHEDULE"
            className="kankotri-btn kankotri-btn-brass"
            style={{ padding: '7px 14px', fontSize: 12, minHeight: 38 }}
          >
            <CalendarDays size={13} color={isNocturnal ? '#ffcf7d' : '#b83227'} />
            <span>કાર્યક્રમ જુઓ</span>
          </button>
        </div>

        {/* Hairline silk-thread reading progress */}
        <div ref={progressBarRef} className="scroll-thread-progress" aria-hidden="true" />
      </header>

      <QuickScheduleModal
        open={quickModalOpen}
        onClose={() => setQuickModalOpen(false)}
        onJumpToFullSchedule={() => scrollToTarget('schedule')}
        onJumpToVenues={() => scrollToTarget('venues')}
      />

      <main ref={shellRef} className="kankotri-shell cotton-grain">
        {/* CHAPTER 01: Tactile Opening Cover (Full-Bleed on Mobile, Architectural Split Spread on Desktop) */}
        <SequenceStage
          id="top"
          className="cover-stage-wrap"
          mediaClassName="stage-frame-box cover-media-pane"
          seqName="ch01"
          frameCount={28}
          posterSrc={assetUrl('/assets/posters/ch01_poster.webp')}
          reducedEndPosterSrc={assetUrl('/assets/posters/ch01_end_poster.webp')}
          posterAlt="Handcrafted ivory cotton-rag Gujarati wedding kankotri sealed with crimson wax and braided thread"
          eager
          pinned
          loadFrames={coverTouched}
          showEndPoster={envelopeOpened}
          pinRunway="+=75%"
          motionFinishAt={0.72}
          scaleDrift={0.03}
          reducedMotion={reducedMotion}
          onScrub={handleCh01Scrub}
          mediaOverlay={
            <>
              {/* Three.js Cover Tactile Sunbeam & Wax Rim Light */}
              {coverTouched && !reducedMotion && (
                <Suspense fallback={null}>
                  <CoverTactileCanvas
                    coverProgressRef={coverProgressRef}
                    envelopeOpened={showOpenedEnvelope}
                    reducedMotion={reducedMotion}
                  />
                </Suspense>
              )}

              {/* Direct Tappable & Keyboard-Accessible Crimson Wax Seal Button */}
              {!reducedMotion && (
                <button
                  ref={ch01WaxSealRef}
                  type="button"
                  data-seal="true"
                  data-cursor="UNSEAL"
                  onClick={handleOpenEnvelope}
                  className="wax-seal-btn"
                  aria-label="Break burgundy wax seal and open wedding invitation"
                >
                  <span className="gu-text" style={{ fontSize: 13, fontWeight: 700, paddingBlock: 0, lineHeight: 1 }}>
                    મ · આ
                  </span>
                  <span style={{ fontSize: 7.5, letterSpacing: '0.14em', textTransform: 'uppercase', marginTop: 2, opacity: 0.9 }}>
                    Tap
                  </span>
                </button>
              )}

              {/* Mobile Overhead Crest (hidden on >=900px split desktop) */}
              <div
                ref={ch01TopTitleRef}
                className="chapter-top-overlay scrim-top-light cover-mobile-head"
                style={{ opacity: reducedMotion ? 0 : 1, willChange: 'opacity, transform' }}
              >
                <div className="gu-ui" style={{ fontSize: 12, fontWeight: 700, color: '#b83227', letterSpacing: '0.05em' }}>
                  {weddingData.brand.shreeGanesh}
                </div>
                <h1 className="gu-text" style={{ margin: '2px 0 0', fontSize: 31, color: '#182538', fontWeight: 700 }}>
                  {weddingData.couple.namesGu}
                </h1>
                <div className="en-display" style={{ fontSize: 19, fontStyle: 'italic', color: '#7d5b28', marginTop: -2 }}>
                  {weddingData.couple.namesEn} · {weddingData.weddingDates.summaryEn}
                </div>
              </div>

              {/* Open Folio Inner Card Crest inside the Envelope Lining */}
              <div
                ref={ch01InnerCardRef}
                style={{
                  position: 'absolute',
                  top: '50%',
                  left: '26%',
                  right: '26%',
                  transform: 'translate3d(0, -50%, 0)',
                  zIndex: 8,
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  textAlign: 'center',
                  padding: '8px 10px',
                  pointerEvents: 'none',
                  opacity: reducedMotion ? 1 : 0,
                  willChange: 'opacity, transform',
                }}
              >
                {guestParam && (
                  <div
                    className="gu-ui"
                    style={{
                      fontSize: 9.5,
                      fontWeight: 700,
                      color: '#7d5b28',
                      marginBottom: 2,
                      maxWidth: '100%',
                      overflowWrap: 'anywhere',
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      lineHeight: 1.25,
                    }}
                  >
                    સ્નેહશ્રી {guestParam}
                  </div>
                )}
                <div className="gu-ui" style={{ fontSize: 'clamp(10px, 2.2vw, 11.5px)', fontWeight: 700, color: '#b83227' }}>
                  {weddingData.brand.kankotriLabel}
                </div>
                <div className="editorial-rule" style={{ marginBlock: 4 }}>
                  <span className="editorial-diamond" style={{ width: 4, height: 4 }} />
                </div>
                <div className="gu-text" style={{ fontSize: 'clamp(16px, 3vw, 20px)', fontWeight: 700, color: '#182538' }}>
                  {weddingData.couple.namesGu}
                </div>
                <div style={{ fontSize: 'clamp(9.5px, 1.8vw, 11px)', fontWeight: 600, color: '#5a4e42', marginTop: 2 }}>
                  {weddingData.weddingDates.summaryGu}
                </div>
                <div style={{ fontSize: 'clamp(9px, 1.6vw, 10.5px)', color: '#7d5b28', marginTop: 1 }}>
                  {weddingData.weddingDates.cityEn}
                </div>
              </div>

              {/* Mobile Bottom Action Cue */}
              <div
                className="scrim-bottom-light cover-mobile-foot"
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  zIndex: 8,
                  padding: '38px 18px max(22px, env(safe-area-inset-bottom))',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  gap: 10,
                  textAlign: 'center',
                }}
              >
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                  {!showOpenedEnvelope ? (
                    <button
                      type="button"
                      onClick={handleOpenEnvelope}
                      className="kankotri-btn kankotri-btn-crimson"
                      style={{ padding: '10px 18px', fontSize: 13 }}
                    >
                      <Sparkles size={13} />
                      <span>કંકોત્રી ખોલો · Open Invite</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => scrollToTarget('ganesh-scene')}
                      className="kankotri-btn kankotri-btn-crimson"
                      style={{ padding: '10px 18px', fontSize: 13 }}
                    >
                      <ArrowDown size={13} />
                      <span>વાર્તા વાંચો · Scroll Story</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => setQuickModalOpen(true)}
                    className="kankotri-btn kankotri-btn-brass"
                    style={{ padding: '10px 16px', fontSize: 13 }}
                  >
                    <CalendarDays size={13} color="#b83227" />
                    <span>કાર્યક્રમ જુઓ</span>
                  </button>
                </div>

                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11.5, color: '#5a4e42', fontWeight: 600 }}>
                  {showOpenedEnvelope ? (
                    <span className="gu-ui">વાર્તા વાંચો · Continue gently downward</span>
                  ) : (
                    <span>મહોરને સ્પર્શી દોરી છોડો · Tap the seal</span>
                  )}
                  <ChevronDown size={13} />
                </div>
              </div>
            </>
          }
        >
          {/* Desktop & Tablet Editorial Monograph Right Pane (>= 900px) */}
          <div className="cover-editorial-pane">
            {guestParam && (
              <div
                className="gu-ui"
                style={{
                  background: '#f7f2e7',
                  border: '0.5px solid rgba(181, 138, 74, 0.72)',
                  borderRadius: 999,
                  padding: '4px 14px',
                  fontSize: 12,
                  fontWeight: 700,
                  color: '#7d5b28',
                }}
              >
                સ્નેહશ્રી {guestParam}
              </div>
            )}

            <div className="editorial-kicker" style={{ color: '#b83227' }}>
              {weddingData.brand.shreeGanesh}
            </div>

            <h2
              className="gu-text"
              style={{
                margin: 0,
                fontSize: 'clamp(36px, 4.2vw, 52px)',
                color: '#182538',
                fontWeight: 700,
                lineHeight: 1.28,
              }}
            >
              {weddingData.couple.namesGu}
            </h2>

            <div
              className="en-display"
              style={{
                fontSize: 'clamp(24px, 2.6vw, 32px)',
                fontStyle: 'italic',
                color: '#7d5b28',
                marginTop: -6,
              }}
            >
              {weddingData.couple.namesEn}
            </div>

            <div className="editorial-rule" style={{ justifyContent: 'flex-start', marginBlock: 2 }}>
              <span className="editorial-diamond" />
            </div>

            <p className="readable-copy" style={{ margin: 0, color: '#5a4e42', maxWidth: 420 }}>
              {weddingData.weddingDates.summaryEn} · {weddingData.weddingDates.cityEn}. A personal Gujarati living invitation woven around one continuous silk thread — touch the wax seal or scroll gently downward to untie the story.
            </p>

            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 6 }}>
              {!showOpenedEnvelope ? (
                <button
                  type="button"
                  data-cursor="OPEN"
                  onClick={handleOpenEnvelope}
                  className="kankotri-btn kankotri-btn-crimson"
                >
                  <Sparkles size={14} />
                  <span>કંકોત્રી ખોલો · Open Invite</span>
                </button>
              ) : (
                <button
                  type="button"
                  data-cursor="READ STORY"
                  onClick={() => scrollToTarget('ganesh-scene')}
                  className="kankotri-btn kankotri-btn-crimson"
                >
                  <ArrowDown size={14} />
                  <span>વાર્તા વાંચો · Scroll Story</span>
                </button>
              )}

              <button
                type="button"
                data-cursor="MUHURAT"
                onClick={() => setQuickModalOpen(true)}
                className="kankotri-btn kankotri-btn-brass"
              >
                <CalendarDays size={14} color="#b83227" />
                <span>કાર્યક્રમ જુઓ · Quick Schedule</span>
              </button>
            </div>
          </div>
        </SequenceStage>

        {/* CHAPTER 02: Quiet Auspicious Ganesha Invocation (Split Monograph on Desktop) */}
        <section
          id="ganesh-scene"
          className="editorial-split-stage"
          aria-label="Shree Ganeshay Namah Invocation"
          style={{ backgroundColor: '#efe9db' }}
        >
          <div className="editorial-media-frame" style={{ minHeight: '72svh' }}>
            <img
              src={assetUrl('/assets/static/ch02_ganesh.webp')}
              alt="Fine antique-gold line art of Lord Ganesha seated on a lotus over handmade cotton paper"
              className="scene-poster"
              loading="lazy"
              decoding="async"
            />
            <div className="edge-feather-light" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 4 }} />

            <div className="chapter-top-overlay scrim-top-light ceremony-overlay-mobile">
              <div className="editorial-kicker" style={{ color: '#7d5b28' }}>Chapter II · મંગલાચરણ</div>
              <h2 className="gu-text" style={{ margin: '4px 0 0', fontSize: 25, color: '#b83227', fontWeight: 700 }}>
                {weddingData.brand.shreeGanesh}
              </h2>
            </div>

            <div
              className="scrim-bottom-light ceremony-overlay-mobile"
              style={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 8, padding: '28px 24px 38px', textAlign: 'center', pointerEvents: 'none' }}
            >
              <p className="gu-text" style={{ margin: 0, fontSize: 13.5, color: '#3b3229', fontWeight: 500 }}>
                {weddingData.brand.shloka}
              </p>
            </div>
          </div>

          <aside className="ceremony-aside-desktop" style={{ gap: 14 }}>
            <div className="editorial-kicker" style={{ color: '#7d5b28' }}>Chapter II · મંગલાચરણ</div>
            <h2 className="gu-text" style={{ margin: 0, fontSize: 'clamp(28px, 3vw, 38px)', color: '#b83227', fontWeight: 700 }}>
              {weddingData.brand.shreeGanesh}
            </h2>
            <div className="editorial-rule" style={{ justifyContent: 'flex-start' }}>
              <span className="editorial-diamond" />
            </div>
            <p className="gu-text" style={{ margin: 0, fontSize: 17, color: '#231c16', fontWeight: 500, maxWidth: 420 }}>
              {weddingData.brand.shloka}
            </p>
            <p className="en-display" style={{ margin: 0, fontSize: 18, fontStyle: 'italic', color: '#5a4e42', maxWidth: 400 }}>
              Invoking auspicious blessings upon two families before two separate threads become one.
            </p>
          </aside>
        </section>

        {/* CHAPTER 03 -> CHAPTER 04 SIGNATURE TRANSITION */}
        <RooftopToFamilyStage frameCount={30} guestGreeting={guestParam} reducedMotion={reducedMotion || aPlusMode} />

        {/* CHAPTER 04 Portraits, Tucked ટહુકો Card & Couple Living Reel */}
        <CoupleStoryChapter reducedMotion={reducedMotion} onFilmPlayingChange={setFilmPlaying} />

        {/* CHAPTERS 05 -> 09 + Restored Patan Patola Silk Interlude */}
        <CeremonyLeaves
          reducedMotion={reducedMotion}
          onNocturnalChange={setIsNocturnal}
          onJumpToSchedule={() => scrollToTarget('schedule')}
        />

        <ScheduleSection />

        <footer id="blessings" className="cotton-grain" style={{ paddingTop: 12, paddingBottom: 102, textAlign: 'center', paddingInline: 'clamp(16px, 4vw, 48px)' }}>
          <div style={{ maxWidth: 760, marginInline: 'auto' }}>
            {/* Returning crimson-zari silk thread tying closing marigold garland back to opening cover cord */}
            <div aria-hidden="true" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: 4 }}>
              <TwistedSilkCord height={28} />
              <div
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: '50%',
                  background: 'radial-gradient(circle at 35% 35%, #f2d590, #b83227)',
                  border: '1px solid #f7f2e7',
                }}
              />
            </div>

            <div
              style={{
                width: 'min(100%, 540px)',
                marginInline: 'auto',
                aspectRatio: '16 / 9',
                overflow: 'hidden',
                WebkitMaskImage: 'radial-gradient(ellipse 84% 78% at 50% 50%, black 56%, transparent 98%)',
                maskImage: 'radial-gradient(ellipse 84% 78% at 50% 50%, black 56%, transparent 98%)',
              }}
            >
              <img
                src={assetUrl('/assets/static/ch11_closure.webp')}
                alt="Braided kanku-ivory thread woven through Asopalav leaves, marigolds, and jasmine buds"
                loading="lazy"
                decoding="async"
                style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
              />
            </div>

            <div style={{ marginTop: 10 }}>
              <h2 className="gu-text" style={{ margin: 0, fontSize: 'clamp(22px, 3vw, 28px)', color: '#182538', fontWeight: 700 }}>
                {weddingData.closing.blessingGu}
              </h2>
              <p className="en-display" style={{ margin: '6px auto 0', maxWidth: 460, fontSize: 18, fontStyle: 'italic', color: '#5a4e42', lineHeight: 1.45 }}>
                {weddingData.closing.blessingEn}
              </p>

              {/* Elevated Family Sign-Off Seal Block */}
              <div
                style={{
                  margin: '20px auto 0',
                  maxWidth: 420,
                  padding: '16px 20px',
                  background: '#f7f2e7',
                  border: '1px solid rgba(181, 138, 74, 0.72)',
                  borderRadius: 12,
                  boxShadow: '0 12px 28px rgba(24, 37, 56, 0.08)',
                }}
              >
                <div className="gu-ui" style={{ fontSize: 17, fontWeight: 700, color: '#9c2219' }}>
                  {weddingData.closing.hostsGu}
                </div>
                <div style={{ fontSize: 13.5, color: '#6b532f', fontWeight: 600, marginTop: 3 }}>{weddingData.closing.hostsEn}</div>
              </div>

              <div className="editorial-rule" style={{ marginBlock: 22 }}>
                <span className="editorial-diamond" />
              </div>

              <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
                <button type="button" data-cursor="SHARE" onClick={handleShareInvite} className="kankotri-btn kankotri-btn-crimson" style={{ padding: '10px 20px' }}>
                  {copiedInvite ? <Check size={14} /> : <Share2 size={14} />}
                  <span>{copiedInvite ? 'Invite Link Copied' : 'Share Kankotri'}</span>
                </button>
                <button type="button" data-cursor="TOP" onClick={() => scrollToTarget('top')} className="kankotri-btn kankotri-btn-brass" style={{ padding: '10px 20px' }}>
                  <ArrowUp size={14} />
                  <span>ફરીથી વાંચો · Top</span>
                </button>
              </div>
            </div>
          </div>
        </footer>
      </main>

      {/* Yielding Bottom Navigation Dock + A+ Reading Mode Toggle */}
      <nav
        aria-label="Kankotri chapter navigation"
        className={`bottom-dock ${isNocturnal ? 'is-nocturnal' : ''} ${
          quickModalOpen || filmPlaying || dockOverCompactContent ? 'is-yielded' : ''
        }`}
      >
        <button
          type="button"
          onClick={() => scrollToTarget('kites-scene')}
          className={`dock-item ${activeDockTab === 'story' ? 'is-active' : ''}`}
        >
          <span>કથા · Story</span>
        </button>
        <button
          type="button"
          onClick={() => scrollToTarget('schedule')}
          className={`dock-item ${activeDockTab === 'schedule' ? 'is-active' : ''}`}
        >
          <span>કાર્યક્રમ · Schedule</span>
        </button>
        <button
          type="button"
          onClick={() => scrollToTarget('venues')}
          className={`dock-item ${activeDockTab === 'venues' ? 'is-active' : ''}`}
        >
          <span>સ્થળ · Venues</span>
        </button>
        <button
          type="button"
          onClick={() => setAPlusMode((v) => !v)}
          aria-pressed={aPlusMode}
          aria-label={aPlusMode ? 'Reset reading text size' : 'Enlarge reading text size (A+)'}
          className={`dock-aplus-btn ${aPlusMode ? 'is-active' : ''}`}
        >
          A+
        </button>
      </nav>
    </>
  );
}
