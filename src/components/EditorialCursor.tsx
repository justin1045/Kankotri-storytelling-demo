import { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface EditorialCursorProps {
  reducedMotion: boolean;
}

/**
 * Tactile desktop-only magnetic lens cursor (`pointer: fine`).
 * Uses gsap.quickTo directly on DOM transform (0 React renders per mousemove).
 */
export function EditorialCursor({ reducedMotion }: EditorialCursorProps) {
  const cursorRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    if (!window.matchMedia?.('(pointer: fine)').matches) return;

    const el = cursorRef.current;
    const labelEl = labelRef.current;
    if (!el || !labelEl) return;

    const xTo = gsap.quickTo(el, 'x', { duration: 0.22, ease: 'power3.out' });
    const yTo = gsap.quickTo(el, 'y', { duration: 0.22, ease: 'power3.out' });
    let visible = false;

    const onMove = (e: PointerEvent) => {
      if (!visible) {
        visible = true;
        el.style.opacity = '1';
      }
      xTo(e.clientX);
      yTo(e.clientY);
    };

    const onOver = (e: Event) => {
      const target = (e.target as HTMLElement | null)?.closest?.('[data-cursor]');
      const label = target?.getAttribute('data-cursor') || '';
      if (label) {
        labelEl.textContent = label;
        el.classList.add('is-labeled');
      } else {
        labelEl.textContent = '';
        el.classList.remove('is-labeled');
      }
    };

    const onLeave = () => {
      visible = false;
      el.style.opacity = '0';
      el.classList.remove('is-labeled');
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerover', onOver, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerover', onOver);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div ref={cursorRef} className="editorial-cursor" aria-hidden="true">
      <span ref={labelRef} />
    </div>
  );
}
