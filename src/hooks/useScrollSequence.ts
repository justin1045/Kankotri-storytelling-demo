import { useCallback, useEffect, useRef, useState } from 'react';

type FrameAsset = ImageBitmap | HTMLImageElement;

interface UseScrollSequenceOptions {
  seqName: string;
  frameCount: number;
  enabled: boolean;
  eager?: boolean;
  containerRef: React.RefObject<HTMLElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  initialProgress?: number;
}

function getAssetDimensions(asset: FrameAsset): { w: number; h: number } {
  if (typeof ImageBitmap !== 'undefined' && asset instanceof ImageBitmap) {
    return { w: asset.width, h: asset.height };
  }
  const img = asset as HTMLImageElement;
  return { w: img.naturalWidth, h: img.naturalHeight };
}

/**
 * Progressively loads WebP sequence frames, pre-decodes them into GPU-ready
 * ImageBitmaps off the main thread, caches canvas dimensions via ResizeObserver
 * (zero scroll-time layout thrash), and draws at clamped DPR <= 1.5.
 */
export function useScrollSequence({
  seqName,
  frameCount,
  enabled,
  eager = false,
  containerRef,
  canvasRef,
  initialProgress = 0,
}: UseScrollSequenceOptions) {
  const framesRef = useRef<(FrameAsset | null)[]>([]);
  const loadedFlagsRef = useRef<boolean[]>([]);
  const startedLoadRef = useRef(false);
  const lastDrawnIdxRef = useRef(-1);
  const progressRef = useRef(initialProgress);
  const canvasSizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const [firstFrameReady, setFirstFrameReady] = useState(false);

  // Measure canvas once and track resizes without querying DOM during scroll
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !enabled) return;

    const updateSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const cw = canvas.clientWidth || 390;
      const ch = canvas.clientHeight || 693;
      const tw = Math.max(300, Math.round(cw * dpr));
      const th = Math.max(533, Math.round(ch * dpr));
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
      }
      canvasSizeRef.current = { w: tw, h: th };
      lastDrawnIdxRef.current = -1; // force crisp repaint after resize
    };

    updateSize();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateSize);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [canvasRef, enabled]);

  const drawNearestLoaded = useCallback(
    (targetIdx: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const clamped = Math.max(0, Math.min(frameCount - 1, targetIdx));
      if (clamped === lastDrawnIdxRef.current && loadedFlagsRef.current[clamped]) return;

      let asset = loadedFlagsRef.current[clamped] ? framesRef.current[clamped] : null;
      let chosenIdx = clamped;

      if (!asset) {
        for (let offset = 1; offset < frameCount; offset++) {
          const prev = clamped - offset;
          if (prev >= 0 && loadedFlagsRef.current[prev] && framesRef.current[prev]) {
            asset = framesRef.current[prev];
            chosenIdx = prev;
            break;
          }
          const next = clamped + offset;
          if (next < frameCount && loadedFlagsRef.current[next] && framesRef.current[next]) {
            asset = framesRef.current[next];
            chosenIdx = next;
            break;
          }
        }
      }

      if (!asset) return;
      const { w: targetW, h: targetH } = canvasSizeRef.current;
      if (!targetW || !targetH) return;

      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      const { w: srcW, h: srcH } = getAssetDimensions(asset);
      if (!srcW || !srcH) return;

      const scale = Math.max(targetW / srcW, targetH / srcH);
      const drawW = srcW * scale;
      const drawH = srcH * scale;
      const dx = (targetW - drawW) * 0.5;
      const dy = (targetH - drawH) * 0.5;

      ctx.drawImage(asset, dx, dy, drawW, drawH);
      lastDrawnIdxRef.current = chosenIdx;
    },
    [canvasRef, frameCount]
  );

  const setProgress = useCallback(
    (progress: number) => {
      const clamped = Math.max(0, Math.min(1, progress));
      progressRef.current = clamped;
      if (!enabled) return;
      const idx = Math.round(clamped * (frameCount - 1));
      drawNearestLoaded(idx);
    },
    [drawNearestLoaded, enabled, frameCount]
  );

  const startFetching = useCallback(() => {
    if (startedLoadRef.current || !enabled) return;
    startedLoadRef.current = true;

    framesRef.current = new Array(frameCount).fill(null);
    loadedFlagsRef.current = new Array(frameCount).fill(false);

    // Anchor keyframes load first so rapid scrolling immediately has coarse coverage
    const priorityOrder: number[] = [];
    const stepBuckets = [0, frameCount - 1, Math.floor(frameCount * 0.5), Math.floor(frameCount * 0.25), Math.floor(frameCount * 0.75)];
    for (const a of stepBuckets) {
      if (a >= 0 && a < frameCount && !priorityOrder.includes(a)) priorityOrder.push(a);
    }
    for (let step = 2; step <= 4; step += 2) {
      for (let i = 0; i < frameCount; i += step) {
        if (!priorityOrder.includes(i)) priorityOrder.push(i);
      }
    }
    for (let i = 0; i < frameCount; i++) {
      if (!priorityOrder.includes(i)) priorityOrder.push(i);
    }

    let cancelled = false;

    const loadIndex = async (i: number): Promise<void> => {
      if (cancelled) return;
      const frameNum = String(i + 1).padStart(3, '0');
      const src = `/assets/seq/${seqName}/frame_${frameNum}.webp`;

      await new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        img.src = src;
        img.onload = async () => {
          if (cancelled) {
            resolve();
            return;
          }
          let finalAsset: FrameAsset = img;
          if (typeof createImageBitmap === 'function') {
            try {
              finalAsset = await createImageBitmap(img);
            } catch {
              finalAsset = img;
            }
          }
          if (cancelled) {
            if (typeof ImageBitmap !== 'undefined' && finalAsset instanceof ImageBitmap) {
              finalAsset.close();
            }
            resolve();
            return;
          }
          framesRef.current[i] = finalAsset;
          loadedFlagsRef.current[i] = true;
          if (i === 0) {
            setFirstFrameReady(true);
          }
          const activeIdx = Math.round(progressRef.current * (frameCount - 1));
          if (Math.abs(activeIdx - i) <= 2 || lastDrawnIdxRef.current === -1) {
            drawNearestLoaded(activeIdx);
          }
          resolve();
        };
        img.onerror = () => resolve();
      });
    };

    // 2 parallel fetches keep mobile networks super responsive
    let cursor = 0;
    const worker = async () => {
      while (cursor < priorityOrder.length && !cancelled) {
        const nextIdx = priorityOrder[cursor++];
        await loadIndex(nextIdx);
      }
    };
    void Promise.all([worker(), worker()]);

    return () => {
      cancelled = true;
      for (const asset of framesRef.current) {
        if (typeof ImageBitmap !== 'undefined' && asset instanceof ImageBitmap) {
          asset.close();
        }
      }
    };
  }, [drawNearestLoaded, enabled, frameCount, seqName]);

  useEffect(() => {
    if (!enabled) return;
    if (eager) {
      // Wait for initial paint before streaming animation frames
      const timer = window.setTimeout(() => {
        startFetching();
      }, 320);
      return () => window.clearTimeout(timer);
    }
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      return startFetching();
    }
    let cleanupFetch: (() => void) | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          cleanupFetch = startFetching();
          observer.disconnect();
        }
      },
      { rootMargin: '650px 0px' }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cleanupFetch?.();
    };
  }, [containerRef, eager, enabled, startFetching]);

  return { setProgress, firstFrameReady };
}
