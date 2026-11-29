import { useEffect, useRef, useState } from 'react';

export interface UseEdgeSwipeBackOptions {
  onBack: () => void;
  enabled?: boolean;
  edgeThresholdPx?: number; // Standard 35px
  triggerDistancePx?: number; // Standard 75px
}

export function useEdgeSwipeBack({
  onBack,
  enabled = true,
  edgeThresholdPx = 35,
  triggerDistancePx = 75,
}: UseEdgeSwipeBackOptions) {
  const [swipeProgress, setSwipeProgress] = useState<number>(0);
  const [isSwiping, setIsSwiping] = useState<boolean>(false);

  const startXRef = useRef<number | null>(null);
  const startYRef = useRef<number | null>(null);
  const isHorizontalRef = useRef<boolean>(false);
  const onBackRef = useRef(onBack);
  onBackRef.current = onBack;

  useEffect(() => {
    if (!enabled) {
      setIsSwiping(false);
      setSwipeProgress(0);
      return;
    }

    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return;
      const touch = e.touches[0];
      if (touch.clientX <= edgeThresholdPx) {
        startXRef.current = touch.clientX;
        startYRef.current = touch.clientY;
        isHorizontalRef.current = false;
      } else {
        startXRef.current = null;
        startYRef.current = null;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (startXRef.current === null || startYRef.current === null) return;
      const touch = e.touches[0];
      const dx = touch.clientX - startXRef.current;
      const dy = touch.clientY - startYRef.current;

      if (dx <= 0) {
        setSwipeProgress(0);
        setIsSwiping(false);
        return;
      }

      // Prüfen, ob die Bewegung überwiegend horizontal verläuft (|dx| > |dy| * 1.5)
      if (!isHorizontalRef.current) {
        if (Math.abs(dx) > 10) {
          if (Math.abs(dx) > Math.abs(dy) * 1.5) {
            isHorizontalRef.current = true;
          } else {
            // Vertikale Scroll-Bewegung -> Geste abbrechen
            startXRef.current = null;
            startYRef.current = null;
            return;
          }
        }
      }

      if (isHorizontalRef.current) {
        setIsSwiping(true);
        const progress = Math.min(1, Math.max(0, dx / triggerDistancePx));
        setSwipeProgress(progress);
      }
    };

    const handleTouchEnd = (e: TouchEvent) => {
      if (startXRef.current !== null && isHorizontalRef.current) {
        const touch = e.changedTouches[0];
        const dx = touch.clientX - startXRef.current;
        const dy = touch.clientY - (startYRef.current ?? 0);

        if (dx >= triggerDistancePx && Math.abs(dx) > Math.abs(dy) * 1.5) {
          onBackRef.current();
        }
      }

      startXRef.current = null;
      startYRef.current = null;
      isHorizontalRef.current = false;
      setIsSwiping(false);
      setSwipeProgress(0);
    };

    const handleTouchCancel = () => {
      startXRef.current = null;
      startYRef.current = null;
      isHorizontalRef.current = false;
      setIsSwiping(false);
      setSwipeProgress(0);
    };

    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', handleTouchEnd, { passive: true });
    window.addEventListener('touchcancel', handleTouchCancel, { passive: true });

    return () => {
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleTouchEnd);
      window.removeEventListener('touchcancel', handleTouchCancel);
    };
  }, [enabled, edgeThresholdPx, triggerDistancePx]);

  return { isSwiping, swipeProgress };
}

interface EdgeSwipeIndicatorProps {
  isSwiping: boolean;
  progress: number;
}

export function EdgeSwipeIndicator({ isSwiping, progress }: EdgeSwipeIndicatorProps) {
  if (!isSwiping || progress <= 0.05) return null;

  const isTriggered = progress >= 1.0;
  // Sanftes Einfahren von links (left-3) und leichtes Vergrößern (scale)
  const translateX = Math.round((-1 + progress) * 16);
  const scale = (0.85 + progress * 0.23).toFixed(2);
  const opacity = Math.min(1, progress * 1.4);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-1/2 left-3 z-50 -translate-y-1/2 transition-transform duration-75 ease-out"
      style={{
        transform: `translateY(-50%) translateX(${translateX}px) scale(${scale})`,
        opacity,
      }}
    >
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-full border backdrop-blur-md transition-colors duration-150 ${
          isTriggered
            ? 'border-[var(--accent)] bg-[var(--accent)] text-[var(--on-accent)]'
            : 'border-[var(--border-glass-rim)] bg-[var(--bg-glass)] text-[var(--text-primary)]'
        }`}
      >
        <span className="material-symbols-rounded text-[24px]">chevron_left</span>
      </div>
    </div>
  );
}
