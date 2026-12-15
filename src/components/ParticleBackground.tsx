import { useEffect, useRef, memo } from 'react';

export type ParticlePreset = 'network' | 'floating' | 'stars' | 'code';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  opacity: number;
  opacityDir: number;
  radiusDir: number;
  baseRadius: number;
  rotation?: number;
  rotationSpeed?: number;
  isStar?: boolean;
}

const PRESETS = {
  network: {
    count: 90,
    colors: ['#06b6d4', '#3b82f6', '#8b5cf6', '#a78bfa'],
    minRadius: 1.5,
    maxRadius: 3.5,
    speed: 0.6,
    links: true,
    linkDistance: 140,
    linkOpacity: 0.2,
    direction: 'none' as const,
    sizeAnim: false,
    opacityMax: 0.8,
    opacityMin: 0.2,
    glowBlur: 0,
  },
  floating: {
    count: 60,
    colors: ['#06b6d4', '#6366f1', '#8b5cf6', '#38bdf8', '#818cf8'],
    minRadius: 4,
    maxRadius: 18,
    speed: 0.7,
    links: false,
    linkDistance: 0,
    linkOpacity: 0,
    direction: 'up' as const,
    sizeAnim: true,
    opacityMax: 0.22,
    opacityMin: 0.06,
    glowBlur: 6,
  },
  stars: {
    count: 100,
    colors: ['#a78bfa', '#c4b5fd', '#7c3aed', '#06b6d4', '#f0abfc'],
    minRadius: 1.5,
    maxRadius: 5,
    speed: 0.7,
    links: false,
    linkDistance: 0,
    linkOpacity: 0,
    direction: 'up' as const,
    sizeAnim: true,
    opacityMax: 0.22,
    opacityMin: 0.06,
    glowBlur: 4,
  },
  code: {
    count: 35,
    colors: ['#06b6d4'],
    minRadius: 1,
    maxRadius: 2.5,
    speed: 0.25,
    links: true,
    linkDistance: 180,
    linkOpacity: 0.08,
    direction: 'none' as const,
    sizeAnim: false,
    opacityMax: 0.18,
    opacityMin: 0.05,
    glowBlur: 0,
  },
};

function hexToRgb(hex: string) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `${r},${g},${b}`;
}

function createParticle(w: number, h: number, preset: typeof PRESETS[ParticlePreset], fromBottom = false): Particle {
  const color = preset.colors[Math.floor(Math.random() * preset.colors.length)];
  const baseRadius = preset.minRadius + Math.random() * (preset.maxRadius - preset.minRadius);
  const angle = Math.random() * Math.PI * 2;
  const speed = preset.speed * (0.5 + Math.random());

  let vx = Math.cos(angle) * speed;
  let vy = Math.sin(angle) * speed;

  if (preset.direction === 'up') {
    vy = -(0.3 + Math.random() * speed);
    vx = (Math.random() - 0.5) * speed * 0.8;
  }

  const opMin = preset.opacityMin;
  const opMax = preset.opacityMax;

  return {
    x: Math.random() * w,
    y: fromBottom ? h + baseRadius : Math.random() * h,
    vx,
    vy,
    radius: baseRadius,
    baseRadius,
    color,
    opacity: opMin + Math.random() * (opMax - opMin),
    opacityDir: (Math.random() > 0.5 ? 1 : -1) * 0.002,
    radiusDir: (Math.random() > 0.5 ? 1 : -1) * 0.03,
    rotation: Math.random() * Math.PI * 2,
    rotationSpeed: (Math.random() - 0.5) * 0.05,
    isStar: Math.random() > 0.5,
  };
}

function drawStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, rotation: number) {
  const spikes = 5;
  const outerR = r;
  const innerR = r * 0.45;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const angle = (i * Math.PI) / spikes + rotation;
    const radius = i % 2 === 0 ? outerR : innerR;
    if (i === 0) ctx.moveTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
    else ctx.lineTo(x + Math.cos(angle) * radius, y + Math.sin(angle) * radius);
  }
  ctx.closePath();
}

interface Props {
  preset: ParticlePreset;
}

const ParticleBackground = memo(({ preset }: Props) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number>(0);
  const mouseRef = useRef({ x: -9999, y: -9999 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    const cfg = PRESETS[preset];

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    // Init particles
    particlesRef.current = Array.from({ length: cfg.count }, () =>
      createParticle(canvas.width, canvas.height, cfg)
    );

    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };
    const onClick = (e: MouseEvent) => {
      for (let i = 0; i < 4; i++) {
        const p = createParticle(canvas.width, canvas.height, cfg);
        p.x = e.clientX;
        p.y = e.clientY;
        particlesRef.current.push(p);
      }
      if (particlesRef.current.length > cfg.count + 40) {
        particlesRef.current.splice(0, 4);
      }
    };
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('click', onClick);

    const animate = () => {
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const particles = particlesRef.current;

      // Draw links
      if (cfg.links) {
        for (let i = 0; i < particles.length; i++) {
          for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            if (dist < cfg.linkDistance) {
              const alpha = cfg.linkOpacity * (1 - dist / cfg.linkDistance);
              ctx.beginPath();
              ctx.strokeStyle = `rgba(${hexToRgb(particles[i].color)},${alpha})`;
              ctx.lineWidth = 1;
              ctx.moveTo(particles[i].x, particles[i].y);
              ctx.lineTo(particles[j].x, particles[j].y);
              ctx.stroke();
            }
          }
        }
      }

      // Draw & update particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];

        // Mouse repulse
        const mdx = p.x - mouseRef.current.x;
        const mdy = p.y - mouseRef.current.y;
        const mdist = Math.sqrt(mdx * mdx + mdy * mdy);
        if (mdist < 120 && mdist > 0) {
          const force = (120 - mdist) / 120 * 0.8;
          p.vx += (mdx / mdist) * force;
          p.vy += (mdy / mdist) * force;
        }

        // Dampen velocity
        p.vx *= 0.99;
        p.vy *= 0.99;

        // Restore base speed
        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        const targetSpeed = cfg.speed * 0.7;
        if (speed < targetSpeed && speed > 0) {
          p.vx = (p.vx / speed) * targetSpeed;
          p.vy = (p.vy / speed) * targetSpeed;
        }

        p.x += p.vx;
        p.y += p.vy;

        // Opacity animation
        p.opacity += p.opacityDir;
        if (p.opacity > (cfg.opacityMax ?? 0.85) || p.opacity < (cfg.opacityMin ?? 0.1)) p.opacityDir *= -1;

        // Size animation
        if (cfg.sizeAnim) {
          p.radius += p.radiusDir;
          if (p.radius > p.baseRadius * 1.4 || p.radius < p.baseRadius * 0.6) p.radiusDir *= -1;
        }

        // Rotation
        if (p.rotation !== undefined && p.rotationSpeed !== undefined) {
          p.rotation += p.rotationSpeed;
        }

        // Boundary handling
        if (cfg.direction === 'up') {
          if (p.y < -p.radius * 2) {
            // Reset to bottom
            p.y = h + p.radius;
            p.x = Math.random() * w;
            p.vy = -(0.3 + Math.random() * cfg.speed);
            p.vx = (Math.random() - 0.5) * cfg.speed * 0.8;
          }
          if (p.x < -p.radius) p.x = w + p.radius;
          if (p.x > w + p.radius) p.x = -p.radius;
        } else {
          if (p.x < -p.radius) { p.x = -p.radius; p.vx *= -1; }
          if (p.x > w + p.radius) { p.x = w + p.radius; p.vx *= -1; }
          if (p.y < -p.radius) { p.y = -p.radius; p.vy *= -1; }
          if (p.y > h + p.radius) { p.y = h + p.radius; p.vy *= -1; }
        }

        // Draw
        ctx.save();
        ctx.globalAlpha = p.opacity;

        if (preset === 'stars' && p.isStar && p.rotation !== undefined) {
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = p.radius * (cfg.glowBlur ?? 3);
          drawStar(ctx, p.x, p.y, p.radius, p.rotation);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          if (preset === 'floating' || preset === 'stars') {
            ctx.shadowColor = p.color;
            ctx.shadowBlur = p.radius * (cfg.glowBlur ?? 2.5);
          }
          ctx.fill();
        }

        ctx.restore();
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('click', onClick);
    };
  }, [preset]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        zIndex: 0,
        pointerEvents: 'none',
        display: 'block',
      }}
    />
  );
});

ParticleBackground.displayName = 'ParticleBackground';
export default ParticleBackground;
