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
  nocturnal?: boolean;
  reducedMotion: boolean;
  /** Optional scrub progress callback so overlays sync cleanly with the sequence frames. */
  onProgressChange?: (progress: number) => void;
  /** Optional imperative progress trigger (e.g. "Tap to Open" on Ch01). */
  manualProgress?: number | null;
  scrollStart?: string;
  scrollEnd?: string;
  children?: React.ReactNode;
}

/**
 * Scroll-choreographed 9:16 canvas chapter stage.
 * Uses damped GSAP-ticker progress interpolation for silky frame playback on fast
 * mobile flicks and reversals, with instant poster fallback underneath.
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
  onProgressChange,
  manualProgress = null,
  scrollStart = 'top 78%',
  scrollEnd = 'bottom 22%',
  children,
}: SequenceStageProps) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lastReportedRef = useRef(-1);
  const targetProgressRef = useRef(manualProgress ?? 0);
  const displayedProgressRef = useRef(manualProgress ?? 0);
  const manualProgressRef = useRef<number | null>(manualProgress);
  manualProgressRef.current = manualProgress;

  const { setProgress, firstFrameReady } = useScrollSequence({
    seqName,
    frameCount,
    enabled: !reducedMotion,
    eager,
    containerRef: wrapperRef,
    canvasRef,
    initialProgress: manualProgress ?? 0,
  });

  // Shared GSAP ticker smoothing loop (pauses automatically when converged)
  useEffect(() => {
    if (reducedMotion) return;

    const tick = () => {
      const target = targetProgressRef.current;
      const cur = displayedProgressRef.current;
      const delta = target - cur;
      if (Math.abs(delta) < 0.002) {
        if (cur !== target) {
          displayedProgressRef.current = target;
          setProgress(target);
        }
        return;
      }
      // Snap on big anchor jumps (>45%), smoothly damp normal scroll/flicks
      const next = Math.abs(delta) > 0.45 ? target : cur + delta * 0.28;
      displayedProgressRef.current = next;
      setProgress(next);

      if (onProgressChange && Math.abs(next - lastReportedRef.current) > 0.03) {
        lastReportedRef.current = next;
        onProgressChange(next);
      }
    };

    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [onProgressChange, reducedMotion, setProgress]);

  useEffect(() => {
    if (manualProgress === null || reducedMotion) return;
    targetProgressRef.current = manualProgress;
  }, [manualProgress, reducedMotion]);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || reducedMotion) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: el,
        start: scrollStart,
        end: scrollEnd,
        scrub: true,
        onUpdate: (self) => {
          const override = manualProgressRef.current;
          const effective = override !== null ? Math.max(override, self.progress) : self.progress;
          targetProgressRef.current = effective;
        },
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, [reducedMotion, scrollEnd, scrollStart]);

  const activePoster = reducedMotion && reducedEndPosterSrc ? reducedEndPosterSrc : posterSrc;

  return (
    <section
      id={id}
      ref={wrapperRef}
      className={`scene-stage ${nocturnal ? 'is-nocturnal' : ''}`}
      aria-label={posterAlt}
    >
      <img
        src={activePoster}
        alt={posterAlt}
        className="scene-poster"
        style={{
          objectPosition: focalPoint,
          opacity: !reducedMotion && firstFrameReady ? 0.01 : 1,
          transition: 'opacity 0.22s ease',
        }}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
      {!reducedMotion && <canvas ref={canvasRef} className="scene-canvas" aria-hidden="true" />}
      {children}
    </section>
  );
}
