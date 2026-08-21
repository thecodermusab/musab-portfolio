import { useRef, useEffect, useCallback, type ReactNode, type MouseEvent } from 'react';

interface ClickSparkProps {
  sparkColor?: string;
  sparkSize?: number;
  sparkRadius?: number;
  sparkCount?: number;
  duration?: number;
  easing?: 'linear' | 'ease-in' | 'ease-out' | 'ease-in-out';
  extraScale?: number;
  children: ReactNode;
}

interface Spark {
  x: number;
  y: number;
  angle: number;
  startTime: number;
}

function easeFn(easing: ClickSparkProps['easing']) {
  switch (easing) {
    case 'linear':
      return (t: number) => t;
    case 'ease-in':
      return (t: number) => t * t;
    case 'ease-in-out':
      return (t: number) => t * t * (3 - 2 * t);
    default:
      return (t: number) => t * (2 - t);
  }
}

function ClickSpark({
  sparkColor = '#ffffff',
  sparkSize = 10,
  sparkRadius = 15,
  sparkCount = 8,
  duration = 400,
  easing = 'ease-out',
  extraScale = 1,
  children,
}: ClickSparkProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sparksRef = useRef<Spark[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // The canvas is fixed at inset:0, so its rendered box IS the viewport. Size the
    // drawing buffer to the viewport (never to the content wrapper, whose height is
    // content-driven — that would stretch and displace every spark), and scale by
    // devicePixelRatio so strokes stay crisp on retina displays.
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const ease = easeFn(easing);
    let raf = 0;

    const draw = (now: number) => {
      // Cleared in CSS pixels because setTransform already applied the DPR scale.
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      sparksRef.current = sparksRef.current.filter((spark) => {
        const elapsed = now - spark.startTime;
        if (elapsed >= duration) return false;
        const progress = ease(elapsed / duration);
        const distance = progress * sparkRadius * extraScale;
        const length = sparkSize * (1 - progress);
        const x1 = spark.x + distance * Math.cos(spark.angle);
        const y1 = spark.y + distance * Math.sin(spark.angle);
        const x2 = spark.x + (distance + length) * Math.cos(spark.angle);
        const y2 = spark.y + (distance + length) * Math.sin(spark.angle);
        ctx.strokeStyle = sparkColor;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();
        return true;
      });
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, [sparkColor, sparkSize, sparkRadius, duration, easing, extraScale]);

  /* One Audio element reused for every click. Constructing a new one per click
     leaks elements on a page that may be clicked hundreds of times, and the
     browser would re-fetch until the file is cached. */
  const clickSoundRef = useRef<HTMLAudioElement | null>(null);

  const playClick = useCallback(() => {
    let audio = clickSoundRef.current;
    if (!audio) {
      audio = new Audio('/Audio/click.mp3');
      audio.volume = 0.35;
      clickSoundRef.current = audio;
    }
    // Rewind so rapid clicks retrigger rather than being swallowed by a sound
    // that is already partway through.
    audio.currentTime = 0;
    // Autoplay policy rejects until the user has interacted; a click qualifies,
    // but the promise still rejects if the file is missing or the tab is muted.
    // Silence is the right failure here -- a decorative sound must never throw.
    void audio.play().catch(() => {});
  }, []);

  const handleClick = useCallback(
    (e: MouseEvent<HTMLDivElement>) => {
      playClick();
      // Canvas is fixed to the viewport, so viewport coordinates are canvas coordinates.
      const x = e.clientX;
      const y = e.clientY;
      const now = performance.now();
      const newSparks: Spark[] = Array.from({ length: sparkCount }, (_, i) => ({
        x,
        y,
        angle: (2 * Math.PI * i) / sparkCount,
        startTime: now,
      }));
      sparksRef.current.push(...newSparks);
    },
    [sparkCount, playClick],
  );

  return (
    <div onClick={handleClick} style={{ position: 'relative' }}>
      <canvas
        ref={canvasRef}
        style={{
          position: 'fixed',
          inset: 0,
          // Explicit 100% removes any ambiguity about a replaced element's used size
          // under inset:0, keeping the CSS box exactly one viewport.
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 9999,
        }}
      />
      {children}
    </div>
  );
}

export default ClickSpark;
