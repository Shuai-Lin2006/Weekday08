import { useEffect, useId, useRef } from 'react';
import type { Motion } from '../../data/studyPreferences';
import { artResource, type ArtworkId, type ParticleMode } from './editorialAssets';

type Particle = { x: number; y: number; radius: number; speed: number; phase: number };

function OpticalLayer({ mode, showcase }: { mode: ParticleMode; showcase: boolean }) {
  const surface = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = surface.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;

    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const count = mode === 'rain' ? (showcase ? 20 : 12) : showcase ? 22 : 12;
    const particles: Particle[] = Array.from({ length: count }, () => ({
      x: Math.random(),
      y: Math.random(),
      radius: 1.4 + Math.random() * 3.4,
      speed: 0.2 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
    }));
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = 0;
    let elapsed = 0;
    const duration = showcase ? 9_000 : 5_000;
    const interval = showcase ? 1_000 / 60 : 1_000 / 30;

    function paint() {
      ctx!.clearRect(0, 0, width, height);
      for (const particle of particles) {
        const t = elapsed / 1000;
        const x =
          particle.x * width + Math.sin(t * 0.65 + particle.phase) * (mode === 'light' ? 12 : 2);
        const y =
          mode === 'rain'
            ? ((particle.y * height + t * particle.speed * 31) % (height + 54)) - 27
            : particle.y * height + Math.cos(t * 0.53 + particle.phase) * 16;
        const r = particle.radius;
        if (mode === 'light') {
          ctx!.fillStyle = `rgba(247,204,124,${0.23 + 0.2 * Math.sin(t + particle.phase)})`;
          ctx!.beginPath();
          ctx!.arc(x, y, r, 0, Math.PI * 2);
          ctx!.fill();
        } else {
          const trail = ctx!.createLinearGradient(x, y - 30, x, y);
          trail.addColorStop(0, 'rgba(191,224,243,0)');
          trail.addColorStop(1, 'rgba(191,224,243,.24)');
          ctx!.fillStyle = trail;
          ctx!.fillRect(x - r * 0.28, y - 27, r * 0.56, 27);
          const lens = ctx!.createRadialGradient(x - r * 0.22, y + r * 0.45, 0, x, y, r * 1.35);
          lens.addColorStop(0, 'rgba(220,244,255,.78)');
          lens.addColorStop(0.5, 'rgba(143,193,220,.22)');
          lens.addColorStop(1, 'rgba(15,32,47,.35)');
          ctx!.fillStyle = lens;
          ctx!.beginPath();
          ctx!.ellipse(x, y, r * 0.75, r * 1.25, 0, 0, Math.PI * 2);
          ctx!.fill();
        }
      }
    }

    function resize() {
      const bounds = canvas!.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      width = bounds.width;
      height = bounds.height;
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!document.hidden && !media.matches) paint();
    }
    function tick(now: number) {
      if (last === 0) last = now;
      if (now - last >= interval - 0.75) {
        elapsed += Math.min(now - last, 100);
        last = now;
        paint();
      }
      frame = elapsed < duration ? requestAnimationFrame(tick) : 0;
    }
    function sync() {
      cancelAnimationFrame(frame);
      frame = 0;
      last = 0;
      if (media.matches) ctx!.clearRect(0, 0, width, height);
      if (!document.hidden && !media.matches && elapsed < duration)
        frame = requestAnimationFrame(tick);
    }

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    resize();
    sync();
    document.addEventListener('visibilitychange', sync);
    media.addEventListener('change', sync);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      media.removeEventListener('change', sync);
    };
  }, [mode, showcase]);

  return <canvas ref={surface} aria-hidden="true" className="optical-layer" />;
}

export function EditorialScene({
  id,
  motion,
  showcase,
}: {
  id: ArtworkId;
  motion: Motion;
  showcase: boolean;
}) {
  const { photo, particles } = artResource(id);
  return (
    <div className="editorial-scene" aria-hidden="true" data-semantic-art="">
      {photo && (
        <>
          <img src={photo} alt="" decoding="async" className="editorial-photo" />
          <div className="editorial-grade" />
        </>
      )}
      {id === 'stairwell' && <span className="progress-rise-dot" />}
      {id === 'ink' && (
        <svg className="pledge-mark-svg" viewBox="0 0 80 320" fill="none">
          <path d="M22 10 L58 10 L48 210 L32 210 Z" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="40" cy="272" r="22" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      )}
      {id === 'monograph' && <div className="monograph-grid-lines" />}
      {particles && motion !== 'static' && (
        <OpticalLayer key={particles} mode={particles} showcase={showcase} />
      )}
    </div>
  );
}

export function EditorialAccent({ id, motion }: { id?: ArtworkId; motion: Motion }) {
  const filter = useId();
  if (id === 'concrete') return <span aria-hidden="true" className="obstacle-break-beam" />;
  if (id === 'suspension') {
    if (motion === 'static') return <span aria-hidden="true" className="tension-wire" />;
    return (
      <button
        type="button"
        aria-label="拨动海报上的弦线"
        className="tension-action"
        onClick={(event) => {
          if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
          const wire = event.currentTarget.firstElementChild;
          if (!wire) return;
          for (const animation of wire.getAnimations()) animation.cancel();
          wire.animate(
            [
              { translate: '0 0' },
              { translate: '0 -4px' },
              { translate: '0 3px' },
              { translate: '0 -1.5px' },
              { translate: '0 0' },
            ],
            { duration: 360, easing: 'ease-out' },
          );
        }}
      >
        <span aria-hidden="true" className="tension-wire" />
      </button>
    );
  }
  if (id !== 'ink') return null;
  return (
    <svg className="pledge-ink-arc" viewBox="0 0 300 28" aria-hidden="true">
      <defs>
        <filter id={filter} x="-8%" y="-35%" width="116%" height="170%">
          <feTurbulence type="fractalNoise" baseFrequency=".07" numOctaves="2" seed="8" />
          <feDisplacementMap in="SourceGraphic" scale="4" />
        </filter>
      </defs>
      <path
        d="M9 22 Q68 8 151 14 Q226 19 290 6"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
        fill="none"
        filter={`url(#${filter})`}
        className="ink-draw-path"
      />
    </svg>
  );
}
