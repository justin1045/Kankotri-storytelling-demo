import { useEffect, useRef } from 'react';
import { useScrollSequence } from '../hooks/useScrollSequence';

interface SequenceStageProps {
  id?: string;
  seqName: string;
  frameCount: number;
  posterSrc: string;
  reducedEndPosterSrc?: string;
  posterAlt: string;
  focalPoint?: string;
  eager?: boolean;
  nocturnal?: boolean;
  reducedMotion: boolean;
  pinned?: boolean;
  /** CSS height of outer sticky runway container (e.g. '220svh'). */
  runwayHeight?: string;
  /** Fraction of pinned travel during which frames animate [0..1]; remainder holds steady for reading. */
  motionFinishAt?: number;
  /** Imperative 60fps progress hook — drives overlays via direct DOM styles with zero React re-renders. */
  onScrub?: (displayed: number, raw: number, stageEl: HTMLDivElement) => void;
  children?: React.ReactNode;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * Pure Compositor-Sticky Story Stage (v4):
 * Uses native CSS `position: sticky` inside `.pin-runway` so touch flicks and
 * fast mobile scrolling never suffer JS `position: fixed` pin-spacer snapping.
 * An IntersectionObserver-gated rAF loop runs only while this stage is near the
 * viewport, keeping idle CPU cost strictly 0ms.
 */
export function SequenceStage({
  id,
  seqName,
  frameCount,
  posterSrc,
  reducedEndPosterSrc,
  posterAlt,
  focalPoint = '50% 50%',
  eager = false,
  nocturnal = false,
  reducedMotion,
  pinned = true,
  runwayHeight = '220svh',
  motionFinishAt = 0.78,
  onScrub,
  children,
}: SequenceStageProps) {
  const runwayRef = useRef<HTMLElement | null>(null);
  const stickyRef = useRef<HTMLDivElement | null>(null);
  const frameBoxRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const onScrubRef = useRef(onScrub);
  onScrubRef.current = onScrub;

  const displayedRef = useRef(0);
  const inViewRef = useRef(eager);
  const rafRef = useRef(0);

  const { setProgress, firstFrameReady } = useScrollSequence({
    seqName,
    frameCount,
    enabled: !reducedMotion,
    eager,
    runwayRef,
    canvasRef,
    initialProgress: 0,
  });

  useEffect(() => {
    if (reducedMotion) return;
    const runwayEl = runwayRef.current;
    const stickyEl = stickyRef.current;
    if (!runwayEl || !stickyEl) return;

    let stopped = false;

    const getViewportHeight = () => {
      const h = stickyEl.clientHeight || document.documentElement.clientHeight || window.innerHeight || 800;
      return Math.max(480, h);
    };

    const readRawProgress = () => {
      const rect = runwayEl.getBoundingClientRect();
      const vh = getViewportHeight();
      if (pinned) {
        const travel = Math.max(1, rect.height - vh);
        return clamp01(-rect.top / travel);
      }
      return clamp01((vh - rect.top) / (vh + rect.height));
    };

    const applyFrameAndOverlays = (displayed: number, raw: number, fastFlick: boolean) => {
      const frameProg = clamp01(displayed / Math.max(0.25, motionFinishAt));
      setProgress(frameProg, fastFlick);

      if (frameBoxRef.current) {
        const zoom = 1 + Math.sin(frameProg * Math.PI) * 0.022;
        frameBoxRef.current.style.transform = `scale3d(${zoom.toFixed(4)}, ${zoom.toFixed(4)}, 1)`;
      }

      onScrubRef.current?.(displayed, raw, stickyEl);
    };

    const loop = () => {
      rafRef.current = 0;
      if (stopped) return;

      const raw = readRawProgress();
      const cur = displayedRef.current;
      const delta = raw - cur;
      const absDelta = Math.abs(delta);

      let next = raw;
      let keepRunning = inViewRef.current;

      if (absDelta < 0.0012) {
        if (cur !== raw) {
          displayedRef.current = raw;
          applyFrameAndOverlays(raw, raw, false);
        }
      } else {
        // Snap rapidly on anchor jumps; damp gently during interactive drag
        next = absDelta > 0.32 ? raw : cur + delta * 0.3;
        displayedRef.current = next;
        applyFrameAndOverlays(next, raw, absDelta > 0.025);
        keepRunning = true;
      }

      if (keepRunning && !stopped) {
        rafRef.current = requestAnimationFrame(loop);
      }
    };

    const startLoop = () => {
      if (!rafRef.current && !stopped) {
        rafRef.current = requestAnimationFrame(loop);
      }
    };

    // Initial synchronous alignment (critical for anchor jumps or reload mid-page)
    const initRaw = readRawProgress();
    displayedRef.current = initRaw;
    applyFrameAndOverlays(initRaw, initRaw, false);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries.some((e) => e.isIntersecting);
              inViewRef.current = visible;
              if (visible) startLoop();
            },
            { rootMargin: '260px 0px' }
          )
        : null;

    io?.observe(runwayEl);
    window.addEventListener('scroll', startLoop, { passive: true });
    if (eager) startLoop();

    return () => {
      stopped = true;
      io?.disconnect();
      window.removeEventListener('scroll', startLoop);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [eager, motionFinishAt, pinned, reducedMotion, setProgress]);

  const activePoster = reducedMotion && reducedEndPosterSrc ? reducedEndPosterSrc : posterSrc;

  return (
    <section
      id={id}
      ref={runwayRef}
      className={`pin-runway ${nocturnal ? 'is-nocturnal' : ''}`}
      style={!reducedMotion && pinned ? { height: runwayHeight } : undefined}
      aria-label={posterAlt}
    >
      <div
        ref={stickyRef}
        className={`sticky-stage ${nocturnal ? 'is-nocturnal' : ''}`}
      >
        <div ref={frameBoxRef} className="stage-frame-box">
          <img
            src={activePoster}
            alt={posterAlt}
            className="scene-poster"
            style={{
              objectPosition: focalPoint,
              visibility: !reducedMotion && firstFrameReady ? 'hidden' : 'visible',
            }}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
          />
          {!reducedMotion && <canvas ref={canvasRef} className="scene-canvas" aria-hidden="true" />}
          {/* Edge feather placed directly over artwork boundaries so there is NEVER a horizontal crop line */}
          <div
            className={nocturnal ? 'edge-feather-indigo' : 'edge-feather-light'}
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 4 }}
            aria-hidden="true"
          />
        </div>
        {children}
      </div>
    </section>
  );
}
