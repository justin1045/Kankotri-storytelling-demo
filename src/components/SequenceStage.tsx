import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useScrollSequence } from '../hooks/useScrollSequence';

gsap.registerPlugin(ScrollTrigger);

export interface SequenceStageProps {
  id?: string;
  className?: string;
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
  /** ScrollTrigger pinned runway length (e.g. '+=95%') */
  pinRunway?: string;
  /** Progress fraction [0..1] when frame animation completes, leaving remainder steady for reading */
  motionFinishAt?: number;
  /** Direct ScrollTrigger progress hook — runs on single unified animation clock */
  onScrub?: (displayed: number, raw: number, stageEl: HTMLElement) => void;
  /** Discrete subtle GPU scale drift amplitude across scroll [default 0.04] */
  scaleDrift?: number;
  /** Media container wrapper class override for responsive editorial framing */
  mediaClassName?: string;
  /** Optional overlays anchored directly inside the media frame (tracks media bounds across breakpoints) */
  mediaOverlay?: React.ReactNode;
  children?: React.ReactNode;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

/**
 * Single-Clock GSAP ScrollTrigger Pinned Stage:
 * - Drives canvas frames & GPU transform breathing in 1:1 sync with Lenis / ScrollTrigger (no double damping).
 * - Preserves poster beneath <canvas> at all times so viewport resizes NEVER flash black.
 */
export function SequenceStage({
  id,
  className = '',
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
  pinRunway = '+=95%',
  motionFinishAt = 0.80,
  onScrub,
  scaleDrift = 0.04,
  mediaClassName = 'stage-frame-box',
  mediaOverlay,
  children,
}: SequenceStageProps) {
  const stageRef = useRef<HTMLElement | null>(null);
  const mediaMotionRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const onScrubRef = useRef(onScrub);
  onScrubRef.current = onScrub;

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

    const applyProgress = (p: number) => {
      const frameProg = clamp01(p / Math.max(0.25, motionFinishAt));
      setProgress(frameProg);

      // Continuous 60/120fps GPU micro-zoom breathing between keyframes
      if (mediaMotionRef.current && scaleDrift > 0) {
        const s = 1 + frameProg * scaleDrift;
        mediaMotionRef.current.style.transform = `scale3d(${s.toFixed(4)}, ${s.toFixed(4)}, 1)`;
      }

      onScrubRef.current?.(p, p, el);
    };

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
        onUpdate: (self) => applyProgress(self.progress),
        onRefresh: (self) => applyProgress(self.progress),
      });
    }, stageRef);

    applyProgress(0);
    return () => ctx.revert();
  }, [motionFinishAt, pinRunway, pinned, reducedMotion, scaleDrift, setProgress]);

  const activePoster = (reducedMotion || showEndPoster) && reducedEndPosterSrc ? reducedEndPosterSrc : posterSrc;

  return (
    <section
      id={id}
      ref={stageRef}
      className={`pinned-stage ${nocturnal ? 'is-nocturnal' : ''} ${className}`}
      aria-label={posterAlt}
    >
      <div className={mediaClassName}>
        <div ref={mediaMotionRef} style={{ position: 'absolute', inset: 0, willChange: 'transform' }}>
          <img
            src={activePoster}
            alt={posterAlt}
            className="scene-poster"
            style={{ objectPosition: focalPoint, zIndex: 1 }}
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
        </div>
        <div
          className={nocturnal ? 'edge-feather-indigo' : 'edge-feather-light'}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 4 }}
          aria-hidden="true"
        />
        {mediaOverlay}
      </div>
      {children}
    </section>
  );
}
