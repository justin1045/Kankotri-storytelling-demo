import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  ArrowUp,
  CalendarDays,
  Check,
  ChevronDown,
  MapPin,
  Share2,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { assetUrl, weddingData } from './data/weddingData';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { SoundSceneKey, useAmbientAudio } from './hooks/useAmbientAudio';
import { SequenceStage } from './components/SequenceStage';
import { RooftopToFamilyStage, TwistedSilkCord } from './components/RooftopToFamilyStage';
import { CoupleStoryChapter } from './components/CoupleStoryChapter';
import { PatolaWipeSection } from './components/PatolaWipeSection';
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
  const coverProgressRef = useRef(0);
  const ch01TopTitleRef = useRef<HTMLDivElement | null>(null);
  const ch01InnerCardRef = useRef<HTMLDivElement | null>(null);
  const ch01WaxSealRef = useRef<HTMLButtonElement | null>(null);
  const ch06PlateRef = useRef<HTMLDivElement | null>(null);
  const ch07PlateRef = useRef<HTMLDivElement | null>(null);
  const ch09KnotRef = useRef<HTMLDivElement | null>(null);
  const ch09MandapRef = useRef<HTMLDivElement | null>(null);
  const ch09BottomRef = useRef<HTMLDivElement | null>(null);

  const envelopeOpenedRef = useRef(false);
  const courtyardNightRef = useRef(false);

  const [envelopeOpened, setEnvelopeOpened] = useState(false);
  const [courtyardNight, setCourtyardNight] = useState(false);
  const [isNocturnal, setIsNocturnal] = useState(false);
  const [mountThreeLayer, setMountThreeLayer] = useState(false);
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [filmPlaying, setFilmPlaying] = useState(false);
  const [dockOverCompactContent, setDockOverCompactContent] = useState(true);
  const [activeDockTab, setActiveDockTab] = useState<DockSection>('cover');
  const [aPlusMode, setAPlusMode] = useState(false);
  const [audioScene, setAudioScene] = useState<SoundSceneKey>('kankotri');
  const [copiedInvite, setCopiedInvite] = useState(false);

  const { soundEnabled, toggleSound } = useAmbientAudio(audioScene);

  // Personalized guest name via ?to= or ?guest=
  const guestParam =
    typeof window !== 'undefined'
      ? new URLSearchParams(window.location.search).get('to') ||
        new URLSearchParams(window.location.search).get('guest')
      : null;

  useEffect(() => {
    document.documentElement.classList.toggle('a-plus-mode', aPlusMode);
  }, [aPlusMode]);

  useEffect(() => {
    if (reducedMotion) return;
    const tId = window.setTimeout(() => setMountThreeLayer(true), 600);
    return () => window.clearTimeout(tId);
  }, [reducedMotion]);

  // Refresh ScrollTrigger ONLY on horizontal shell width changes (eliminates 360<->390 right pin gap while avoiding URL bar resize jumps)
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

  // Unified GSAP + Desktop-only Lenis clock (keeps mobile native touch responsive!)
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

    import('lenis').then(({ default: Lenis }) => {
      if (destroyed) return;
      const lenis = new Lenis({ duration: 1.05, smoothWheel: true, syncTouch: false });
      lenis.on('scroll', ScrollTrigger.update);
      const tick = (time: number) => lenis.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      cleanup = () => {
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
    }, 320);

    const ctx = gsap.context(() => {
      const bindRange = (
        id: string,
        night: boolean | 'courtyard',
        audio: SoundSceneKey,
        dockSection: DockSection,
        yieldDock = false
      ) => {
        const el = document.getElementById(id);
        if (!el) return;
        const apply = () => {
          const nextNight = night === 'courtyard' ? courtyardNightRef.current : night;
          setIsNocturnal(nextNight);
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
      bindRange('courtyard-scene', 'courtyard', 'morning', 'story', false);
      bindRange('jaan-scene', true, 'jaan', 'story', false);
      bindRange('mandap-scene', true, 'mandap', 'story', true);
      bindRange('schedule', false, 'mandap', 'schedule', false);
      bindRange('venues', false, 'mandap', 'venues', false);
      bindRange('blessings', false, 'mandap', 'schedule', false);
    });

    return () => {
      window.clearTimeout(refreshId);
      ctx.revert();
    };
  }, []);

  const handleCh01Scrub = useCallback((d: number) => {
    coverProgressRef.current = d;

    // Fade & lift seal button out immediately as cord releases [0..0.14]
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

  const handleCourtyardScrub = useCallback((d: number) => {
    const ch06Op = d <= 0.42 ? 1 : clamp01(1 - (d - 0.42) / 0.10);
    const ch07Op = d < 0.56 ? 0 : clamp01((d - 0.56) / 0.10);

    if (ch06PlateRef.current) ch06PlateRef.current.style.opacity = ch06Op.toFixed(3);
    if (ch07PlateRef.current) ch07PlateRef.current.style.opacity = ch07Op.toFixed(3);

    const nightNow = d >= 0.54;
    if (nightNow !== courtyardNightRef.current) {
      courtyardNightRef.current = nightNow;
      setCourtyardNight(nightNow);
      setIsNocturnal(nightNow);
      setAudioScene(nightNow ? 'jaan' : 'morning');
    }
  }, []);

  const handleMandapScrub = useCallback((d: number) => {
    const knotOp = d <= 0.28 ? 1 : clamp01(1 - (d - 0.28) / 0.08);
    const mandapOp = d < 0.41 ? 0 : clamp01((d - 0.41) / 0.11);
    const bottomOp = 0.72 + mandapOp * 0.28;

    if (ch09KnotRef.current) ch09KnotRef.current.style.opacity = knotOp.toFixed(3);
    if (ch09MandapRef.current) ch09MandapRef.current.style.opacity = mandapOp.toFixed(3);
    if (ch09BottomRef.current) ch09BottomRef.current.style.opacity = bottomOp.toFixed(3);
  }, []);

  const scrollToTarget = useCallback(
    (targetId: string) => {
      setQuickModalOpen(false);
      const el = document.getElementById(targetId);
      if (!el) return;
      const y = el.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: Math.max(0, y), behavior: reducedMotion ? 'auto' : 'smooth' });
    },
    [reducedMotion]
  );

  // Triggered identically by tapping either the burgundy Wax Seal or Open Invite button!
  const handleOpenEnvelope = useCallback(() => {
    if (reducedMotion) {
      scrollToTarget('ganesh-scene');
      return;
    }
    const unfoldTargetY = Math.round(window.innerHeight * 1.12);
    window.scrollTo({ top: unfoldTargetY, behavior: 'smooth' });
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
  const showNightCourtyard = reducedMotion || courtyardNight;

  return (
    <>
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
          <span className="en-display" style={{ fontSize: 15, fontStyle: 'italic', whiteSpace: 'nowrap' }}>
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
            className="kankotri-btn kankotri-btn-brass"
            style={{ padding: '7px 13px', fontSize: 12 }}
          >
            <CalendarDays size={13} color={isNocturnal ? '#ffcf7d' : '#b83227'} />
            <span>કાર્યક્રમ જુઓ</span>
          </button>
        </div>
      </header>

      <QuickScheduleModal
        open={quickModalOpen}
        onClose={() => setQuickModalOpen(false)}
        onJumpToFullSchedule={() => scrollToTarget('schedule')}
        onJumpToVenues={() => scrollToTarget('venues')}
      />

      <main ref={shellRef} className="kankotri-shell">
        {/* CHAPTER 01: Tactile Opening Cover + Interactive Burgundy Wax Seal */}
        <SequenceStage
          id="top"
          seqName="ch01"
          frameCount={28}
          posterSrc={assetUrl('/assets/posters/ch01_poster.webp')}
          reducedEndPosterSrc={assetUrl('/assets/posters/ch01_end_poster.webp')}
          posterAlt="Handcrafted ivory cotton-rag Gujarati wedding kankotri sealed with crimson wax and braided thread"
          eager
          pinned
          pinRunway="+=140%"
          motionFinishAt={0.72}
          reducedMotion={reducedMotion}
          onScrub={handleCh01Scrub}
        >
          {/* Three.js Cover Tactile Sunbeam & Wax Rim Light (with SVG fallback) */}
          {mountThreeLayer && (
            <Suspense fallback={null}>
              <CoverTactileCanvas coverProgressRef={coverProgressRef} reducedMotion={reducedMotion} />
            </Suspense>
          )}

          {/* Direct Tappable & Keyboard-Accessible Crimson Wax Seal Button centered right on the wax artwork */}
          {!reducedMotion && (
            <button
              ref={ch01WaxSealRef}
              type="button"
              data-seal="true"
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

          {/* Top Opening Hero Lockup */}
          <div
            ref={ch01TopTitleRef}
            className="chapter-top-overlay scrim-top-light"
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

          {/* Open Folio Inner Card Crest */}
          <div
            ref={ch01InnerCardRef}
            style={{
              position: 'absolute',
              top: '50%',
              left: '24%',
              right: '24%',
              transform: 'translate3d(0, -50%, 0)',
              zIndex: 8,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: '8px 6px',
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
            <div className="gu-ui" style={{ fontSize: 'clamp(10px, 2.8vw, 11.5px)', fontWeight: 700, color: '#b83227' }}>
              {weddingData.brand.kankotriLabel}
            </div>
            <div className="editorial-rule" style={{ marginBlock: 4 }}>
              <span className="editorial-diamond" style={{ width: 4, height: 4 }} />
            </div>
            <div className="gu-text" style={{ fontSize: 'clamp(16px, 4.5vw, 19px)', fontWeight: 700, color: '#182538' }}>
              {weddingData.couple.namesGu}
            </div>
            <div style={{ fontSize: 'clamp(9.5px, 2.6vw, 11px)', fontWeight: 600, color: '#5a4e42', marginTop: 2 }}>
              {weddingData.weddingDates.summaryGu}
            </div>
            <div style={{ fontSize: 'clamp(9px, 2.4vw, 10.5px)', color: '#7d5b28', marginTop: 1 }}>
              {weddingData.weddingDates.cityEn}
            </div>
          </div>

          {/* Bottom Opening Action Cue */}
          <div
            className="scrim-bottom-light"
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
                <span>Tap the seal or scroll to untie the thread</span>
              )}
              <ChevronDown size={13} />
            </div>
          </div>
        </SequenceStage>

        {/* CHAPTER 02: Quiet Auspicious Ganesha Invocation */}
        <section
          id="ganesh-scene"
          className="pinned-stage"
          aria-label="Shree Ganeshay Namah Invocation"
          style={{ backgroundColor: '#efe9db', height: reducedMotion ? 'auto' : '94svh' }}
        >
          <div className="stage-frame-box">
            <img
              src={assetUrl('/assets/static/ch02_ganesh.webp')}
              alt="Fine antique-gold line art of Lord Ganesha seated on a lotus over handmade cotton paper"
              className="scene-poster"
              loading="lazy"
              decoding="async"
            />
            <div className="edge-feather-light" style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 4 }} />
          </div>

          <div className="chapter-top-overlay scrim-top-light">
            <div style={{ fontSize: 10, letterSpacing: '0.2em', color: '#7d5b28', fontWeight: 700, textTransform: 'uppercase' }}>
              Chapter II · મંગલાચરણ
            </div>
            <h2 className="gu-text" style={{ margin: '4px 0 0', fontSize: 25, color: '#b83227', fontWeight: 700 }}>
              {weddingData.brand.shreeGanesh}
            </h2>
          </div>

          <div
            className="scrim-bottom-light"
            style={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 8, padding: '28px 24px 36px', textAlign: 'center', pointerEvents: 'none' }}
          >
            <p className="gu-text" style={{ margin: 0, fontSize: 13.5, color: '#3b3229', fontWeight: 500 }}>
              {weddingData.brand.shloka}
            </p>
          </div>
        </section>

        {/* CHAPTER 03 -> CHAPTER 04 SIGNATURE TRANSITION PROTOTYPE */}
        <RooftopToFamilyStage frameCount={30} guestGreeting={guestParam} reducedMotion={reducedMotion} />

        {/* CHAPTER 04 Portraits, Tucked ટહુકો Card & Couple Living Reel */}
        <CoupleStoryChapter reducedMotion={reducedMotion} onFilmPlayingChange={setFilmPlaying} />

        {/* CHAPTER 05: Haveli Welcome Portal */}
        <SequenceStage
          id="family-scene"
          seqName="ch05"
          frameCount={28}
          posterSrc={assetUrl('/assets/posters/ch05_poster.webp')}
          reducedEndPosterSrc={assetUrl('/assets/posters/ch05_end_poster.webp')}
          posterAlt="Carved dark teakwood Gujarati haveli doors adorned with fresh marigold and Asopalav toran swinging open"
          pinned
          pinRunway="+=130%"
          motionFinishAt={0.82}
          reducedMotion={reducedMotion}
        >
          <div className="chapter-top-overlay scrim-top-light">
            <div style={{ fontSize: 10.5, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#b83227', fontWeight: 700 }}>
              {weddingData.familyInvite.blessingLineGu}
            </div>
            <h2 className="gu-text" style={{ margin: '3px 0 0', fontSize: 25, color: '#182538', fontWeight: 700 }}>
              {weddingData.familyInvite.headingGu}
            </h2>
            <p className="gu-ui" style={{ margin: '4px auto 0', maxWidth: 330, fontSize: 12.5, color: '#3b3229' }}>
              {weddingData.familyInvite.bodyMixed}
            </p>
          </div>
        </SequenceStage>

        {/* CHAPTER 06 -> 07: Sunlit Mehendi Courtyard -> Twilight Sangeet Diyas */}
        <SequenceStage
          id="courtyard-scene"
          seqName="ch07"
          frameCount={30}
          posterSrc={assetUrl('/assets/posters/ch06_poster.webp')}
          reducedEndPosterSrc={assetUrl('/assets/posters/ch07_poster.webp')}
          posterAlt="Traditional Gujarati haveli courtyard transitioning from afternoon Mehendi sunlight to twilight Sangeet diyas"
          nocturnal={showNightCourtyard}
          pinned
          pinRunway="+=155%"
          motionFinishAt={0.82}
          reducedMotion={reducedMotion}
          onScrub={handleCourtyardScrub}
        >
          <div ref={ch06PlateRef} className="chapter-top-overlay scrim-top-light" style={{ opacity: reducedMotion ? 0 : 1 }}>
            <div style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#1a4a46', fontWeight: 700 }}>
              Chapter VI · Saturday Morning
            </div>
            <h2 className="gu-text" style={{ margin: '2px 0 0', fontSize: 25, color: '#182538', fontWeight: 700 }}>
              {weddingData.events[0].nameGu}
            </h2>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: '#7d5b28' }}>
              {weddingData.events[0].dayLabel} · {weddingData.events[0].timeDisplay}
            </div>
          </div>

          <div ref={ch07PlateRef} className="chapter-top-overlay scrim-top-indigo" style={{ opacity: reducedMotion ? 1 : 0 }}>
            <div style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#ffcf7d', fontWeight: 700 }}>
              Chapter VII · Saturday Evening
            </div>
            <h2 className="gu-text" style={{ margin: '2px 0 0', fontSize: 25, color: '#ffffff', fontWeight: 700 }}>
              {weddingData.events[1].nameGu}
            </h2>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: '#f2d9a0' }}>
              {weddingData.events[1].dayLabel} · {weddingData.events[1].timeDisplay}
            </div>
          </div>
        </SequenceStage>

        <PatolaWipeSection reducedMotion={reducedMotion} />

        {/* CHAPTER 08: Jaan Aagman Pol Street Procession */}
        <SequenceStage
          id="jaan-scene"
          seqName="ch08"
          frameCount={30}
          posterSrc={assetUrl('/assets/posters/ch08_poster.webp')}
          reducedEndPosterSrc={assetUrl('/assets/posters/ch08_end_poster.webp')}
          posterAlt="Lantern-lit Gujarati heritage pol street with jaan procession advancing toward the marigold haveli archway"
          nocturnal
          pinned
          pinRunway="+=135%"
          motionFinishAt={0.82}
          reducedMotion={reducedMotion}
        >
          <div className="chapter-top-overlay scrim-top-indigo">
            <div style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#ffcf7d', fontWeight: 700 }}>
              Chapter VIII · Sunday Evening
            </div>
            <h2 className="gu-text" style={{ margin: '3px 0 0', fontSize: 26, color: '#ffffff', fontWeight: 700 }}>
              {weddingData.events[2].nameGu}
            </h2>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: '#f2d9a0' }}>
              {weddingData.events[2].dayLabel} · {weddingData.events[2].timeDisplay}
            </div>
          </div>
        </SequenceStage>

        {/* CHAPTER 09: Hastmelap Knot -> Mandap Muhurat Climax */}
        <SequenceStage
          id="mandap-scene"
          seqName="ch09"
          frameCount={28}
          posterSrc={assetUrl('/assets/posters/ch09_poster.webp')}
          reducedEndPosterSrc={assetUrl('/assets/posters/ch09_end_poster.webp')}
          posterAlt="Braided kanku-ivory sacred Hastmelap knot resolving into the illuminated carved teak wedding Mandap"
          nocturnal
          pinned
          pinRunway="+=150%"
          motionFinishAt={0.78}
          reducedMotion={reducedMotion}
          onScrub={handleMandapScrub}
        >
          <div ref={ch09KnotRef} className="chapter-top-overlay scrim-top-indigo" style={{ opacity: reducedMotion ? 0 : 1 }}>
            <div style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#ffcf7d', fontWeight: 700 }}>
              Chapter IX · ગાંઠ જોડવી
            </div>
            <h2 className="gu-text" style={{ margin: '3px 0 0', fontSize: 25, color: '#ffffff', fontWeight: 700 }}>
              છેડાછેડી અને સપ્તપદી
            </h2>
            <div className="en-display" style={{ fontSize: 16, fontStyle: 'italic', color: '#f2d9a0' }}>
              Two lives knotted in sacred firelight
            </div>
          </div>

          <div ref={ch09MandapRef} className="chapter-top-overlay scrim-top-indigo" style={{ opacity: reducedMotion ? 1 : 0 }}>
            <div style={{ fontSize: 10, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#ffcf7d', fontWeight: 700 }}>
              Shubh Muhurat · શુભ મુહૂર્ત
            </div>
            <h2 className="gu-text" style={{ margin: '2px 0 0', fontSize: 26, color: '#ffffff', fontWeight: 700 }}>
              {weddingData.events[3].nameGu}
            </h2>
            <div style={{ fontSize: 14.5, fontWeight: 700, color: '#ffcf7d', marginTop: 2 }}>
              {weddingData.events[3].dayLabel} · {weddingData.events[3].timeDisplay}
            </div>
          </div>

          <div
            ref={ch09BottomRef}
            className="scrim-bottom-indigo"
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              zIndex: 8,
              padding: '38px 18px max(24px, env(safe-area-inset-bottom))',
              textAlign: 'center',
              opacity: reducedMotion ? 1 : 0.72,
            }}
          >
            <div style={{ fontSize: 12.5, color: '#efe9db', marginBottom: 10 }}>
              <MapPin size={13} style={{ display: 'inline', verticalAlign: 'text-bottom', color: '#df8b25', marginRight: 4 }} />
              {weddingData.events[3].venueName} · {weddingData.events[3].venueArea}
            </div>
            <button
              type="button"
              onClick={() => scrollToTarget('schedule')}
              className="kankotri-btn kankotri-btn-crimson"
              style={{ padding: '10px 20px' }}
            >
              <CalendarDays size={14} />
              <span>Full Schedule &amp; Venues · કાર્યક્રમ</span>
            </button>
          </div>
        </SequenceStage>

        <div className="patola-ribbon" aria-hidden="true" />
        <ScheduleSection />

        <footer id="blessings" className="cotton-grain" style={{ paddingTop: 6, paddingBottom: 98, textAlign: 'center' }}>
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

          <div style={{ width: '100%', aspectRatio: '16 / 9', overflow: 'hidden', background: '#efe9db' }}>
            <img
              src={assetUrl('/assets/static/ch11_closure.webp')}
              alt="Braided kanku-ivory thread woven through Asopalav leaves, marigolds, and jasmine buds"
              loading="lazy"
              decoding="async"
              style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
            />
          </div>

          <div style={{ paddingInline: 22, marginTop: 10 }}>
            <h2 className="gu-text" style={{ margin: 0, fontSize: 23, color: '#182538', fontWeight: 700 }}>
              {weddingData.closing.blessingGu}
            </h2>
            <p className="en-display" style={{ margin: '6px auto 0', maxWidth: 340, fontSize: 17, fontStyle: 'italic', color: '#5a4e42', lineHeight: 1.45 }}>
              {weddingData.closing.blessingEn}
            </p>

            {/* Elevated Family Sign-Off Seal Block */}
            <div
              style={{
                margin: '18px auto 0',
                maxWidth: 340,
                padding: '14px 16px',
                background: '#f7f2e7',
                border: '1px solid rgba(181, 138, 74, 0.72)',
                borderRadius: 12,
                boxShadow: '0 10px 26px rgba(24, 37, 56, 0.08)',
              }}
            >
              <div className="gu-ui" style={{ fontSize: 16.5, fontWeight: 700, color: '#9c2219' }}>
                {weddingData.closing.hostsGu}
              </div>
              <div style={{ fontSize: 13, color: '#6b532f', fontWeight: 600, marginTop: 2 }}>{weddingData.closing.hostsEn}</div>
            </div>

            <div className="editorial-rule" style={{ marginBlock: 20 }}>
              <span className="editorial-diamond" />
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button type="button" onClick={handleShareInvite} className="kankotri-btn kankotri-btn-crimson" style={{ padding: '10px 18px' }}>
                {copiedInvite ? <Check size={14} /> : <Share2 size={14} />}
                <span>{copiedInvite ? 'Invite Link Copied' : 'Share Kankotri'}</span>
              </button>
              <button type="button" onClick={() => scrollToTarget('top')} className="kankotri-btn kankotri-btn-brass" style={{ padding: '10px 18px' }}>
                <ArrowUp size={14} />
                <span>ફરીથી વાંચો · Top</span>
              </button>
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
