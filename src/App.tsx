import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { ArrowDown, ArrowUp, CalendarDays, Check, MapPin, Share2, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { weddingData } from './data/weddingData';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { SoundSceneKey, useAmbientAudio } from './hooks/useAmbientAudio';
import { SequenceStage } from './components/SequenceStage';
import { CoupleStoryChapter } from './components/CoupleStoryChapter';
import { PatolaWipeSection } from './components/PatolaWipeSection';
import { ScheduleSection } from './components/ScheduleSection';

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
  const [ch01ManualProgress, setCh01ManualProgress] = useState<number | null>(null);
  const [ch03Progress, setCh03Progress] = useState(0);
  const [ch05Progress, setCh05Progress] = useState(0);
  const [ch07Progress, setCh07Progress] = useState(0);
  const [ch09Progress, setCh09Progress] = useState(0);

  const [isNocturnal, setIsNocturnal] = useState(false);
  const [showBottomDock, setShowBottomDock] = useState(false);
  const [mountThreeLayer, setMountThreeLayer] = useState(false);
  const [activeDock, setActiveDock] = useState<'story' | 'schedule' | 'venues'>('story');
  const [audioScene, setAudioScene] = useState<SoundSceneKey>('kankotri');
  const [copiedInvite, setCopiedInvite] = useState(false);

  const { soundEnabled, toggleSound } = useAmbientAudio(audioScene);

  // Defer loading Three.js chunk until after initial opening paint or first scroll
  useEffect(() => {
    let triggered = false;
    const enable = () => {
      if (triggered) return;
      triggered = true;
      setMountThreeLayer(true);
    };
    const id = window.setTimeout(enable, 850);
    window.addEventListener('scroll', enable, { once: true, passive: true });
    return () => {
      window.clearTimeout(id);
      window.removeEventListener('scroll', enable);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setShowBottomDock(window.scrollY > 180);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Unified Lenis + GSAP ScrollTrigger clock
  useEffect(() => {
    if (reducedMotion) {
      lenisRef.current = null;
      return;
    }

    const lenis = new Lenis({
      duration: 1.1,
      smoothWheel: true,
      syncTouch: false, // Preserve crisp native touch momentum & WhatsApp WebView scrolling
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

  // Track active nocturnal/daylight mood, dock state, and ambient audio scene via ScrollTrigger
  useEffect(() => {
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: '#top',
        start: 'top center',
        end: 'bottom center',
        onEnter: () => {
          setIsNocturnal(false);
          setAudioScene('kankotri');
          setActiveDock('story');
        },
        onEnterBack: () => {
          setIsNocturnal(false);
          setAudioScene('kankotri');
          setActiveDock('story');
        },
      });

      ScrollTrigger.create({
        trigger: '#kites-scene',
        start: 'top center',
        end: 'bottom center',
        onEnter: () => {
          setIsNocturnal(false);
          setAudioScene('morning');
          setActiveDock('story');
        },
        onEnterBack: () => {
          setIsNocturnal(false);
          setAudioScene('morning');
          setActiveDock('story');
        },
      });

      ScrollTrigger.create({
        trigger: '#courtyard-scene',
        start: '45% center',
        end: 'bottom center',
        onEnter: () => {
          setIsNocturnal(true);
          setAudioScene('jaan');
        },
        onLeaveBack: () => {
          setIsNocturnal(false);
          setAudioScene('morning');
        },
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
        onEnter: () => {
          setIsNocturnal(false);
          setActiveDock('schedule');
        },
        onEnterBack: () => {
          setIsNocturnal(false);
          setActiveDock('schedule');
        },
        onLeaveBack: () => {
          setIsNocturnal(true);
          setActiveDock('story');
        },
      });
    });

    return () => ctx.revert();
  }, []);

  const scrollToTarget = useCallback(
    (targetId: string, dockTab: 'story' | 'schedule' | 'venues') => {
      setActiveDock(dockTab);
      const el = document.getElementById(targetId);
      if (!el) return;
      if (lenisRef.current && !reducedMotion) {
        lenisRef.current.scrollTo(el, { offset: -64, duration: 0.95 });
      } else {
        const y = el.getBoundingClientRect().top + window.scrollY - 64;
        window.scrollTo({ top: Math.max(0, y), behavior: 'auto' });
      }
    },
    [reducedMotion]
  );

  const handleOpenEnvelope = useCallback(() => {
    if (reducedMotion) {
      setCh01ManualProgress(1);
      setCh01Progress(1);
      return;
    }
    const obj = { val: Math.max(ch01Progress, ch01ManualProgress ?? 0) };
    gsap.to(obj, {
      val: 1,
      duration: 1.85,
      ease: 'power2.inOut',
      onUpdate: () => {
        setCh01ManualProgress(obj.val);
        setCh01Progress(obj.val);
      },
    });
  }, [ch01ManualProgress, ch01Progress, reducedMotion]);

  const handleShareInvite = async () => {
    const shareText = `${weddingData.brand.shreeGanesh}\n${weddingData.brand.kankotriLabel} — ${weddingData.couple.namesGu} (${weddingData.couple.namesEn})\n${weddingData.weddingDates.summaryEn} · ${weddingData.weddingDates.cityEn}`;
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: weddingData.brand.gujaratiTitle, text: shareText, url });
        return;
      } catch {
        // User cancelled or share unsupported — fallback to copy
      }
    }
    try {
      await navigator.clipboard.writeText(`${shareText}\n${url}`);
      setCopiedInvite(true);
      setTimeout(() => setCopiedInvite(false), 2400);
    } catch {
      // Ignore if clipboard unavailable
    }
  };

  const envelopeOpened = reducedMotion ? true : ch01Progress >= 0.7;

  return (
    <>
      {/* Deferred single purposeful Three.js motif layer with static SVG fallback */}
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

      {/* Top sticky control pill — always accessible on WhatsApp mobile view */}
      <header className={`top-pill-bar ${isNocturnal ? 'is-nocturnal' : ''}`}>
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            scrollToTarget('top', 'story');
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
          <span
            className="gu-ui"
            style={{
              fontWeight: 700,
              fontSize: 13.5,
              whiteSpace: 'nowrap',
            }}
          >
            {weddingData.brand.gujaratiTitle}
          </span>
          <span style={{ opacity: 0.45, fontSize: 12 }}>|</span>
          <span style={{ fontSize: 11.5, fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {weddingData.couple.namesEn}
          </span>
        </a>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? 'Mute ambient sound' : 'Play ambient wedding sound'}
            title={soundEnabled ? 'Sound On' : 'Sound Off'}
            className="pill-btn pill-btn-ghost"
            style={{ padding: '7px 9px' }}
          >
            {soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>

          <button
            type="button"
            onClick={() => scrollToTarget('schedule', 'schedule')}
            className="pill-btn pill-btn-primary"
          >
            <CalendarDays size={13} />
            <span>કાર્યક્રમ જુઓ</span>
          </button>
        </div>
      </header>

      <main className="kankotri-shell">
        {/* CHAPTER 01: Opening Kankotri Envelope */}
        <SequenceStage
          id="top"
          seqName="ch01"
          frameCount={18}
          posterSrc="/assets/posters/ch01_poster.webp"
          reducedEndPosterSrc="/assets/posters/ch01_end_poster.webp"
          posterAlt="Handcrafted ivory cotton-rag Gujarati wedding kankotri sealed with crimson wax and braided thread"
          eager
          reducedMotion={reducedMotion}
          scrollStart="top top"
          scrollEnd="bottom 32%"
          manualProgress={ch01ManualProgress}
          onProgressChange={setCh01Progress}
        >
          {/* Top Opening Hero Header (clear of envelope center & lifted ribbon) */}
          <div
            className="scrim-top-light"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              padding: '66px 18px 24px',
              textAlign: 'center',
              pointerEvents: 'none',
            }}
          >
            <div className="gu-ui" style={{ fontSize: 12.5, fontWeight: 700, color: '#b83227', letterSpacing: '0.03em' }}>
              {weddingData.brand.shreeGanesh}
            </div>
            <h1 className="gu-text" style={{ margin: '2px 0 0', fontSize: 28, color: '#182538', fontWeight: 700 }}>
              {weddingData.couple.namesGu}
            </h1>
            <div
              className="en-display"
              style={{
                display: 'inline-block',
                fontSize: 19,
                fontStyle: 'italic',
                color: '#6b4d20',
                marginTop: -2,
                padding: '2px 12px',
                borderRadius: 999,
                background: envelopeOpened ? 'rgba(247, 242, 231, 0.88)' : 'transparent',
                transition: 'background-color 0.3s ease',
              }}
            >
              {weddingData.couple.namesEn} · {weddingData.weddingDates.summaryEn}
            </div>
          </div>

          {/* Open Ivory Folio Inner Crest (visible once envelope unfolds via tap or scroll) */}
          <div
            style={{
              position: 'absolute',
              top: '37%',
              left: '28.5%',
              right: '28.5%',
              height: '26%',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              textAlign: 'center',
              padding: 8,
              pointerEvents: 'none',
              opacity: envelopeOpened ? 1 : 0,
              transform: envelopeOpened ? 'scale(1)' : 'scale(0.95)',
              transition: 'opacity 0.45s ease, transform 0.45s ease',
            }}
          >
            <div className="gu-ui" style={{ fontSize: 'clamp(9.5px, 2.7vw, 11px)', fontWeight: 700, color: '#b83227' }}>
              {weddingData.brand.kankotriLabel}
            </div>
            <div style={{ width: 28, height: 1, background: '#b58a4a', margin: '4px auto' }} />
            <div className="gu-text" style={{ fontSize: 'clamp(13.5px, 4vw, 16.5px)', fontWeight: 700, color: '#182538' }}>
              {weddingData.couple.namesGu}
            </div>
            <div style={{ fontSize: 'clamp(9px, 2.6vw, 10.5px)', fontWeight: 600, color: '#5a4e42', marginTop: 2 }}>
              {weddingData.weddingDates.summaryGu}
            </div>
            <div style={{ fontSize: 'clamp(8.5px, 2.4vw, 10px)', color: '#7d5b28', marginTop: 1 }}>{weddingData.weddingDates.cityEn}</div>
          </div>

          {/* Bottom Action Tray — Complete Initial Screen + 1-Tap Schedule Shortcut */}
          <div
            className="scrim-bottom-light"
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              padding: '34px 18px 22px',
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
                  className="pill-btn pill-btn-primary"
                  style={{ padding: '10px 18px', fontSize: 13.5 }}
                >
                  <Sparkles size={14} />
                  <span>કંકોત્રી ખોલો · Open Invite</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => scrollToTarget('ganesh-scene', 'story')}
                  className="pill-btn pill-btn-primary"
                  style={{ padding: '10px 18px', fontSize: 13.5 }}
                >
                  <ArrowDown size={14} />
                  <span>વાર્તા વાંચો · Scroll Story</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => scrollToTarget('schedule', 'schedule')}
                className="pill-btn"
                style={{
                  background: '#f7f2e7',
                  color: '#182538',
                  border: '1px solid rgba(181, 138, 74, 0.55)',
                  padding: '10px 16px',
                  fontSize: 13,
                }}
              >
                <CalendarDays size={14} color="#b83227" />
                <span>કાર્યક્રમ જુઓ</span>
              </button>
            </div>
            <p style={{ margin: 0, fontSize: 11.5, color: '#5a4e42' }}>
              Scroll slowly to untie the thread · {weddingData.weddingDates.cityEn}
            </p>
          </div>
        </SequenceStage>

        {/* CHAPTER 02: Auspicious Ganesha Invocation */}
        <section
          id="ganesh-scene"
          className="scene-stage"
          aria-label="Shree Ganeshay Namah Invocation"
          style={{ backgroundColor: '#efe9db' }}
        >
          <img
            src="/assets/static/ch02_ganesh.webp"
            alt="Fine antique-gold line art of Lord Ganesha seated on a lotus over handmade cotton paper"
            className="scene-poster"
            loading="lazy"
            decoding="async"
          />
          <div
            style={{
              position: 'absolute',
              top: '10%',
              left: 20,
              right: 20,
              textAlign: 'center',
            }}
          >
            <div style={{ fontSize: 10.5, letterSpacing: '0.16em', color: '#7d5b28', fontWeight: 700, textTransform: 'uppercase' }}>
              Chapter 02 · મંગલાચરણ
            </div>
            <h2 className="gu-text" style={{ margin: '4px 0 0', fontSize: 24, color: '#b83227', fontWeight: 700 }}>
              {weddingData.brand.shreeGanesh}
            </h2>
          </div>

          <div
            style={{
              position: 'absolute',
              bottom: '6%',
              left: 22,
              right: 22,
              textAlign: 'center',
            }}
          >
            <p className="gu-text" style={{ margin: 0, fontSize: 13.5, color: '#3b3229', fontWeight: 500 }}>
              {weddingData.brand.shloka}
            </p>
          </div>
        </section>

        {/* CHAPTER 03: Two Kites, One Sky Over Surat */}
        <SequenceStage
          id="kites-scene"
          seqName="ch03"
          frameCount={28}
          posterSrc="/assets/posters/ch03_poster.webp"
          reducedEndPosterSrc="/assets/posters/ch03_end_poster.webp"
          posterAlt="Saffron and forest-teal kites drifting over historic Surat wooden rooftops until their strings braid into one thread"
          reducedMotion={reducedMotion}
          onProgressChange={setCh03Progress}
        >
          <div
            style={{
              position: 'absolute',
              top: '6%',
              left: 18,
              right: 18,
              textAlign: 'center',
              pointerEvents: 'none',
              opacity: reducedMotion || ch03Progress > 0.3 ? 1 : 0.78,
              transition: 'opacity 0.4s ease',
            }}
          >
            <div
              style={{
                display: 'inline-block',
                background: 'rgba(247, 242, 231, 0.78)',
                backdropFilter: 'blur(4px)',
                borderRadius: 14,
                padding: '10px 16px',
                border: '1px solid rgba(181, 138, 74, 0.35)',
              }}
            >
              <div style={{ fontSize: 10, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#b83227', fontWeight: 700 }}>
                Chapter 03 · સુરતનું આકાશ
              </div>
              <h2 className="gu-text" style={{ margin: '2px 0 0', fontSize: 22, color: '#182538', fontWeight: 700 }}>
                {weddingData.kiteChapter.headingGu}
              </h2>
              <p style={{ margin: '2px 0 0', fontSize: 12.5, color: '#5a4e42', lineHeight: 1.4 }}>
                {weddingData.kiteChapter.sublineEn}
              </p>
            </div>
          </div>
        </SequenceStage>

        {/* CHAPTER 04: Thread Handoff -> Couple Story & Realistic Portraits */}
        <CoupleStoryChapter reducedMotion={reducedMotion} />

        {/* CHAPTER 05: Family Welcome Haveli Portal */}
        <SequenceStage
          id="family-scene"
          seqName="ch05"
          frameCount={28}
          posterSrc="/assets/posters/ch05_poster.webp"
          reducedEndPosterSrc="/assets/posters/ch05_end_poster.webp"
          posterAlt="Carved dark teakwood Gujarati haveli doors adorned with fresh marigold and Asopalav toran swinging open"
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
              padding: '66px 20px 38px',
              textAlign: 'center',
              pointerEvents: 'none',
              opacity: reducedMotion ? 1 : ch05Progress < 0.65 ? 1 : Math.max(0.22, 1 - (ch05Progress - 0.65) * 2.2),
              transition: 'opacity 0.25s ease',
            }}
          >
            <div style={{ fontSize: 10.5, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#b83227', fontWeight: 700 }}>
              {weddingData.familyInvite.blessingLineGu}
            </div>
            <h2 className="gu-text" style={{ margin: '3px 0 0', fontSize: 24, color: '#182538', fontWeight: 700 }}>
              {weddingData.familyInvite.headingGu}
            </h2>
            <p className="gu-ui" style={{ margin: '4px auto 0', maxWidth: 340, fontSize: 12.5, color: '#3b3229' }}>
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
          reducedMotion={reducedMotion}
          onProgressChange={setCh07Progress}
        >
          {/* Daytime Mehendi Badge (Ch.06) */}
          <div
            className="scrim-top-light"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              padding: '64px 20px 38px',
              textAlign: 'center',
              pointerEvents: 'none',
              opacity: reducedMotion ? 0 : ch07Progress < 0.48 ? 1 : 0,
              transition: 'opacity 0.4s ease',
            }}
          >
            <div style={{ fontSize: 10.5, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#1a4a46', fontWeight: 700 }}>
              Chapter 06 · Saturday Morning
            </div>
            <h2 className="gu-text" style={{ margin: '2px 0 0', fontSize: 25, color: '#182538', fontWeight: 700 }}>
              {weddingData.events[0].nameGu}
            </h2>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: '#7d5b28' }}>
              {weddingData.events[0].dayLabel} · {weddingData.events[0].timeDisplay}
            </div>
          </div>

          {/* Twilight Sangeet Badge (Ch.07) */}
          <div
            className="scrim-top-indigo"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              padding: '64px 20px 40px',
              textAlign: 'center',
              pointerEvents: 'none',
              opacity: reducedMotion || ch07Progress >= 0.48 ? 1 : 0,
              transition: 'opacity 0.45s ease',
            }}
          >
            <div style={{ fontSize: 10.5, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#ffcf7d', fontWeight: 700 }}>
              Chapter 07 · Saturday Evening
            </div>
            <h2 className="gu-text" style={{ margin: '2px 0 0', fontSize: 25, color: '#ffffff', fontWeight: 700 }}>
              {weddingData.events[1].nameGu}
            </h2>
            <div style={{ fontSize: 13.5, fontWeight: 600, color: '#f2d9a0' }}>
              {weddingData.events[1].dayLabel} · {weddingData.events[1].timeDisplay}
            </div>
          </div>
        </SequenceStage>

        {/* BESPOKE CH07 -> CH08 WIPE: Patan Patola Silk */}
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
          reducedMotion={reducedMotion}
        >
          <div
            className="scrim-top-indigo"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              padding: '64px 20px 44px',
              textAlign: 'center',
              pointerEvents: 'none',
            }}
          >
            <div style={{ fontSize: 10.5, letterSpacing: '0.15em', textTransform: 'uppercase', color: '#ffcf7d', fontWeight: 700 }}>
              Chapter 08 · Sunday Evening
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

        {/* CHAPTER 09: Hastmelap Sacred Knot -> Mandap Muhurat Climax */}
        <SequenceStage
          id="mandap-scene"
          seqName="ch09"
          frameCount={28}
          posterSrc="/assets/posters/ch09_poster.webp"
          reducedEndPosterSrc="/assets/posters/ch09_end_poster.webp"
          posterAlt="Braided kanku-ivory sacred Hastmelap knot resolving into the illuminated carved teak wedding Mandap"
          nocturnal
          reducedMotion={reducedMotion}
          onProgressChange={setCh09Progress}
        >
          {/* Knot Title (Early Scroll) */}
          <div
            className="scrim-top-indigo"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              padding: '64px 20px 36px',
              textAlign: 'center',
              pointerEvents: 'none',
              opacity: !reducedMotion && ch09Progress < 0.4 ? 1 : 0,
              transition: 'opacity 0.35s ease',
            }}
          >
            <div style={{ fontSize: 10.5, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#ffcf7d', fontWeight: 700 }}>
              Chapter 09 · ગાંઠ જોડવી
            </div>
            <h2 className="gu-text" style={{ margin: '3px 0 0', fontSize: 25, color: '#ffffff', fontWeight: 700 }}>
              છેડાછેડી અને સપ્તપદી
            </h2>
            <div style={{ fontSize: 13, color: '#f2d9a0' }}>Two lives knotted in firelight and blessings</div>
          </div>

          {/* Mandap Muhurat Reveal (Settled Climax) */}
          <div
            className="scrim-top-indigo"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              padding: '64px 20px 38px',
              textAlign: 'center',
              pointerEvents: 'none',
              opacity: reducedMotion || ch09Progress >= 0.4 ? 1 : 0,
              transition: 'opacity 0.45s ease',
            }}
          >
            <div style={{ fontSize: 10.5, letterSpacing: '0.16em', textTransform: 'uppercase', color: '#ffcf7d', fontWeight: 700 }}>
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
              padding: '32px 18px 82px',
              textAlign: 'center',
              opacity: reducedMotion || ch09Progress >= 0.35 ? 1 : 0.7,
              transition: 'opacity 0.4s ease',
            }}
          >
            <div style={{ fontSize: 12.5, color: '#efe9db', marginBottom: 10 }}>
              <MapPin size={13} style={{ display: 'inline', verticalAlign: 'text-bottom', color: '#df8b25', marginRight: 4 }} />
              {weddingData.events[3].venueName} · {weddingData.events[3].venueArea}
            </div>
            <button
              type="button"
              onClick={() => scrollToTarget('schedule', 'schedule')}
              className="pill-btn pill-btn-primary"
              style={{ padding: '9px 18px' }}
            >
              <CalendarDays size={14} />
              <span>Full Schedule &amp; Venue Guide · કાર્યક્રમ</span>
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
            paddingTop: 18,
            paddingBottom: 104,
            textAlign: 'center',
            borderTop: '1px solid rgba(181, 138, 74, 0.3)',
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

          <div style={{ paddingInline: 22, marginTop: 4 }}>
            <h2 className="gu-text" style={{ margin: 0, fontSize: 21, color: '#182538', fontWeight: 700 }}>
              {weddingData.closing.blessingGu}
            </h2>
            <p style={{ margin: '6px auto 0', maxWidth: 360, fontSize: 13.5, color: '#5a4e42', lineHeight: 1.55 }}>
              {weddingData.closing.blessingEn}
            </p>
            <div className="gu-ui" style={{ marginTop: 12, fontSize: 14, fontWeight: 700, color: '#b83227' }}>
              {weddingData.closing.hostsGu}
            </div>
            <div style={{ fontSize: 12.5, color: '#7d5b28', fontWeight: 600 }}>{weddingData.closing.hostsEn}</div>

            <div className="brass-rule" style={{ margin: '18px auto', maxWidth: 260 }} />

            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={handleShareInvite}
                className="pill-btn pill-btn-primary"
                style={{ padding: '9px 16px' }}
              >
                {copiedInvite ? <Check size={14} /> : <Share2 size={14} />}
                <span>{copiedInvite ? 'Invite Link Copied' : 'Share Kankotri'}</span>
              </button>

              <button
                type="button"
                onClick={() => scrollToTarget('top', 'story')}
                className="pill-btn pill-btn-ghost"
                style={{ padding: '9px 16px', color: '#182538', border: '1px solid rgba(181, 138, 74, 0.4)' }}
              >
                <ArrowUp size={14} />
                <span>ફરીથી વાંચો · Top</span>
              </button>
            </div>

            <p style={{ margin: '16px auto 0', fontSize: 11, color: '#7a6c5d', maxWidth: 340, lineHeight: 1.45 }}>
              {weddingData.closing.rsvpPhoneDisplay}
              <br />
              {weddingData.closing.rsvpNote}
            </p>
          </div>
        </footer>
      </main>

      {/* Bottom 1-Tap Dock for Returning Wedding-Day Guests (appears cleanly past Hero) */}
      <nav
        className="bottom-dock"
        aria-label="Quick navigation"
        style={{
          opacity: showBottomDock ? 1 : 0,
          pointerEvents: showBottomDock ? 'auto' : 'none',
          transform: showBottomDock ? 'translate(-50%, 0)' : 'translate(-50%, 14px)',
          transition: 'opacity 0.28s ease, transform 0.28s ease',
        }}
      >
        <button
          type="button"
          className={`dock-item ${activeDock === 'story' ? 'active' : ''}`}
          onClick={() => scrollToTarget('story', 'story')}
        >
          <span className="dock-item-gu">કથા</span>
          <span className="dock-item-en">Story</span>
        </button>

        <button
          type="button"
          className={`dock-item ${activeDock === 'schedule' ? 'active' : ''}`}
          onClick={() => scrollToTarget('schedule', 'schedule')}
        >
          <span className="dock-item-gu">કાર્યક્રમ</span>
          <span className="dock-item-en">Schedule</span>
        </button>

        <button
          type="button"
          className={`dock-item ${activeDock === 'venues' ? 'active' : ''}`}
          onClick={() => scrollToTarget('venues', 'venues')}
        >
          <span className="dock-item-gu">સ્થળ</span>
          <span className="dock-item-en">Venues</span>
        </button>
      </nav>
    </>
  );
}
