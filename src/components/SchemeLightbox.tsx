import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export interface SchemeLightboxProps {
  isOpen: boolean;
  onClose: () => void;
  imageSrc: string;
  title: string;
  sourceText: string;
}

export function SchemeLightbox({
  isOpen,
  onClose,
  imageSrc,
  title,
  sourceText,
}: SchemeLightboxProps) {
  const [scale, setScale] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef({ x: 0, y: 0, posX: 0, posY: 0 });
  const pinchStartDistRef = useRef<number | null>(null);
  const pinchStartScaleRef = useRef(1);
  const containerRef = useRef<HTMLDivElement>(null);

  // Reset zoom & pan when opening or switching images
  useEffect(() => {
    if (!isOpen) return;
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, [isOpen, imageSrc]);

  // Scrollen der Seite dahinter sperren und Hintergrund-Inhalte verbergen, solange die Lightbox offen ist
  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const appRoot = document.getElementById('root');
    const prevVisibility = appRoot?.style.visibility ?? '';
    if (appRoot) {
      appRoot.style.visibility = 'hidden';
      appRoot.setAttribute('aria-hidden', 'true');
    }
    return () => {
      document.body.style.overflow = previous;
      if (appRoot) {
        appRoot.style.visibility = prevVisibility;
        appRoot.removeAttribute('aria-hidden');
      }
    };
  }, [isOpen]);

  // Handle ESC key
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const zoomIn = useCallback(() => {
    setScale((prev) => Math.min(prev + 0.5, 4));
  }, []);

  const zoomOut = useCallback(() => {
    setScale((prev) => {
      const next = Math.max(prev - 0.5, 1);
      if (next === 1) setPosition({ x: 0, y: 0 });
      return next;
    });
  }, []);

  const resetZoom = useCallback(() => {
    setScale(1);
    setPosition({ x: 0, y: 0 });
  }, []);

  const handleDoubleClick = () => {
    if (scale > 1) {
      resetZoom();
    } else {
      setScale(2.2);
    }
  };

  // Mouse / Pointer drag
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (scale <= 1) return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      posX: position.x,
      posY: position.y,
    };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || scale <= 1) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPosition({
      x: dragStartRef.current.posX + dx,
      y: dragStartRef.current.posY + dy,
    });
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isDragging) {
      setIsDragging(false);
      try {
        (e.target as HTMLElement).releasePointerCapture(e.pointerId);
      } catch {
        // ignore if already released
      }
    }
  };

  // Wheel zoom (nativer Listener mit passive: false, damit preventDefault ohne Konsolenwarnung greift)
  useEffect(() => {
    if (!isOpen) return;
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (e.deltaY < 0) {
        zoomIn();
      } else {
        zoomOut();
      }
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [isOpen, zoomIn, zoomOut]);

  // Touch pinch-to-zoom
  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      pinchStartDistRef.current = dist;
      pinchStartScaleRef.current = scale;
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && pinchStartDistRef.current !== null) {
      const dist = Math.hypot(
        e.touches[0].clientX - e.touches[1].clientX,
        e.touches[0].clientY - e.touches[1].clientY
      );
      const factor = dist / pinchStartDistRef.current;
      const newScale = Math.min(Math.max(pinchStartScaleRef.current * factor, 1), 4);
      setScale(newScale);
      if (newScale === 1) setPosition({ x: 0, y: 0 });
    }
  };

  const handleTouchEnd = () => {
    pinchStartDistRef.current = null;
  };

  if (!isOpen) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Vollbildansicht: ${title}`}
      className="fixed inset-0 z-[60] flex h-[100dvh] w-full flex-col overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)] select-none"
    >
      {/* Top Bar */}
      <div
        className="z-10 flex shrink-0 items-center justify-between gap-2 border-b border-[var(--border-separator)] bg-[var(--bg-elevated)] px-4 py-2.5"
        style={{
          paddingTop: 'max(10px, env(safe-area-inset-top, 0px))',
          paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))',
          paddingRight: 'max(16px, env(safe-area-inset-right, 0px))',
        }}
      >
        <div className="min-w-0 flex-1 pr-2">
          <h2 className="truncate text-[15px] font-semibold text-[var(--text-primary)]">{title}</h2>
          <p className="text-[12px] text-[var(--text-secondary)]">
            {scale > 1
              ? `${Math.round(scale * 100)}% Zoom (Verschieben möglich)`
              : 'Doppeltippen oder Buttons zum Zoomen'}
          </p>
        </div>

        {/* Zoom Controls & Close Button */}
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={zoomOut}
            disabled={scale <= 1}
            aria-label="Verkleinern"
            title="Verkleinern"
            className="flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-inner-hover)] disabled:opacity-35 disabled:pointer-events-none active:scale-95"
          >
            <span className="material-symbols-rounded text-[22px]">zoom_out</span>
          </button>

          <button
            type="button"
            onClick={resetZoom}
            aria-label="Zoom zurücksetzen"
            title="Zoom 100%"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center px-2 py-1 text-[13px] font-semibold rounded-md text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-inner-hover)] tabular-nums active:scale-95"
          >
            {Math.round(scale * 100)}%
          </button>

          <button
            type="button"
            onClick={zoomIn}
            disabled={scale >= 4}
            aria-label="Vergrößern"
            title="Vergrößern"
            className="flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-inner-hover)] disabled:opacity-35 disabled:pointer-events-none active:scale-95"
          >
            <span className="material-symbols-rounded text-[22px]">zoom_in</span>
          </button>

          <div className="mx-1 h-5 w-[1px] bg-[var(--border-separator)]" aria-hidden="true" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Vollbild schließen"
            title="Schließen (ESC)"
            className="flex h-11 w-11 min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-[var(--surface-inner-bg)] text-[var(--text-primary)] transition-colors hover:bg-[var(--surface-inner-hover)] active:scale-95"
          >
            <span className="material-symbols-rounded text-[22px]">close</span>
          </button>
        </div>
      </div>

      {/* Main Image Container */}
      <div
        ref={containerRef}
        onClick={(e) => {
          if (e.target === containerRef.current && scale === 1) {
            onClose();
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        className={`relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[var(--bg-canvas)] p-2 sm:p-4 ${
          scale > 1 ? (isDragging ? 'cursor-grabbing' : 'cursor-grab') : 'cursor-zoom-in'
        }`}
        style={{ touchAction: scale > 1 ? 'none' : 'pan-x pan-y' }}
      >
        <img
          src={imageSrc}
          alt={title}
          draggable={false}
          onDoubleClick={handleDoubleClick}
          style={{
            transform: `translate(${position.x}px, ${position.y}px) scale(${scale})`,
            transformOrigin: 'center center',
            transition: isDragging ? 'none' : 'transform 150ms ease-out',
            maxWidth: '100%',
            maxHeight: '100%',
            objectFit: 'contain',
          }}
          className="select-none pointer-events-auto rounded-[var(--radius-control)] border border-[var(--border-separator)] bg-white p-2"
        />
      </div>

      {/* Footer / Caption */}
      <div
        className="shrink-0 border-t border-[var(--border-separator)] bg-[var(--bg-elevated)] px-4 py-2 text-center"
        style={{
          paddingBottom: 'max(10px, env(safe-area-inset-bottom, 0px))',
          paddingLeft: 'max(16px, env(safe-area-inset-left, 0px))',
          paddingRight: 'max(16px, env(safe-area-inset-right, 0px))',
        }}
      >
        <p className="mx-auto max-w-3xl text-[12px] leading-relaxed text-[var(--text-secondary)]">
          {sourceText}
        </p>
      </div>
    </div>,
    document.body
  );
}
