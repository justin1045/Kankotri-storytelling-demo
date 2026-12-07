import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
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
import { weddingData } from './data/weddingData';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { SoundSceneKey, useAmbientAudio } from './hooks/useAmbientAudio';
import { SequenceStage } from './components/SequenceStage';
import { CoupleStoryChapter } from './components/CoupleStoryChapter';
import { PatolaWipeSection } from './components/PatolaWipeSection';
import { ScheduleSection } from './components/ScheduleSection';
import { QuickScheduleModal } from './components/QuickScheduleModal';

const ThreadMotifCanvas = lazy(() =>
  import('./components/ThreadMotifCanvas').then((m) => ({ default: m.ThreadMotifCanvas }))
);

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export default function App() {
  const reducedMotion = usePrefersReducedMotion();

  const scrollProgressRef = useRef(0);

  // Imperative overlay refs — driven smoothly at 60/120fps without triggering root React re-renders
  const ch01TopTitleRef = useRef<HTMLDivElement | null>(null);
  const ch01InnerCardRef = useRef<HTMLDivElement | null>(null);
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
  const [audioScene, setAudioScene] = useState<SoundSceneKey>('kankotri');
  const [copiedInvite, setCopiedInvite] = useState(false);

  const { soundEnabled, toggleSound } = useAmbientAudio(audioScene);

  // Defer WebGL initialization safely past first fold settle so opening interaction stays glitch-free
  useEffect(() => {
    if (reducedMotion) return;
    let cancelled = false;
    const mount = () => {
      if (!cancelled) setMountThreeLayer(true);
    };
    const tId = window.setTimeout(mount, 1450);
    return () => {
      cancelled = true;
      window.clearTimeout(tId);
    };
  }, [reducedMotion]);

  // Desktop-only smooth mouse-wheel smoothing (mobile touch uses native GPU compositor scrolling directly)
  useEffect(() => {
    if (reducedMotion) return;
    const isFinePointer = window.matchMedia?.('(pointer: fine)').matches;
    if (!isFinePointer) return;

    let destroyed = false;
    let cleanupLenis: (() => void) | undefined;

    import('lenis').then(({ default: Lenis }) => {
      if (destroyed) return;
      const lenis = new Lenis({ duration: 1.05, smoothWheel: true, syncTouch: false });
      let raf = 0;
      const onFrame = (time: number) => {
        if (destroyed) return;
        lenis.raf(time);
        raf = requestAnimationFrame(onFrame);
      };
      raf = requestAnimationFrame(onFrame);
      cleanupLenis = () => {
        cancelAnimationFrame(raf);
        lenis.destroy();
      };
    });

    return () => {
      destroyed = true;
      cleanupLenis?.();
    };
  }, [reducedMotion]);

  // Lightweight global chapter/theme tracker (updates state ONLY on discrete section changes)
  useEffect(() => {
    let rafId = 0;

    const evaluateActiveTheme = () => {
      rafId = 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scrollProgressRef.current = clamp01(window.scrollY / maxScroll);

      const midY = (window.innerHeight || 800) * 0.45;
      const checkIds: { id: string; night: boolean | 'courtyard'; audio: SoundSceneKey }[] = [
        { id: 'blessings', night: false, audio: 'mandap' },
        { id: 'schedule', night: false, audio: 'mandap' },
        { id: 'mandap-scene', night: true, audio: 'mandap' },
        { id: 'jaan-scene', night: true, audio: 'jaan' },
        { id: 'courtyard-scene', night: 'courtyard', audio: 'morning' },
        { id: 'family-scene', night: false, audio: 'morning' },
        { id: 'story', night: false, audio: 'morning' },
        { id: 'kites-scene', night: false, audio: 'morning' },
        { id: 'ganesh-scene', night: false, audio: 'kankotri' },
        { id: 'top', night: false, audio: 'kankotri' },
      ];

      for (const item of checkIds) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= midY && r.bottom >= midY) {
          const nextNight = item.night === 'courtyard' ? courtyardNightRef.current : item.night;
          const nextAudio = item.night === 'courtyard' && courtyardNightRef.current ? 'jaan' : item.audio;
          setIsNocturnal((prev) => (prev === nextNight ? prev : nextNight));
          setAudioScene((prev) => (prev === nextAudio ? prev : nextAudio));
          break;
        }
      }
    };

    const onScroll = () => {
      if (!rafId) rafId = requestAnimationFrame(evaluateActiveTheme);
    };

    evaluateActiveTheme();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  // Imperative 60/120fps overlay choreography callbacks (ZERO continuous React state updates!)
  const handleCh01Scrub = useCallback((d: number) => {
    const titleOut = clamp01(1 - (d - 0.16) / 0.24);
    if (ch01TopTitleRef.current) {
      ch01TopTitleRef.current.style.opacity = titleOut.toFixed(3);
      ch01TopTitleRef.current.style.transform = `translate3d(0, ${(-(1 - titleOut) * 14).toFixed(1)}px, 0)`;
    }

    const innerIn = clamp01((d - 0.48) / 0.14);
    if (ch01InnerCardRef.current) {
      ch01InnerCardRef.current.style.opacity = innerIn.toFixed(3);
      const s = 0.94 + innerIn * 0.06;
      ch01InnerCardRef.current.style.transform = `scale3d(${s.toFixed(3)}, ${s.toFixed(3)}, 1)`;
    }

    const openedNow = d >= 0.50;
    if (openedNow !== envelopeOpenedRef.current) {
      envelopeOpenedRef.current = openedNow;
      setEnvelopeOpened(openedNow);
    }
  }, []);

  const handleCourtyardScrub = useCallback((d: number) => {
    // Clean non-overlapping crossfade: Ch.06 out by 0.39 -> quiet glow gap -> Ch.07 in from 0.46 to 0.56
    const ch06Op = d <= 0.30 ? 1 : clamp01(1 - (d - 0.30) / 0.09);
    const ch07Op = d < 0.46 ? 0 : clamp01((d - 0.46) / 0.10);

    if (ch06PlateRef.current) {
      ch06PlateRef.current.style.opacity = ch06Op.toFixed(3);
    }
    if (ch07PlateRef.current) {
      ch07PlateRef.current.style.opacity = ch07Op.toFixed(3);
    }

    const nightNow = d >= 0.42;
    if (nightNow !== courtyardNightRef.current) {
      courtyardNightRef.current = nightNow;
      setCourtyardNight(nightNow);
      setIsNocturnal(nightNow);
      setAudioScene(nightNow ? 'jaan' : 'morning');
    }
  }, []);

  const handleMandapScrub = useCallback((d: number) => {
    // Clean non-overlapping crossfade: Knot out by 0.36 -> firelight glow -> Muhurat in from 0.41 to 0.52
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

  // Tapping Open Invite smoothly unfolds Ch.01 runway (landing squarely inside the opened kankotri)
  const handleOpenEnvelope = useCallback(() => {
    const heroEl = document.getElementById('top');
    if (!heroEl) return;
    if (reducedMotion) {
      scrollToTarget('ganesh-scene');
      return;
    }
    const vh = document.documentElement.clientHeight || window.innerHeight || 800;
    const travel = Math.max(vh * 0.85, heroEl.getBoundingClientRect().height - vh);
    const targetY = Math.round(heroEl.getBoundingClientRect().top + window.scrollY + travel * 0.82);
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }, [reducedMotion, scrollToTarget]);

  const handleShareInvite = async () => {
    const shareText = `${weddingData.brand.shreeGanesh}\n${weddingData.brand.kankotriLabel} — ${weddingData.couple.namesGu} (${weddingData.couple.namesEn})\n${weddingData.weddingDates.summaryEn} · ${weddingData.weddingDates.cityEn}`;
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: weddingData.brand.gujaratiTitle, text: shareText, url });
        return;
      } catch {
        // Fallback to clipboard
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
      {/* Deferred Lightweight 3D WebGL Bokeh & Braided Ribbon Layer */}
      {mountThreeLayer && (
        <Suspense fallback={null}>
          <ThreadMotifCanvas
            scrollProgressRef={scrollProgressRef}
            isNocturnal={isNocturnal}
            reducedMotion={reducedMotion}
          />
        </Suspense>
      )}

      {/* Minimalist Frosted Header Bar */}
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
      />

      <main className="kankotri-shell">
        {/* CHAPTER 01: Sticky Compositor-Pinned Opening Kankotri Unfold */}
        <SequenceStage
          id="top"
          seqName="ch01"
          frameCount={28}
          posterSrc="/assets/posters/ch01_poster.webp"
          reducedEndPosterSrc="/assets/posters/ch01_end_poster.webp"
          posterAlt="Handcrafted ivory cotton-rag Gujarati wedding kankotri sealed with crimson wax and braided thread"
          eager
          pinned
          runwayHeight="215svh"
          motionFinishAt={0.72}
          reducedMotion={reducedMotion}
          onScrub={handleCh01Scrub}
        >
          {/* Top Greeting Lockup (fades out cleanly once envelope begins opening so inner card never duplicates) */}
          <div
            ref={ch01TopTitleRef}
            className="chapter-top-overlay scrim-top-light"
            style={{
              opacity: reducedMotion ? 0 : 1,
              willChange: 'opacity, transform',
            }}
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

          {/* Inner Patola Card Crest (emerges gracefully when flaps part open) */}
          <div
            ref={ch01InnerCardRef}
            style={{
              position: 'absolute',
              top: '35%',
              left: '22%',
              right: '22%',
              height: '28%',
              zIndex: 8,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: 8,
              pointerEvents: 'none',
              opacity: reducedMotion ? 1 : 0,
              willChange: 'opacity, transform',
            }}
          >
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

          {/* Bottom Action Cue */}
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
                  <span>વાર્તા વાંચો · Continue</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => scrollToTarget('schedule')}
                className="kankotri-btn kankotri-btn-brass"
                style={{ padding: '10px 16px', fontSize: 13 }}
              >
                <CalendarDays size={13} color="#b83227" />
                <span>કાર્યક્રમ જુઓ</span>
              </button>
            </div>

            <div
              className="scroll-cue-chevron"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontSize: 11, color: '#6b5b4b' }}
            >
              <span>Scroll gently to untie the thread · Surat</span>
              <ChevronDown size={13} />
            </div>
          </div>
        </SequenceStage>

        {/* CHAPTER 02: Auspicious Ganesha Invocation Plate */}
        <section
          id="ganesh-scene"
          className="sticky-stage"
          aria-label="Shree Ganeshay Namah Invocation"
          style={{
            position: 'relative',
            backgroundColor: '#efe9db',
            height: reducedMotion ? 'auto' : '94svh',
          }}
        >
          <div className="stage-frame-box">
            <img
              src="/assets/static/ch02_ganesh.webp"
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
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              zIndex: 8,
              padding: '28px 24px 36px',
              textAlign: 'center',
              pointerEvents: 'none',
            }}
          >
            <p className="gu-text" style={{ margin: 0, fontSize: 13.5, color: '#3b3229', fontWeight: 500 }}>
              {weddingData.brand.shloka}
            </p>
          </div>
        </section>

        {/* CHAPTER 03: Two Kites Over Surat -> Vertical Thread Handoff */}
        <SequenceStage
          id="kites-scene"
          seqName="ch03"
          frameCount={28}
          posterSrc="/assets/posters/ch03_poster.webp"
          reducedEndPosterSrc="/assets/posters/ch03_end_poster.webp"
          posterAlt="Saffron and forest-teal kites drifting over historic Surat wooden rooftops until their strings braid into one thread"
          pinned
          runwayHeight="205svh"
          motionFinishAt={0.80}
          reducedMotion={reducedMotion}
        >
          <div className="chapter-top-overlay scrim-top-light">
            <div style={{ fontSize: 10, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#b83227', fontWeight: 700 }}>
              Chapter III · સુરતનું આકાશ
            </div>
            <h2 className="gu-text" style={{ margin: '3px 0 0', fontSize: 25, color: '#182538', fontWeight: 700 }}>
              {weddingData.kiteChapter.headingGu}
            </h2>
            <p className="en-display" style={{ margin: '1px auto 0', maxWidth: 300, fontSize: 15.5, fontStyle: 'italic', color: '#5a4e42' }}>
              {weddingData.kiteChapter.sublineEn}
            </p>
          </div>
        </SequenceStage>

        {/* CHAPTER 04: Editorial Couple Spread Catching the Vertical Thread */}
        <CoupleStoryChapter reducedMotion={reducedMotion} />

        {/* CHAPTER 05: Sticky Haveli Family Welcome Portal */}
        <SequenceStage
          id="family-scene"
          seqName="ch05"
          frameCount={28}
          posterSrc="/assets/posters/ch05_poster.webp"
          reducedEndPosterSrc="/assets/posters/ch05_end_poster.webp"
          posterAlt="Carved dark teakwood Gujarati haveli doors adorned with fresh marigold and Asopalav toran swinging open"
          pinned
          runwayHeight="205svh"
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
            <div className="gu-ui" style={{ marginTop: 6, fontSize: 12, fontWeight: 700, color: '#7d5b28' }}>
              {weddingData.familyInvite.eldersSignatureGu}
            </div>
          </div>
        </SequenceStage>

        {/* CHAPTER 06 -> 07: Sunlit Mehendi Courtyard -> Twilight Sangeet Diyas */}
        <SequenceStage
          id="courtyard-scene"
          seqName="ch07"
          frameCount={30}
          posterSrc="/assets/posters/ch06_poster.webp"
          reducedEndPosterSrc="/assets/posters/ch07_poster.webp"
          posterAlt="Traditional Gujarati haveli courtyard transitioning from afternoon Mehendi sunlight to twilight Sangeet diyas"
          nocturnal={showNightCourtyard}
          pinned
          runwayHeight="240svh"
          motionFinishAt={0.82}
          reducedMotion={reducedMotion}
          onScrub={handleCourtyardScrub}
        >
          {/* Ch.06 Afternoon Mehendi (fades cleanly out 0.30..0.39) */}
          <div
            ref={ch06PlateRef}
            className="chapter-top-overlay scrim-top-light"
            style={{
              opacity: reducedMotion ? 0 : 1,
              willChange: 'opacity',
            }}
          >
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

          {/* Ch.07 Evening Sangeet (fades cleanly in 0.46..0.56 with ZERO overlap against Ch.06) */}
          <div
            ref={ch07PlateRef}
            className="chapter-top-overlay scrim-top-indigo"
            style={{
              opacity: reducedMotion ? 1 : 0,
              willChange: 'opacity',
            }}
          >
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

        {/* CH07 -> CH08 WIPE: Full-Bleed Sticky Patan Patola Silk Interlude */}
        <PatolaWipeSection reducedMotion={reducedMotion} />

        {/* CHAPTER 08: Jaan Aagman Pol Street Procession */}
        <SequenceStage
          id="jaan-scene"
          seqName="ch08"
          frameCount={30}
          posterSrc="/assets/posters/ch08_poster.webp"
          reducedEndPosterSrc="/assets/posters/ch08_end_poster.webp"
          posterAlt="Lantern-lit Gujarati heritage pol street with jaan procession advancing toward the marigold haveli archway"
          focalPoint="35% 75%"
          nocturnal
          pinned
          runwayHeight="210svh"
          motionFinishAt={0.80}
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
            <p style={{ margin: '4px auto 0', maxWidth: 320, fontSize: 12.5, color: '#dfd6c4', lineHeight: 1.45 }}>
              {weddingData.events[2].shortNote}
            </p>
          </div>
        </SequenceStage>

        {/* CHAPTER 09: Hastmelap Knot -> Mandap Muhurat Climax */}
        <SequenceStage
          id="mandap-scene"
          seqName="ch09"
          frameCount={28}
          posterSrc="/assets/posters/ch09_poster.webp"
          reducedEndPosterSrc="/assets/posters/ch09_end_poster.webp"
          posterAlt="Braided kanku-ivory sacred Hastmelap knot resolving into the illuminated carved teak wedding Mandap"
          nocturnal
          pinned
          runwayHeight="235svh"
          motionFinishAt={0.78}
          reducedMotion={reducedMotion}
          onScrub={handleMandapScrub}
        >
          {/* Sacred Knot Title (fades cleanly out 0.28..0.36) */}
          <div
            ref={ch09KnotRef}
            className="chapter-top-overlay scrim-top-indigo"
            style={{
              opacity: reducedMotion ? 0 : 1,
              willChange: 'opacity',
            }}
          >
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

          {/* Settled Mandap Muhurat Reveal (fades cleanly in 0.41..0.52 with ZERO overlap) */}
          <div
            ref={ch09MandapRef}
            className="chapter-top-overlay scrim-top-indigo"
            style={{
              opacity: reducedMotion ? 1 : 0,
              willChange: 'opacity',
            }}
          >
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
              willChange: 'opacity',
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

        {/* CHAPTER 10: Bhojan & Complete Scannable Schedule */}
        <ScheduleSection />

        {/* CHAPTER 11: Closing Garland Crest & Blessings */}
        <footer
          id="blessings"
          className="cotton-grain"
          style={{
            paddingTop: 20,
            paddingBottom: 56,
            textAlign: 'center',
            borderTop: '0.5px solid rgba(181, 138, 74, 0.4)',
          }}
        >
          <div style={{ width: '100%', aspectRatio: '16 / 9', overflow: 'hidden', background: '#efe9db' }}>
            <img
              src="/assets/static/ch11_closure.webp"
              alt="Braided kanku-ivory thread woven through Asopalav leaves, marigolds, and jasmine buds"
              loading="lazy"
              decoding="async"
              style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
            />
          </div>

          <div style={{ paddingInline: 22, marginTop: 6 }}>
            <h2 className="gu-text" style={{ margin: 0, fontSize: 22, color: '#182538', fontWeight: 700 }}>
              {weddingData.closing.blessingGu}
            </h2>
            <p className="en-display" style={{ margin: '6px auto 0', maxWidth: 340, fontSize: 17, fontStyle: 'italic', color: '#5a4e42', lineHeight: 1.45 }}>
              {weddingData.closing.blessingEn}
            </p>
            <div className="gu-ui" style={{ marginTop: 14, fontSize: 14, fontWeight: 700, color: '#b83227' }}>
              {weddingData.closing.hostsGu}
            </div>
            <div style={{ fontSize: 12.5, color: '#7d5b28', fontWeight: 600 }}>{weddingData.closing.hostsEn}</div>

            <div className="editorial-rule" style={{ marginBlock: 20 }}>
              <span className="editorial-diamond" />
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleShareInvite}
                className="kankotri-btn kankotri-btn-crimson"
                style={{ padding: '10px 18px' }}
              >
                {copiedInvite ? <Check size={14} /> : <Share2 size={14} />}
                <span>{copiedInvite ? 'Invite Link Copied' : 'Share Kankotri'}</span>
              </button>

              <button
                type="button"
                onClick={() => scrollToTarget('top')}
                className="kankotri-btn kankotri-btn-brass"
                style={{ padding: '10px 18px' }}
              >
                <ArrowUp size={14} />
                <span>ફરીથી વાંચો · Top</span>
              </button>
            </div>

            <p style={{ margin: '18px auto 0', fontSize: 11, color: '#7a6c5d', maxWidth: 340, lineHeight: 1.5 }}>
              {weddingData.closing.rsvpPhoneDisplay}
              <br />
              {weddingData.closing.rsvpNote}
            </p>
          </div>
        </footer>
      </main>
    </>
  );
}
