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
  /** Pin this chapter to the viewport with dedicated scroll runway for true cinema pacing. */
  pinned?: boolean;
  /** Total scroll distance while pinned (e.g. '+=140%'). */
  pinRunway?: string;
  /** Map scroll [0..1] to animation [0..1] (e.g. 0.72 lets final 28% hold still for reading). */
  motionFinishAt?: number;
  onProgressChange?: (progress: number) => void;
  manualProgress?: number | null;
  children?: React.ReactNode;
}

/**
 * Full-bleed pinned 3D-parallax chapter stage.
 * Smooths scrub progress with GSAP ticker + sub-frame canvas blending,
 * adds subtle perspective depth on scroll, and holds the final composition
 * comfortably before releasing into the next chapter.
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
  pinRunway = '+=135%',
  motionFinishAt = 0.76,
  onProgressChange,
  manualProgress = null,
  children,
}: SequenceStageProps) {
  const wrapperRef = useRef<HTMLElement | null>(null);
  const frameBoxRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const lastReportedRef = useRef(-1);
  const targetRawRef = useRef(0);
  const displayedRawRef = useRef(0);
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

  // Damped 60fps ticker with subtle 3D depth breathing on the stage container
  useEffect(() => {
    if (reducedMotion) return;

    const tick = () => {
      const target = targetRawRef.current;
      const cur = displayedRawRef.current;
      const delta = target - cur;

      if (Math.abs(delta) < 0.0015) {
        if (cur !== target) {
          displayedRawRef.current = target;
          const mapped = Math.min(1, target / Math.max(0.25, motionFinishAt));
          setProgress(mapped);
        }
        return;
      }

      const next = Math.abs(delta) > 0.45 ? target : cur + delta * 0.24;
      displayedRawRef.current = next;

      // Finish frame motion slightly before pin ends so reading holds steady
      const frameProg = Math.min(1, Math.max(0, next / Math.max(0.25, motionFinishAt)));
      setProgress(frameProg);

      // Subtle 3D depth parallax on the art frame
      if (frameBoxRef.current) {
        const zScale = 1.0 + Math.sin(next * Math.PI) * 0.025;
        const tilt = (0.5 - next) * 1.4;
        frameBoxRef.current.style.transform = `scale(${zScale.toFixed(4)}) rotateX(${tilt.toFixed(2)}deg)`;
      }

      if (onProgressChange && Math.abs(next - lastReportedRef.current) > 0.02) {
        lastReportedRef.current = next;
        onProgressChange(next);
      }
    };

    gsap.ticker.add(tick);
    return () => gsap.ticker.remove(tick);
  }, [motionFinishAt, onProgressChange, reducedMotion, setProgress]);

  useEffect(() => {
    if (manualProgress === null || reducedMotion) return;
    targetRawRef.current = Math.max(targetRawRef.current, manualProgress * motionFinishAt);
  }, [manualProgress, motionFinishAt, reducedMotion]);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el || reducedMotion) return;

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
        onUpdate: (self) => {
          const override = manualProgressRef.current;
          const minFromTap = override !== null ? override * motionFinishAt : 0;
          targetRawRef.current = Math.max(minFromTap, self.progress);
        },
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, [motionFinishAt, pinRunway, pinned, reducedMotion]);

  const activePoster = reducedMotion && reducedEndPosterSrc ? reducedEndPosterSrc : posterSrc;

  return (
    <section
      id={id}
      ref={wrapperRef}
      className={`pinned-stage ${nocturnal ? 'is-nocturnal edge-feather-indigo' : 'edge-feather-light'}`}
      aria-label={posterAlt}
    >
      <div ref={frameBoxRef} className="stage-frame-box">
        <img
          src={activePoster}
          alt={posterAlt}
          className="scene-poster"
          style={{
            objectPosition: focalPoint,
            opacity: !reducedMotion && firstFrameReady ? 0.01 : 1,
            transition: 'opacity 0.25s ease',
          }}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
        />
        {!reducedMotion && <canvas ref={canvasRef} className="scene-canvas" aria-hidden="true" />}
      </div>
      {children}
    </section>
  );
}
