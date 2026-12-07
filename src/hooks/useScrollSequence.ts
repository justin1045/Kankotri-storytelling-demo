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
 * Progressively loads WebP sequence frames into off-thread ImageBitmaps
 * and performs smooth sub-frame optical cross-blending (globalAlpha) so
 * slow mobile thumb-scrubs glide like 60fps liquid cinema.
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
  const lastDrawKeyRef = useRef('');
  const progressRef = useRef(initialProgress);
  const canvasSizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const [firstFrameReady, setFirstFrameReady] = useState(false);

  // Measure canvas once and observe resizes cleanly without scroll-time layout reads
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
      lastDrawKeyRef.current = '';
    };

    updateSize();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(updateSize);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [canvasRef, enabled]);

  const drawCover = useCallback(
    (ctx: CanvasRenderingContext2D, asset: FrameAsset, targetW: number, targetH: number, alpha = 1) => {
      const { w: srcW, h: srcH } = getAssetDimensions(asset);
      if (!srcW || !srcH) return;
      const scale = Math.max(targetW / srcW, targetH / srcH);
      const drawW = srcW * scale;
      const drawH = srcH * scale;
      const dx = (targetW - drawW) * 0.5;
      const dy = (targetH - drawH) * 0.5;
      ctx.globalAlpha = alpha;
      ctx.drawImage(asset, dx, dy, drawW, drawH);
    },
    []
  );

  const findNearestLoadedIndex = useCallback(
    (idx: number): number => {
      if (loadedFlagsRef.current[idx] && framesRef.current[idx]) return idx;
      for (let offset = 1; offset < frameCount; offset++) {
        const prev = idx - offset;
        if (prev >= 0 && loadedFlagsRef.current[prev] && framesRef.current[prev]) return prev;
        const next = idx + offset;
        if (next < frameCount && loadedFlagsRef.current[next] && framesRef.current[next]) return next;
      }
      return -1;
    },
    [frameCount]
  );

  const drawBlendedAtProgress = useCallback(
    (progress: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const { w: targetW, h: targetH } = canvasSizeRef.current;
      if (!targetW || !targetH) return;

      const f = Math.max(0, Math.min(1, progress)) * (frameCount - 1);
      const i0 = Math.floor(f);
      const i1 = Math.min(frameCount - 1, i0 + 1);
      const frac = f - i0;

      const k0 = findNearestLoadedIndex(i0);
      if (k0 < 0) return;

      const asset0 = framesRef.current[k0];
      if (!asset0) return;

      const canBlend = i1 !== i0 && frac > 0.03 && loadedFlagsRef.current[i1] && framesRef.current[i1];
      const drawKey = canBlend ? `${k0}-${i1}-${Math.round(frac * 20)}` : `${k0}`;
      if (drawKey === lastDrawKeyRef.current) return;

      const ctx = canvas.getContext('2d', { alpha: false });
      if (!ctx) return;

      drawCover(ctx, asset0, targetW, targetH, 1);
      if (canBlend) {
        const asset1 = framesRef.current[i1];
        if (asset1) {
          drawCover(ctx, asset1, targetW, targetH, frac);
        }
      }
      ctx.globalAlpha = 1;
      lastDrawKeyRef.current = drawKey;
    },
    [canvasRef, drawCover, findNearestLoadedIndex, frameCount]
  );

  const setProgress = useCallback(
    (progress: number) => {
      const clamped = Math.max(0, Math.min(1, progress));
      progressRef.current = clamped;
      if (!enabled) return;
      drawBlendedAtProgress(clamped);
    },
    [drawBlendedAtProgress, enabled]
  );

  const startFetching = useCallback(() => {
    if (startedLoadRef.current || !enabled) return;
    startedLoadRef.current = true;

    framesRef.current = new Array(frameCount).fill(null);
    loadedFlagsRef.current = new Array(frameCount).fill(false);

    // Coarse-to-fine loading order so rapid flicks always hit sharp keyframes first
    const priorityOrder: number[] = [];
    const anchors = [0, frameCount - 1, Math.floor(frameCount * 0.5), Math.floor(frameCount * 0.25), Math.floor(frameCount * 0.75)];
    for (const a of anchors) {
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
          if (Math.abs(activeIdx - i) <= 2 || !lastDrawKeyRef.current) {
            lastDrawKeyRef.current = '';
            drawBlendedAtProgress(progressRef.current);
          }
          resolve();
        };
        img.onerror = () => resolve();
      });
    };

    let cursor = 0;
    const worker = async () => {
      while (cursor < priorityOrder.length && !cancelled) {
        const nextIdx = priorityOrder[cursor++];
        await loadIndex(nextIdx);
      }
    };
    void Promise.all([worker(), worker(), worker()]);

    return () => {
      cancelled = true;
      for (const asset of framesRef.current) {
        if (typeof ImageBitmap !== 'undefined' && asset instanceof ImageBitmap) {
          asset.close();
        }
      }
    };
  }, [drawBlendedAtProgress, enabled, frameCount, seqName]);

  useEffect(() => {
    if (!enabled) return;
    if (eager) {
      const timer = window.setTimeout(() => {
        startFetching();
      }, 240);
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
      { rootMargin: '1200px 0px' }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cleanupFetch?.();
    };
  }, [containerRef, eager, enabled, startFetching]);

  return { setProgress, firstFrameReady };
}
