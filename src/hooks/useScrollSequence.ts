import { useCallback, useEffect, useRef, useState } from 'react';
import { assetUrl } from '../data/weddingData';

type FrameAsset = ImageBitmap | HTMLImageElement;

interface UseScrollSequenceOptions {
  seqName: string;
  frameCount: number;
  enabled: boolean;
  eager?: boolean;
  loadFrames?: boolean;
  containerRef: React.RefObject<HTMLElement | null>;
  canvasRef: React.RefObject<HTMLCanvasElement | null>;
  initialProgress?: number;
}

interface FetchJob {
  seqName: string;
  index: number;
  priority: number;
  run: () => Promise<void>;
}

const MAX_CONCURRENT_JOBS = 6;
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

/**
 * Boost priority of frames closest to the user's current active scroll index
 * so scrubbing/jumping into any chapter paints its active frame immediately.
 */
function prioritizeActiveSeq(seqName: string, activeIdx: number) {
  let reordered = false;
  for (const job of pendingQueue) {
    if (job.seqName === seqName) {
      job.priority = Math.abs(job.index - activeIdx);
      reordered = true;
    } else if (job.priority < 50) {
      job.priority += 80;
    }
  }
  if (reordered) {
    pendingQueue.sort((a, b) => a.priority - b.priority);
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
 * Progressive WebP frame loader & sub-frame canvas compositor.
 * Guarantees zero resize blackout: whenever canvas backing width/height resets
 * (e.g. 390px -> 360px rotation), invalidates cache and synchronously repaints
 * the active frame, while never hiding the underlying poster until a real pixel
 * frame has actually painted.
 */
export function useScrollSequence({
  seqName,
  frameCount,
  enabled,
  eager = false,
  loadFrames = true,
  containerRef,
  canvasRef,
  initialProgress = 0,
}: UseScrollSequenceOptions) {
  const framesRef = useRef<(FrameAsset | null)[]>([]);
  const loadedFlagsRef = useRef<boolean[]>([]);
  const startedLoadRef = useRef(false);
  const lastDrawKeyRef = useRef('');
  const lastDrawnIdxRef = useRef(-1);
  const progressRef = useRef(initialProgress);
  const canvasSizeRef = useRef<{ w: number; h: number }>({ w: 0, h: 0 });
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const cancelledRef = useRef(false);
  const [hasValidCanvasFrame, setHasValidCanvasFrame] = useState(false);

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
    (progress: number, fastFlick = false): boolean => {
      const canvas = canvasRef.current;
      if (!canvas) return false;
      const { w: targetW, h: targetH } = canvasSizeRef.current;
      if (!targetW || !targetH) return false;

      const f = Math.max(0, Math.min(1, progress)) * Math.max(0, frameCount - 1);
      const i0 = Math.floor(f);
      const i1 = Math.min(frameCount - 1, i0 + 1);
      const frac = f - i0;

      const k0 = findNearestLoadedIndex(i0);
      if (k0 < 0) return false;

      const asset0 = framesRef.current[k0];
      if (!asset0) return false;

      const canBlend =
        !fastFlick &&
        i1 !== i0 &&
        frac > 0.06 &&
        frac < 0.94 &&
        loadedFlagsRef.current[i1] &&
        framesRef.current[i1];
      const drawKey = canBlend ? `${k0}-${i1}-${Math.round(frac * 14)}` : `${k0}`;
      if (drawKey === lastDrawKeyRef.current) return true;

      // Use alpha: true so even before first bitmap blits, poster underneath stays visible (zero black box)
      const ctx = ctxRef.current || canvas.getContext('2d', { alpha: true });
      if (!ctx) return false;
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
      lastDrawnIdxRef.current = k0;
      setHasValidCanvasFrame(true);
      return true;
    },
    [canvasRef, drawCover, findNearestLoadedIndex, frameCount]
  );

  // Sync backing size & IMMEDIATELY redraw on resize/orientationchange (fixes 390->360 black canvas defect!)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !enabled) return;

    const updateSize = () => {
      const cw = canvas.clientWidth || 390;
      const ch = canvas.clientHeight || 693;
      const scaleToSourceMax = Math.min(1.15, 432 / Math.max(1, cw));
      const tw = Math.max(320, Math.min(480, Math.round(cw * scaleToSourceMax)));
      const th = Math.max(568, Math.min(860, Math.round(ch * scaleToSourceMax)));
      if (canvas.width !== tw || canvas.height !== th) {
        canvas.width = tw;
        canvas.height = th;
        ctxRef.current = canvas.getContext('2d', { alpha: true });
      }
      canvasSizeRef.current = { w: tw, h: th };
      lastDrawKeyRef.current = '';
      // Critical: resizing canvas.width clears pixels immediately — synchronously repaint current progress!
      const painted = drawBlendedAtProgress(progressRef.current, true);
      if (!painted) {
        setHasValidCanvasFrame(false);
      }
    };

    updateSize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateSize) : null;
    ro?.observe(canvas);
    window.addEventListener('orientationchange', updateSize, { passive: true });
    return () => {
      ro?.disconnect();
      window.removeEventListener('orientationchange', updateSize);
    };
  }, [canvasRef, drawBlendedAtProgress, enabled]);

  const setProgress = useCallback(
    (progress: number, fastFlick = false) => {
      const clamped = Math.max(0, Math.min(1, progress));
      progressRef.current = clamped;
      if (!enabled) return;
      const targetIdx = Math.round(clamped * Math.max(0, frameCount - 1));
      if (!loadedFlagsRef.current[targetIdx]) {
        prioritizeActiveSeq(seqName, targetIdx);
      }
      drawBlendedAtProgress(clamped, fastFlick);
    },
    [drawBlendedAtProgress, enabled, frameCount, seqName]
  );

  const enqueueSequenceFrames = useCallback(
    (priorityBase: number) => {
      if (!enabled) return;
      cancelledRef.current = false;

      if (framesRef.current.length !== frameCount) {
        framesRef.current = new Array(frameCount).fill(null);
        loadedFlagsRef.current = new Array(frameCount).fill(false);
      }

      const activeIdx = Math.round(progressRef.current * Math.max(0, frameCount - 1));
      const order: number[] = [];
      const stride = Math.max(3, Math.floor(frameCount / 7));
      // Load closest active frame first, then evenly spaced keyframes, then remaining neighbors
      order.push(activeIdx);
      for (let i = 0; i < frameCount; i += stride) {
        if (!order.includes(i)) order.push(i);
      }
      if (!order.includes(frameCount - 1)) order.push(frameCount - 1);
      const rest: number[] = [];
      for (let i = 0; i < frameCount; i++) {
        if (!order.includes(i)) rest.push(i);
      }
      rest.sort((a, b) => Math.abs(a - activeIdx) - Math.abs(b - activeIdx));
      order.push(...rest);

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
              const src = assetUrl(`/assets/seq/${seqName}/frame_${frameNum}.webp`);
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
                  if (typeof ImageBitmap !== 'undefined' && asset instanceof ImageBitmap) asset.close();
                  resolve();
                  return;
                }
                framesRef.current[frameIdx] = asset;
                loadedFlagsRef.current[frameIdx] = true;
                const activeIdx = Math.round(progressRef.current * Math.max(0, frameCount - 1));
                const prevDist =
                  lastDrawnIdxRef.current >= 0
                    ? Math.abs(lastDrawnIdxRef.current - activeIdx)
                    : Number.POSITIVE_INFINITY;
                const newDist = Math.abs(frameIdx - activeIdx);
                if (newDist <= prevDist || Math.abs(activeIdx - frameIdx) <= 2 || !lastDrawKeyRef.current) {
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
    if (!enabled || !loadFrames) return;

    if (eager) {
      startedLoadRef.current = true;
      enqueueSequenceFrames(0);
      return () => {
        cancelledRef.current = true;
        removeSeqJobs(seqName);
        for (const asset of framesRef.current) {
          if (typeof ImageBitmap !== 'undefined' && asset instanceof ImageBitmap) asset.close();
        }
      };
    }

    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      startedLoadRef.current = true;
      enqueueSequenceFrames(100);
      return;
    }

    const nearObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          if (!startedLoadRef.current) {
            startedLoadRef.current = true;
            const distPriority = Math.min(600, Math.round(Math.abs(entry.boundingClientRect.top) / 12));
            enqueueSequenceFrames(60 + distPriority);
          } else {
            const targetIdx = Math.round(progressRef.current * Math.max(0, frameCount - 1));
            prioritizeActiveSeq(seqName, targetIdx);
          }
        }
      },
      { rootMargin: '340px 0px' }
    );

    const farObserver = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry && !entry.isIntersecting && startedLoadRef.current) {
          cancelledRef.current = true;
          removeSeqJobs(seqName);
          lastDrawnIdxRef.current = -1;
          lastDrawKeyRef.current = '';
          evictOffscreenBitmaps();
        }
      },
      { rootMargin: '3200px 0px' }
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
  }, [containerRef, eager, enabled, loadFrames, enqueueSequenceFrames, evictOffscreenBitmaps, seqName]);

  return { setProgress, hasValidCanvasFrame };
}
