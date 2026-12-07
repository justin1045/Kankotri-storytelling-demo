import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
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

gsap.registerPlugin(ScrollTrigger);
ScrollTrigger.config({ ignoreMobileResize: true });

export default function App() {
  const reducedMotion = usePrefersReducedMotion();

  const lenisRef = useRef<Lenis | null>(null);
  const scrollProgressRef = useRef(0);
  const scrollVelocityRef = useRef(0);

  const [ch01Progress, setCh01Progress] = useState(0);
  const [ch03Progress, setCh03Progress] = useState(0);
  const [ch05Progress, setCh05Progress] = useState(0);
  const [ch07Progress, setCh07Progress] = useState(0);
  const [ch09Progress, setCh09Progress] = useState(0);

  const [isNocturnal, setIsNocturnal] = useState(false);
  const [mountThreeLayer, setMountThreeLayer] = useState(false);
  const [quickModalOpen, setQuickModalOpen] = useState(false);
  const [audioScene, setAudioScene] = useState<SoundSceneKey>('kankotri');
  const [copiedInvite, setCopiedInvite] = useState(false);

  const { soundEnabled, toggleSound } = useAmbientAudio(audioScene);

  // Defer WebGL Three.js scene gently until after first paint
  useEffect(() => {
    let triggered = false;
    const enable = () => {
      if (triggered) return;
      triggered = true;
      setMountThreeLayer(true);
    };
    const id = window.setTimeout(enable, 650);
    window.addEventListener('scroll', enable, { once: true, passive: true });
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('scroll', enable);
    };
  }, []);

  // Unified Lenis + GSAP ScrollTrigger clock
  useEffect(() => {
    if (reducedMotion) {
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
      syncTouch: false,
      touchMultiplier: 1.0,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', (e: { progress?: number; velocity?: number }) => {
      if (typeof e.progress === 'number') scrollProgressRef.current = e.progress;
      if (typeof e.velocity === 'number') scrollVelocityRef.current = e.velocity;
      ScrollTrigger.update();
    });

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  // Sync nocturnal palette & ambient audio tracks smoothly to pinned scroll chapters
  useEffect(() => {
    const refreshId = window.setTimeout(() => ScrollTrigger.refresh(), 350);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: '#top',
        start: 'top center',
        end: 'bottom center',
        onEnter: () => {
          setIsNocturnal(false);
          setAudioScene('kankotri');
        },
        onEnterBack: () => {
          setIsNocturnal(false);
          setAudioScene('kankotri');
        },
      });

      ScrollTrigger.create({
        trigger: '#kites-scene',
        start: 'top center',
        end: 'bottom center',
        onEnter: () => {
          setIsNocturnal(false);
          setAudioScene('morning');
        },
        onEnterBack: () => {
          setIsNocturnal(false);
          setAudioScene('morning');
        },
      });

      ScrollTrigger.create({
        trigger: '#story',
        start: 'top center',
        end: 'bottom center',
        onEnter: () => setIsNocturnal(false),
        onEnterBack: () => setIsNocturnal(false),
      });

      ScrollTrigger.create({
        trigger: '#family-scene',
        start: 'top center',
        end: 'bottom center',
        onEnter: () => setIsNocturnal(false),
        onEnterBack: () => setIsNocturnal(false),
      });

      ScrollTrigger.create({
        trigger: '#jaan-scene',
        start: 'top center',
        end: 'bottom center',
        onEnter: () => {
          setIsNocturnal(true);
          setAudioScene('jaan');
        },
        onEnterBack: () => {
          setIsNocturnal(true);
          setAudioScene('jaan');
        },
      });

      ScrollTrigger.create({
        trigger: '#mandap-scene',
        start: 'top center',
        end: 'bottom center',
        onEnter: () => {
          setIsNocturnal(true);
          setAudioScene('mandap');
        },
        onEnterBack: () => {
          setIsNocturnal(true);
          setAudioScene('mandap');
        },
      });

      ScrollTrigger.create({
        trigger: '#schedule',
        start: 'top center',
        end: 'bottom center',
        onEnter: () => setIsNocturnal(false),
        onEnterBack: () => setIsNocturnal(false),
        onLeaveBack: () => setIsNocturnal(true),
      });
    });

    return () => {
      window.clearTimeout(refreshId);
      ctx.revert();
    };
  }, []);

  const handleCourtyardProgress = useCallback((p: number) => {
    setCh07Progress(p);
    if (p >= 0.44) {
      setIsNocturnal(true);
      setAudioScene('jaan');
    } else {
      setIsNocturnal(false);
      setAudioScene('morning');
    }
  }, []);

  const scrollToTarget = useCallback(
    (targetId: string) => {
      setQuickModalOpen(false);
      const el = document.getElementById(targetId);
      if (!el) return;
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(el, { offset: 0, duration: 1.05 });
      } else {
        const y = el.getBoundingClientRect().top + window.scrollY;
        window.scrollTo({ top: Math.max(0, y), behavior: 'auto' });
      }
    },
    [reducedMotion]
  );

  // Tapping Open Invite glides smoothly down Ch.01's pinned runway so scroll & animation stay unified
  const handleOpenEnvelope = useCallback(() => {
    const heroEl = document.getElementById('top');
    if (!heroEl) return;
    if (reducedMotion) {
      scrollToTarget('ganesh-scene');
      return;
    }
    const unfoldTargetY = Math.round(window.innerHeight * 0.96);
    if (lenisRef.current) {
      lenisRef.current.scrollTo(unfoldTargetY, { duration: 1.7 });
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
        // Fallback to copy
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

  const envelopeOpened = reducedMotion ? true : ch01Progress >= 0.52;

  return (
    <>
      {/* 3D GLSL Bokeh & Braided Sacred Ribbon Layer */}
      {mountThreeLayer && (
        <Suspense fallback={null}>
          <ThreadMotifCanvas
            scrollProgressRef={scrollProgressRef}
            scrollVelocityRef={scrollVelocityRef}
            isNocturnal={isNocturnal}
            reducedMotion={reducedMotion}
          />
        </Suspense>
      )}

      {/* Minimalist Top Crest Bar (zero clunky card box or bottom dock obstruction) */}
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
        {/* CHAPTER 01: Pinned Opening Kankotri Unfold */}
        <SequenceStage
          id="top"
          seqName="ch01"
          frameCount={28}
          posterSrc="/assets/posters/ch01_poster.webp"
          reducedEndPosterSrc="/assets/posters/ch01_end_poster.webp"
          posterAlt="Handcrafted ivory cotton-rag Gujarati wedding kankotri sealed with crimson wax and braided thread"
          eager
          pinned
          pinRunway="+=135%"
          motionFinishAt={0.68}
          reducedMotion={reducedMotion}
          onProgressChange={setCh01Progress}
        >
          {/* Top Opening Hero Lockup */}
          <div
            className="scrim-top-light"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              zIndex: 8,
              padding: '58px 20px 26px',
              textAlign: 'center',
              pointerEvents: 'none',
            }}
          >
            <div className="gu-ui" style={{ fontSize: 12, fontWeight: 700, color: '#b83227', letterSpacing: '0.05em' }}>
              {weddingData.brand.shreeGanesh}
            </div>
            <h1 className="gu-text" style={{ margin: '2px 0 0', fontSize: 31, color: '#182538', fontWeight: 700 }}>
              {weddingData.couple.namesGu}
            </h1>
            <div
              className="en-display"
              style={{
                display: 'inline-block',
                fontSize: 19,
                fontStyle: 'italic',
                color: '#7d5b28',
                marginTop: -2,
                padding: '1px 12px',
                borderRadius: 999,
                background: envelopeOpened ? 'rgba(247, 242, 231, 0.9)' : 'transparent',
                transition: 'background-color 0.35s ease',
              }}
            >
              {weddingData.couple.namesEn} · {weddingData.weddingDates.summaryEn}
            </div>
          </div>

          {/* Open Folio Inner Card Crest (appears once Patola flaps part open) */}
          <div
            style={{
              position: 'absolute',
              top: '37%',
              left: '28%',
              right: '28%',
              height: '26%',
              zIndex: 8,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: 8,
              pointerEvents: 'none',
              opacity: envelopeOpened ? 1 : 0,
              transform: envelopeOpened ? 'scale(1)' : 'scale(0.94)',
              transition: 'opacity 0.5s ease, transform 0.5s cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <div className="gu-ui" style={{ fontSize: 'clamp(9.5px, 2.7vw, 11px)', fontWeight: 700, color: '#b83227' }}>
              {weddingData.brand.kankotriLabel}
            </div>
            <div className="editorial-rule" style={{ marginBlock: 4 }}>
              <span className="editorial-diamond" style={{ width: 4, height: 4 }} />
            </div>
            <div className="gu-text" style={{ fontSize: 'clamp(14px, 4.1vw, 17px)', fontWeight: 700, color: '#182538' }}>
              {weddingData.couple.namesGu}
            </div>
            <div style={{ fontSize: 'clamp(9px, 2.5vw, 10.5px)', fontWeight: 600, color: '#5a4e42', marginTop: 2 }}>
              {weddingData.weddingDates.summaryGu}
            </div>
            <div style={{ fontSize: 'clamp(8.5px, 2.3vw, 10px)', color: '#7d5b28', marginTop: 1 }}>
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
              {!envelopeOpened ? (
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

        {/* CHAPTER 02: Auspicious Ganesha Invocation (Breathing Stationery Plate) */}
        <section
          id="ganesh-scene"
          className="pinned-stage edge-feather-light"
          aria-label="Shree Ganeshay Namah Invocation"
          style={{ backgroundColor: '#efe9db', height: reducedMotion ? 'auto' : '92svh' }}
        >
          <div className="stage-frame-box">
            <img
              src="/assets/static/ch02_ganesh.webp"
              alt="Fine antique-gold line art of Lord Ganesha seated on a lotus over handmade cotton paper"
              className="scene-poster"
              loading="lazy"
              decoding="async"
            />
          </div>

          <div
            style={{
              position: 'absolute',
              top: '10%',
              left: 20,
              right: 20,
              zIndex: 8,
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 10, letterSpacing: '0.2em', color: '#7d5b28', fontWeight: 700, textTransform: 'uppercase' }}>
              Chapter II · મંગલાચરણ
            </div>
            <h2 className="gu-text" style={{ margin: '4px 0 0', fontSize: 25, color: '#b83227', fontWeight: 700 }}>
              {weddingData.brand.shreeGanesh}
            </h2>
          </div>

          <div
            style={{
              position: 'absolute',
              bottom: '8%',
              left: 24,
              right: 24,
              zIndex: 8,
              textAlign: 'center',
            }}
          >
            <p className="gu-text" style={{ margin: 0, fontSize: 13.5, color: '#3b3229', fontWeight: 500 }}>
              {weddingData.brand.shloka}
            </p>
          </div>
        </section>

        {/* CHAPTER 03: Pinned Two Kites Over Surat -> Vertical Thread Handoff */}
        <SequenceStage
          id="kites-scene"
          seqName="ch03"
          frameCount={28}
          posterSrc="/assets/posters/ch03_poster.webp"
          reducedEndPosterSrc="/assets/posters/ch03_end_poster.webp"
          posterAlt="Saffron and forest-teal kites drifting over historic Surat wooden rooftops until their strings braid into one thread"
          pinned
          pinRunway="+=135%"
          motionFinishAt={0.78}
          reducedMotion={reducedMotion}
          onProgressChange={setCh03Progress}
        >
          <div
            style={{
              position: 'absolute',
              top: '8%',
              left: 22,
              right: 22,
              zIndex: 8,
              textAlign: 'center',
              pointerEvents: 'none',
              opacity: reducedMotion ? 1 : ch03Progress > 0.15 ? 1 : 0.72,
              transform: reducedMotion ? 'none' : `translateY(${Math.max(0, (0.35 - ch03Progress) * 20)}px)`,
              transition: 'opacity 0.35s ease',
            }}
          >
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

        {/* CHAPTER 05: Pinned Haveli Family Welcome Portal */}
        <SequenceStage
          id="family-scene"
          seqName="ch05"
          frameCount={28}
          posterSrc="/assets/posters/ch05_poster.webp"
          reducedEndPosterSrc="/assets/posters/ch05_end_poster.webp"
          posterAlt="Carved dark teakwood Gujarati haveli doors adorned with fresh marigold and Asopalav toran swinging open"
          pinned
          pinRunway="+=130%"
          motionFinishAt={0.82}
          reducedMotion={reducedMotion}
          onProgressChange={setCh05Progress}
        >
          <div
            className="scrim-top-light"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              zIndex: 8,
              padding: '62px 22px 42px',
              textAlign: 'center',
              pointerEvents: 'none',
              opacity: reducedMotion ? 1 : ch05Progress < 0.45 ? 1 : Math.max(0, 1 - (ch05Progress - 0.45) * 2.5),
              transform: reducedMotion ? 'none' : `translateY(${ch05Progress > 0.45 ? -(ch05Progress - 0.45) * 32 : 0}px)`,
              transition: 'opacity 0.25s ease',
            }}
          >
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

        {/* CHAPTER 06 -> 07: Pinned Sunlit Mehendi Courtyard -> Twilight Sangeet Diyas */}
        <SequenceStage
          id="courtyard-scene"
          seqName="ch07"
          frameCount={30}
          posterSrc="/assets/posters/ch06_poster.webp"
          reducedEndPosterSrc="/assets/posters/ch07_poster.webp"
          posterAlt="Traditional Gujarati haveli courtyard transitioning from afternoon Mehendi sunlight to twilight Sangeet diyas"
          nocturnal={reducedMotion || ch07Progress >= 0.44}
          pinned
          pinRunway="+=160%"
          motionFinishAt={0.78}
          reducedMotion={reducedMotion}
          onProgressChange={handleCourtyardProgress}
        >
          {/* Ch.06 Afternoon Mehendi */}
          <div
            className="scrim-top-light"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              zIndex: 8,
              padding: '62px 20px 40px',
              textAlign: 'center',
              pointerEvents: 'none',
              opacity: reducedMotion ? 0 : ch07Progress < 0.44 ? 1 : 0,
              transition: 'opacity 0.45s ease',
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

          {/* Ch.07 Evening Sangeet */}
          <div
            className="scrim-top-indigo"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              zIndex: 8,
              padding: '62px 20px 42px',
              textAlign: 'center',
              pointerEvents: 'none',
              opacity: reducedMotion || ch07Progress >= 0.44 ? 1 : 0,
              transition: 'opacity 0.45s ease',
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

        {/* BESPOKE CH07 -> CH08 WIPE: Pinned Patan Patola Silk Curtain */}
        <PatolaWipeSection reducedMotion={reducedMotion} />

        {/* CHAPTER 08: Pinned Jaan Aagman Pol Street Procession */}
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
          pinRunway="+=135%"
          motionFinishAt={0.78}
          reducedMotion={reducedMotion}
        >
          <div
            className="scrim-top-indigo"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              zIndex: 8,
              padding: '62px 20px 46px',
              textAlign: 'center',
              pointerEvents: 'none',
            }}
          >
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

        {/* CHAPTER 09: Pinned Hastmelap Knot -> Mandap Muhurat Climax */}
        <SequenceStage
          id="mandap-scene"
          seqName="ch09"
          frameCount={28}
          posterSrc="/assets/posters/ch09_poster.webp"
          reducedEndPosterSrc="/assets/posters/ch09_end_poster.webp"
          posterAlt="Braided kanku-ivory sacred Hastmelap knot resolving into the illuminated carved teak wedding Mandap"
          nocturnal
          pinned
          pinRunway="+=155%"
          motionFinishAt={0.75}
          reducedMotion={reducedMotion}
          onProgressChange={setCh09Progress}
        >
          {/* Sacred Knot Title */}
          <div
            className="scrim-top-indigo"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              zIndex: 8,
              padding: '62px 20px 38px',
              textAlign: 'center',
              pointerEvents: 'none',
              opacity: !reducedMotion && ch09Progress < 0.36 ? 1 : 0,
              transition: 'opacity 0.4s ease',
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

          {/* Settled Mandap Muhurat Reveal */}
          <div
            className="scrim-top-indigo"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              zIndex: 8,
              padding: '62px 20px 42px',
              textAlign: 'center',
              pointerEvents: 'none',
              opacity: reducedMotion || ch09Progress >= 0.36 ? 1 : 0,
              transition: 'opacity 0.45s ease',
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
            className="scrim-bottom-indigo"
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              zIndex: 8,
              padding: '38px 18px max(24px, env(safe-area-inset-bottom))',
              textAlign: 'center',
              opacity: reducedMotion || ch09Progress >= 0.35 ? 1 : 0.72,
              transition: 'opacity 0.4s ease',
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
