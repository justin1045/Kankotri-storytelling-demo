import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useScrollSequence } from '../hooks/useScrollSequence';

gsap.registerPlugin(ScrollTrigger);

interface SequenceStageProps {
  id?: string;
  seqName: string;
  frameCount: number;
  posterSrc: string;
  reducedEndPosterSrc?: string;
  posterAlt: string;
  focalPoint?: string;
  eager?: boolean;
  loadFrames?: boolean;
  showEndPoster?: boolean;
  nocturnal?: boolean;
  reducedMotion: boolean;
  pinned?: boolean;
  /** ScrollTrigger pinned runway length (e.g. '+=135%') */
  pinRunway?: string;
  /** Progress fraction [0..1] when frame animation completes, leaving remainder steady for reading */
  motionFinishAt?: number;
  /** Imperative 60fps progress hook — animates refs directly with zero continuous React re-renders */
  onScrub?: (displayed: number, raw: number, stageEl: HTMLElement) => void;
  /** Discrete phase boolean callback (e.g. cover open state, nocturnal flip) */
  children?: React.ReactNode;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * GSAP ScrollTrigger Pinned Stationery Stage (Phase 2):
 * - Coordinates scrubbing with Lenis/GSAP clock without React scroll-time re-renders
 * - Preserves poster underneath `<canvas>` so viewport resizing (390->360) NEVER shows a blank/black box
 * - Frames photographic assets softly inside paper/indigo feathered edges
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
  loadFrames = true,
  showEndPoster = false,
  nocturnal = false,
  reducedMotion,
  pinned = true,
  pinRunway = '+=140%',
  motionFinishAt = 0.78,
  onScrub,
  children,
}: SequenceStageProps) {
  const stageRef = useRef<HTMLElement | null>(null);
  const frameBoxRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const onScrubRef = useRef(onScrub);
  onScrubRef.current = onScrub;

  const targetRawRef = useRef(0);
  const displayedRef = useRef(0);
  const activeRef = useRef(eager);

  const { setProgress, hasValidCanvasFrame } = useScrollSequence({
    seqName,
    frameCount,
    enabled: !reducedMotion,
    loadFrames,
    eager,
    containerRef: stageRef,
    canvasRef,
    initialProgress: 0,
  });

  useEffect(() => {
    const el = stageRef.current;
    if (!el || reducedMotion) return;

    const applyProgress = (displayed: number, raw: number, fastFlick: boolean) => {
      const frameProg = clamp01(displayed / Math.max(0.25, motionFinishAt));
      setProgress(frameProg, fastFlick);
      onScrubRef.current?.(displayed, raw, el);
    };

    const tick = () => {
      if (!activeRef.current && Math.abs(targetRawRef.current - displayedRef.current) < 0.001) return;
      const raw = targetRawRef.current;
      const cur = displayedRef.current;
      const delta = raw - cur;
      const absDelta = Math.abs(delta);

      if (absDelta < 0.0012) {
        if (cur !== raw) {
          displayedRef.current = raw;
          applyProgress(raw, raw, false);
        }
        return;
      }

      const next = absDelta > 0.34 ? raw : cur + delta * 0.28;
      displayedRef.current = next;
      applyProgress(next, raw, absDelta > 0.025);
    };

    gsap.ticker.add(tick);

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: 'top top',
        end: pinned ? pinRunway : 'bottom top',
        pin: pinned,
        pinSpacing: pinned,
        anticipatePin: pinned ? 1 : 0,
        invalidateOnRefresh: true,
        scrub: true,
        onToggle: (self) => {
          activeRef.current = self.isActive || eager;
        },
        onUpdate: (self) => {
          targetRawRef.current = self.progress;
        },
        onRefresh: (self) => {
          targetRawRef.current = self.progress;
          displayedRef.current = self.progress;
          applyProgress(self.progress, self.progress, true);
        },
      });
    }, stageRef);

    return () => {
      gsap.ticker.remove(tick);
      ctx.revert();
    };
  }, [eager, motionFinishAt, pinRunway, pinned, reducedMotion, setProgress]);

  const activePoster = (reducedMotion || showEndPoster) && reducedEndPosterSrc ? reducedEndPosterSrc : posterSrc;

  return (
    <section
      id={id}
      ref={stageRef}
      className={`pinned-stage ${nocturnal ? 'is-nocturnal' : ''}`}
      aria-label={posterAlt}
    >
      <div ref={frameBoxRef} className="stage-frame-box">
        {/* Always keep properly framed poster mounted beneath canvas (prevents resize flash/blackout!) */}
        <img
          src={activePoster}
          alt={posterAlt}
          className="scene-poster"
          style={{
            objectPosition: focalPoint,
            zIndex: 1,
          }}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
        {!reducedMotion && (
          <canvas
            ref={canvasRef}
            className="scene-canvas"
            style={{
              zIndex: 2,
              opacity: hasValidCanvasFrame && !showEndPoster ? 1 : 0,
            }}
            aria-hidden="true"
          />
        )}
        <div
          className={nocturnal ? 'edge-feather-indigo' : 'edge-feather-light'}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 4 }}
          aria-hidden="true"
        />
      </div>
      {children}
    </section>
  );
}
