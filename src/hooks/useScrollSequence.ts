import { useCallback, useEffect, useRef, useState } from 'react';

type FrameAsset = ImageBitmap | HTMLImageElement;

interface UseScrollSequenceOptions {
  seqName: string;
  frameCount: number;
  enabled: boolean;
  eager?: boolean;
  runwayRef: React.RefObject<HTMLElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  initialProgress?: number;
}

interface FetchJob {
  seqName: string;
  index: number;
  priority: number;
  run: () => Promise<void>;
}

/**
 * Shared global download/decode queue across all sequence chapters.
 * Prevents off-screen chapters from saturating mobile network connections or
 * causing concurrent bitmap decode spikes during active thumb scrolling.
 */
const MAX_CONCURRENT_JOBS = 3;
let activeJobCount = 0;
const pendingQueue: FetchJob[] = [];

function scheduleFetchJob(job: FetchJob) {
  pendingQueue.push(job);
  pendingQueue.sort((a, b) => a.priority - b.priority);
  drainQueue();
}

function drainQueue() {
  while (activeJobCount < MAX_CONCURRENT_JOBS && pendingQueue.length > 0) {
    const next = pendingQueue.shift();
    if (!next) break;
    activeJobCount++;
    next
      .run()
      .catch(() => {})
      .finally(() => {
        activeJobCount--;
        drainQueue();
      });
  }
}

function removeSeqJobs(seqName: string) {
  for (let i = pendingQueue.length - 1; i >= 0; i--) {
    if (pendingQueue[i].seqName === seqName) {
      pendingQueue.splice(i, 1);
    }
  }
}

function getAssetDimensions(asset: FrameAsset): { w: number; h: number } {
  if (typeof ImageBitmap !== 'undefined' && asset instanceof ImageBitmap) {
    return { w: asset.width, h: asset.height };
  }
  const img = asset as HTMLImageElement;
  return { w: img.naturalWidth, h: img.naturalHeight };
}

/**
 * Mobile-tuned WebP sequence loader & 2D compositor:
 * - Backs canvas at source-native 432x768 ceiling (GPU CSS upscales cleanly with zero 2x CPU blit cost)
 * - Keyframe-first + sequential infill inside a global concurrency-capped queue
 * - Skips redundant double-blending during fast thumb flicks; cross-blends smoothly when slowing/holding
 * - Evicts decoded ImageBitmaps from far off-screen chapters (retaining key anchors) to keep VRAM low
 */
export function useScrollSequence({
  seqName,
  frameCount,
  enabled,
  eager = false,
  runwayRef,
  canvasRef,
  initialProgress = 0,
}: UseScrollSequenceOptions) {
  const framesRef = useRef<(FrameAsset | null)[]>([]);
  const loadedFlagsRef = useRef<boolean[]>([]);
  const startedLoadRef = useRef(false);
  const lastDrawKeyRef = useRef('');
  const progressRef = useRef(initialProgress);
  const canvasSizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const cancelledRef = useRef(false);
  const [firstFrameReady, setFirstFrameReady] = useState(false);

  // Measure canvas backing dimensions once — capped to native asset ceiling (432x768)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !enabled) return;

    const updateSize = () => {
      const cw = canvas.clientWidth || 390;
      const ch = canvas.clientHeight || 693;
      // Match natural 432x768 WebP resolution ceiling: eliminates unnecessary CPU bilinear scaling
      const scaleToSourceMax = Math.min(1.15, 432 / Math.max(1, cw));
      const tw = Math.max(320, Math.min(480, Math.round(cw * scaleToSourceMax)));
      const th = Math.max(568, Math.min(860, Math.round(ch * scaleToSourceMax)));
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
        ctxRef.current = canvas.getContext('2d', { alpha: false, desynchronized: true });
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
      if (ctx.globalAlpha !== alpha) ctx.globalAlpha = alpha;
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
    (progress: number, fastFlick = false) => {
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

      // Single crisp blit during fast swipe; sub-frame optical blend when gliding smoothly
      const canBlend =
        !fastFlick &&
        i1 !== i0 &&
        frac > 0.06 &&
        frac < 0.94 &&
        loadedFlagsRef.current[i1] &&
        framesRef.current[i1];
      const drawKey = canBlend ? `${k0}-${i1}-${Math.round(frac * 14)}` : `${k0}`;
      if (drawKey === lastDrawKeyRef.current) return;

      const ctx = ctxRef.current || canvas.getContext('2d', { alpha: false });
      if (!ctx) return;
      ctxRef.current = ctx;

      drawCover(ctx, asset0, targetW, targetH, 1);
      if (canBlend) {
        const asset1 = framesRef.current[i1];
        if (asset1) {
          drawCover(ctx, asset1, targetW, targetH, frac);
        }
      }
      if (ctx.globalAlpha !== 1) ctx.globalAlpha = 1;
      lastDrawKeyRef.current = drawKey;
    },
    [canvasRef, drawCover, findNearestLoadedIndex, frameCount]
  );

  const setProgress = useCallback(
    (progress: number, fastFlick = false) => {
      const clamped = Math.max(0, Math.min(1, progress));
      progressRef.current = clamped;
      if (!enabled) return;
      drawBlendedAtProgress(clamped, fastFlick);
    },
    [drawBlendedAtProgress, enabled]
  );

  const enqueueSequenceFrames = useCallback(
    (priorityBase: number) => {
      if (!enabled) return;
      cancelledRef.current = false;

      if (framesRef.current.length !== frameCount) {
        framesRef.current = new Array(frameCount).fill(null);
        loadedFlagsRef.current = new Array(frameCount).fill(false);
      }

      // 1) Evenly spaced key anchors for immediate continuous sweep feedback (~7 files)
      const order: number[] = [];
      const stride = Math.max(3, Math.floor(frameCount / 7));
      for (let i = 0; i < frameCount; i += stride) order.push(i);
      if (!order.includes(frameCount - 1)) order.push(frameCount - 1);
      // 2) Sequential infill so scrubbing never jumps backward across gaps
      for (let i = 0; i < frameCount; i++) {
        if (!order.includes(i)) order.push(i);
      }

      order.forEach((frameIdx, rank) => {
        if (loadedFlagsRef.current[frameIdx] && framesRef.current[frameIdx]) return;

        scheduleFetchJob({
          seqName,
          index: frameIdx,
          priority: priorityBase + rank,
          run: () =>
            new Promise<void>((resolve) => {
              if (cancelledRef.current || loadedFlagsRef.current[frameIdx]) {
                resolve();
                return;
              }
              const frameNum = String(frameIdx + 1).padStart(3, '0');
              const src = `/assets/seq/${seqName}/frame_${frameNum}.webp`;
              const img = new Image();
              img.decoding = 'async';
              img.src = src;

              img.onload = async () => {
                if (cancelledRef.current) {
                  resolve();
                  return;
                }
                let asset: FrameAsset = img;
                if (typeof createImageBitmap === 'function') {
                  try {
                    asset = await createImageBitmap(img);
                  } catch {
                    asset = img;
                  }
                }
                if (cancelledRef.current) {
                  if (typeof ImageBitmap !== 'undefined' && asset instanceof ImageBitmap) {
                    asset.close();
                  }
                  resolve();
                  return;
                }
                framesRef.current[frameIdx] = asset;
                loadedFlagsRef.current[frameIdx] = true;
                if (frameIdx === 0) {
                  setFirstFrameReady(true);
                }
                const activeIdx = Math.round(progressRef.current * (frameCount - 1));
                if (Math.abs(activeIdx - frameIdx) <= 3 || !lastDrawKeyRef.current) {
                  lastDrawKeyRef.current = '';
                  drawBlendedAtProgress(progressRef.current);
                }
                resolve();
              };
              img.onerror = () => resolve();
            }),
        });
      });
    },
    [drawBlendedAtProgress, enabled, frameCount, seqName]
  );

  const evictOffscreenBitmaps = useCallback(() => {
    const mid = Math.floor(frameCount * 0.5);
    const keep = new Set([0, mid, frameCount - 1]);
    for (let i = 0; i < framesRef.current.length; i++) {
      if (keep.has(i)) continue;
      const asset = framesRef.current[i];
      if (asset && typeof ImageBitmap !== 'undefined' && asset instanceof ImageBitmap) {
        asset.close();
      }
      framesRef.current[i] = null;
      loadedFlagsRef.current[i] = false;
    }
    startedLoadRef.current = false;
  }, [frameCount]);

  useEffect(() => {
    if (!enabled) return;

    if (eager) {
      const id = window.setTimeout(() => {
        if (!startedLoadRef.current) {
          startedLoadRef.current = true;
          enqueueSequenceFrames(0);
        }
      }, 120);
      return () => {
        window.clearTimeout(id);
        cancelledRef.current = true;
        removeSeqJobs(seqName);
        for (const asset of framesRef.current) {
          if (typeof ImageBitmap !== 'undefined' && asset instanceof ImageBitmap) asset.close();
        }
      };
    }

    const el = runwayRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      startedLoadRef.current = true;
      enqueueSequenceFrames(100);
      return;
    }

    // Load within ~900px of viewport; evict decoded non-anchor bitmaps if scrolled >2600px away
    const nearObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting) {
          if (!startedLoadRef.current) {
            startedLoadRef.current = true;
            const distPriority = Math.min(800, Math.round(Math.abs(entry.boundingClientRect.top) / 10));
            enqueueSequenceFrames(100 + distPriority);
          }
        }
      },
      { rootMargin: '950px 0px' }
    );

    const farObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && !entry.isIntersecting && startedLoadRef.current) {
          cancelledRef.current = true;
          removeSeqJobs(seqName);
          evictOffscreenBitmaps();
        }
      },
      { rootMargin: '2600px 0px' }
    );

    nearObserver.observe(el);
    farObserver.observe(el);

    return () => {
      nearObserver.disconnect();
      farObserver.disconnect();
      cancelledRef.current = true;
      removeSeqJobs(seqName);
      for (const asset of framesRef.current) {
        if (typeof ImageBitmap !== 'undefined' && asset instanceof ImageBitmap) asset.close();
      }
    };
  }, [eager, enabled, enqueueSequenceFrames, evictOffscreenBitmaps, runwayRef, seqName]);

  return { setProgress, firstFrameReady };
}
