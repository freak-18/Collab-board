import { useRef, useEffect } from 'react';
import { motion, useMotionValue, useSpring, animate } from 'framer-motion';

interface CubeLogoProps {
  size?: number;
  className?: string;
}

export default function CubeLogo({ size = 26, className = '' }: CubeLogoProps) {
  const s = size;
  const half = s / 2;

  const rotateY = useMotionValue(-30);
  const rotateX = useMotionValue(30);
  const springY = useSpring(rotateY, { stiffness: 80, damping: 15 });
  const springX = useSpring(rotateX, { stiffness: 80, damping: 15 });

  const isDragging = useRef(false);
  const lastPos = useRef({ x: 0, y: 0 });
  const autoSpinRef = useRef<ReturnType<typeof animate> | null>(null);
  const idleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const startAutoSpin = () => {
    if (autoSpinRef.current) autoSpinRef.current.stop();
    autoSpinRef.current = animate(rotateY, rotateY.get() + 360, {
      duration: 9,
      ease: 'linear',
      repeat: Infinity,
      repeatType: 'loop',
    });
  };

  const stopAutoSpin = () => {
    autoSpinRef.current?.stop();
    autoSpinRef.current = null;
  };

  const resetIdle = () => {
    if (idleTimer.current) clearTimeout(idleTimer.current);
    idleTimer.current = setTimeout(startAutoSpin, 1200);
  };

  useEffect(() => {
    startAutoSpin();
    return () => {
      stopAutoSpin();
      if (idleTimer.current) clearTimeout(idleTimer.current);
    };
  }, []);

  const onMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    stopAutoSpin();
    isDragging.current = true;
    lastPos.current = { x: e.clientX, y: e.clientY };
  };
  const onMouseMove = (e: React.MouseEvent) => {
    if (!isDragging.current) return;
    rotateY.set(rotateY.get() + (e.clientX - lastPos.current.x) * 0.9);
    rotateX.set(Math.max(-30, Math.min(60, rotateX.get() - (e.clientY - lastPos.current.y) * 0.5)));
    lastPos.current = { x: e.clientX, y: e.clientY };
  };
  const onMouseUp = () => { isDragging.current = false; resetIdle(); };

  const onTouchStart = (e: React.TouchEvent) => {
    stopAutoSpin();
    isDragging.current = true;
    lastPos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const onTouchMove = (e: React.TouchEvent) => {
    if (!isDragging.current) return;
    rotateY.set(rotateY.get() + (e.touches[0].clientX - lastPos.current.x) * 0.9);
    rotateX.set(Math.max(-30, Math.min(60, rotateX.get() - (e.touches[0].clientY - lastPos.current.y) * 0.5)));
    lastPos.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
  };
  const onTouchEnd = () => { isDragging.current = false; resetIdle(); };

  const bw = Math.max(1, s * 0.035);
  const br = Math.max(1, s * 0.06);

  // Shimmer sweep
  const shimmer = (delay: number, color: string) => (
    <motion.div
      animate={{ x: ['-130%', '230%'] }}
      transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut', repeatDelay: delay }}
      style={{
        position: 'absolute', inset: 0, width: '50%',
        background: `linear-gradient(90deg, transparent, ${color}, transparent)`,
        pointerEvents: 'none', zIndex: 3,
      }}
    />
  );

  // Each face: logo.png + color tint overlay + shimmer + glow border
  const Face = ({
    transform,
    tint,
    borderColor,
    glowColor,
    shimmerColor,
    shimmerDelay,
    brightness = 1,
  }: {
    transform: string;
    tint: string;
    borderColor: string;
    glowColor: string;
    shimmerColor: string;
    shimmerDelay: number;
    brightness?: number;
  }) => (
    <div style={{
      position: 'absolute',
      width: s, height: s,
      top: 0, left: 0,
      backfaceVisibility: 'hidden',
      transform,
      borderRadius: br,
      overflow: 'hidden',
      border: `${bw}px solid ${borderColor}`,
      boxShadow: `0 0 ${s * 0.6}px ${glowColor}, 0 0 ${s * 1.2}px ${glowColor.replace('0.8', '0.3')}, inset 0 0 ${s * 0.3}px ${glowColor.replace('0.8', '0.15')}`,
    }}>
      {/* Logo image fills the face */}
      <img
        src="/logo.png"
        alt=""
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          filter: `brightness(${brightness})`,
          zIndex: 1,
        }}
        draggable={false}
      />
      {/* Color tint overlay */}
      <div style={{
        position: 'absolute', inset: 0,
        background: tint,
        mixBlendMode: 'multiply',
        zIndex: 2,
      }} />
      {/* Shimmer */}
      {shimmer(shimmerDelay, shimmerColor)}
    </div>
  );

  return (
    <div
      className={className}
      style={{
        width: s, height: s,
        position: 'relative',
        flexShrink: 0,
        overflow: 'visible',
        cursor: 'grab',
      }}
      onMouseDown={onMouseDown}
      onMouseMove={onMouseMove}
      onMouseUp={onMouseUp}
      onMouseLeave={onMouseUp}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      {/* Cyan glow aura */}
      <motion.div
        animate={{ opacity: [0.5, 1, 0.5], scale: [0.88, 1.15, 0.88] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute', inset: -s * 0.3,
          borderRadius: '50%',
          background: `radial-gradient(circle,
            hsl(187 80% 52% / 0.4) 0%,
            hsl(262 70% 58% / 0.2) 45%,
            transparent 72%)`,
          filter: `blur(${s * 0.28}px)`,
          pointerEvents: 'none', zIndex: 0,
        }}
      />

      {/* Violet aura offset */}
      <motion.div
        animate={{ opacity: [0.2, 0.55, 0.2], scale: [1.1, 0.88, 1.1] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
        style={{
          position: 'absolute', inset: -s * 0.2,
          borderRadius: '50%',
          background: `radial-gradient(circle,
            hsl(262 70% 58% / 0.3) 0%,
            transparent 65%)`,
          filter: `blur(${s * 0.22}px)`,
          pointerEvents: 'none', zIndex: 0,
        }}
      />

      {/* Perspective wrapper */}
      <div style={{
        width: s, height: s,
        position: 'relative',
        perspective: s * 5,
        perspectiveOrigin: '50% 50%',
        zIndex: 1,
      }}>
        <motion.div
          style={{
            width: s, height: s,
            position: 'relative',
            transformStyle: 'preserve-3d',
            rotateY: springY,
            rotateX: springX,
          }}
        >
          {/* FRONT */}
          <Face
            transform={`translateZ(${half}px)`}
            tint="hsl(187 80% 30% / 0.35)"
            borderColor="hsl(187 80% 52% / 0.7)"
            glowColor="hsl(187 80% 52% / 0.8)"
            shimmerColor="rgba(34,211,238,0.35)"
            shimmerDelay={1.0}
            brightness={1.1}
          />

          {/* BACK */}
          <Face
            transform={`translateZ(-${half}px) rotateY(180deg)`}
            tint="hsl(228 12% 10% / 0.5)"
            borderColor="hsl(262 70% 58% / 0.4)"
            glowColor="hsl(262 70% 58% / 0.4)"
            shimmerColor="rgba(167,139,250,0.2)"
            shimmerDelay={3.0}
            brightness={0.7}
          />

          {/* TOP */}
          <Face
            transform={`rotateX(90deg) translateZ(${half}px)`}
            tint="hsl(187 80% 40% / 0.25)"
            borderColor="rgba(255,255,255,0.5)"
            glowColor="hsl(187 80% 52% / 0.9)"
            shimmerColor="rgba(255,255,255,0.5)"
            shimmerDelay={0.5}
            brightness={1.3}
          />

          {/* BOTTOM */}
          <Face
            transform={`rotateX(-90deg) translateZ(${half}px)`}
            tint="hsl(228 12% 8% / 0.6)"
            borderColor="hsl(187 80% 52% / 0.2)"
            glowColor="hsl(187 80% 52% / 0.2)"
            shimmerColor="rgba(34,211,238,0.1)"
            shimmerDelay={4.0}
            brightness={0.6}
          />

          {/* LEFT */}
          <Face
            transform={`rotateY(-90deg) translateZ(${half}px)`}
            tint="hsl(262 70% 35% / 0.4)"
            borderColor="hsl(262 70% 70% / 0.7)"
            glowColor="hsl(262 70% 58% / 0.8)"
            shimmerColor="rgba(196,181,253,0.4)"
            shimmerDelay={1.8}
            brightness={1.1}
          />

          {/* RIGHT */}
          <Face
            transform={`rotateY(90deg) translateZ(${half}px)`}
            tint="hsl(330 85% 35% / 0.4)"
            borderColor="hsl(330 85% 70% / 0.7)"
            glowColor="hsl(330 85% 55% / 0.8)"
            shimmerColor="rgba(249,168,212,0.4)"
            shimmerDelay={2.5}
            brightness={1.1}
          />
        </motion.div>
      </div>

      {/* Ground shadow */}
      <motion.div
        animate={{ opacity: [0.2, 0.5, 0.2], scaleX: [0.55, 0.82, 0.55] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute',
          bottom: -s * 0.1,
          left: '50%',
          transform: 'translateX(-50%)',
          width: s * 0.7,
          height: s * 0.1,
          borderRadius: '50%',
          background: 'hsl(187 80% 52% / 0.3)',
          filter: `blur(${s * 0.07}px)`,
          pointerEvents: 'none', zIndex: 0,
        }}
      />
    </div>
  );
}
