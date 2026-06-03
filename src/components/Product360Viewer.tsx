import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { RotateCw, ZoomIn, ZoomOut, MoveHorizontal } from "lucide-react";

interface Product360ViewerProps {
  /**
   * Ordered frames. Provide >=24 to get a true 360°.
   * If fewer are supplied, the viewer interpolates by repeating frames so the
   * drag interaction still feels responsive (good for products that only have
   * a 3-image gallery).
   */
  frames: string[];
  alt: string;
}

const VIRTUAL_FRAMES = 36; // target number of stops around one full rotation

export default function Product360Viewer({ frames, alt }: Product360ViewerProps) {
  // Expand the source frames to VIRTUAL_FRAMES by index mapping.
  const total = Math.max(frames.length, VIRTUAL_FRAMES);
  const sample = (i: number) => frames[Math.floor((i / total) * frames.length) % frames.length];

  const [frame, setFrame] = useState(0);
  const [autoplay, setAutoplay] = useState(true);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });

  const containerRef = useRef<HTMLDivElement>(null);
  const dragState = useRef<{ x: number; baseFrame: number; mode: "rotate" | "pan" } | null>(null);

  // Auto-rotate when idle and not zoomed
  useEffect(() => {
    if (!autoplay || zoom > 1) return;
    const id = setInterval(() => {
      setFrame((f) => (f + 1) % total);
    }, 90);
    return () => clearInterval(id);
  }, [autoplay, zoom, total]);

  // Preload nearby frames for smoothness
  useEffect(() => {
    for (let i = 0; i < frames.length; i++) {
      const img = new Image();
      img.src = frames[i];
    }
  }, [frames]);

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setAutoplay(false);
    dragState.current = {
      x: e.clientX,
      baseFrame: frame,
      mode: zoom > 1 ? "pan" : "rotate",
    };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const s = dragState.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (s.mode === "rotate") {
      const width = containerRef.current?.offsetWidth ?? 500;
      const step = Math.round((dx / width) * total);
      const next = ((s.baseFrame - step) % total + total) % total;
      setFrame(next);
    } else {
      const dy = e.clientY - (e.currentTarget as HTMLElement).getBoundingClientRect().top;
      void dy;
      setPan((p) => ({
        x: clamp(p.x + dx * 0.4, -200 * zoom, 200 * zoom),
        y: p.y,
      }));
      dragState.current = { ...s, x: e.clientX };
    }
  };

  const onPointerUp = () => {
    dragState.current = null;
  };

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    setAutoplay(false);
    setZoom((z) => clamp(z - e.deltaY * 0.0015, 1, 3));
  };

  const zoomIn = () => setZoom((z) => clamp(z + 0.5, 1, 3));
  const zoomOut = () =>
    setZoom((z) => {
      const next = clamp(z - 0.5, 1, 3);
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  const reset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setAutoplay(true);
  };

  return (
    <div className="space-y-3">
      <div
        ref={containerRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onWheel={onWheel}
        className="relative aspect-square w-full select-none overflow-hidden rounded-sm border border-border/60 bg-secondary/40 touch-none [cursor:grab] active:[cursor:grabbing]"
        aria-label={`360 degree view of ${alt}`}
      >
        <motion.img
          key={frame}
          src={sample(frame)}
          alt={`${alt} — frame ${frame + 1} of ${total}`}
          draggable={false}
          initial={{ opacity: 0.85 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.08 }}
          style={{
            transform: `scale(${zoom}) translate(${pan.x / zoom}px, ${pan.y / zoom}px)`,
            transformOrigin: "center",
            transition: dragState.current ? "none" : "transform 0.25s ease-out",
          }}
          className="h-full w-full object-cover will-change-transform"
        />

        {/* Top-right badge */}
        <span className="absolute right-4 top-4 flex items-center gap-1.5 rounded-full bg-background/60 px-3 py-1 text-[10px] uppercase tracking-wide-2 text-muted-foreground backdrop-blur">
          <RotateCw className="size-3" />
          360° view
        </span>

        {/* Drag-hint chip */}
        {zoom === 1 && (
          <div className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 rounded-full bg-background/55 px-3 py-1 text-[10px] uppercase tracking-wide-2 text-muted-foreground backdrop-blur">
            <span className="inline-flex items-center gap-1.5">
              <MoveHorizontal className="size-3" /> Drag to rotate · scroll to zoom
            </span>
          </div>
        )}

        {/* Frame ticker */}
        <div className="pointer-events-none absolute inset-x-6 bottom-3 hidden h-px bg-border/60 sm:block">
          <div
            className="h-full bg-gold/80"
            style={{ width: `${((frame + 1) / total) * 100}%`, transition: "width 80ms linear" }}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between gap-2">
        <button
          onClick={() => setAutoplay((a) => !a)}
          className="inline-flex items-center gap-2 rounded-sm border border-border/60 px-3 py-2 text-[10px] uppercase tracking-wide-2 text-muted-foreground transition hover:border-gold hover:text-gold"
        >
          <RotateCw className={`size-3.5 ${autoplay ? "text-gold" : ""}`} />
          {autoplay ? "Pause spin" : "Auto spin"}
        </button>
        <div className="flex items-center gap-1.5">
          <IconBtn onClick={zoomOut} label="Zoom out">
            <ZoomOut className="size-3.5" />
          </IconBtn>
          <span className="min-w-[42px] text-center text-[10px] uppercase tracking-wide-2 text-muted-foreground">
            {Math.round(zoom * 100)}%
          </span>
          <IconBtn onClick={zoomIn} label="Zoom in">
            <ZoomIn className="size-3.5" />
          </IconBtn>
          <button
            onClick={reset}
            className="ml-2 rounded-sm border border-border/60 px-3 py-2 text-[10px] uppercase tracking-wide-2 text-muted-foreground transition hover:border-gold hover:text-gold"
          >
            Reset
          </button>
        </div>
      </div>
    </div>
  );
}

function IconBtn({
  onClick,
  label,
  children,
}: {
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      aria-label={label}
      onClick={onClick}
      className="grid size-9 place-items-center rounded-sm border border-border/60 text-muted-foreground transition hover:border-gold hover:text-gold"
    >
      {children}
    </button>
  );
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}
