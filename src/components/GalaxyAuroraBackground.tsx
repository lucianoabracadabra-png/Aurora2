import {useEffect,useRef,useState} from 'react';
import { projectDeviceTilt, parallaxBlend, type TiltSample } from '../utils/parallaxInput';
import {canvasBudget,frameStep} from '../utils/renderBudget';

interface StarPoint {
  x: number;
  y: number;
  baseX: number;
  baseY: number;
  size: number;
  color: string;
  alpha: number;
  baseAlpha: number;
  twinkleSpeed: number;
  twinkleOffset: number;
  vx: number;
  vy: number;
  layer: 1 | 2 | 3;
}

interface ShootingStar {
  x: number;
  y: number;
  length: number;
  speed: number;
  angle: number;
  opacity: number;
  active: boolean;
  color: string;
}

type MotionPermission = 'unknown' | 'granted' | 'denied';
type OrientationConstructor = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<'granted' | 'denied'>;
};
let orientationPermission: MotionPermission = 'unknown';

function getOrientationConstructor(): OrientationConstructor | undefined {
  return typeof window !== 'undefined' ? window.DeviceOrientationEvent as OrientationConstructor | undefined : undefined;
}
function getScreenAngle() {
  return window.screen.orientation?.angle ?? (window as Window & {orientation?: number}).orientation ?? 0;
}

export const GalaxyAuroraBackground = ({showMotionControl = false}: {showMotionControl?: boolean} = {}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [needsPermission, setNeedsPermission] = useState(false);
  const [requestingPermission, setRequestingPermission] = useState(false);

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)');
    const touch = window.matchMedia('(pointer: coarse)');
    const update = () => setNeedsPermission(
      !media.matches && (touch.matches || navigator.maxTouchPoints > 0) &&
      typeof getOrientationConstructor()?.requestPermission === 'function' &&
      orientationPermission === 'unknown'
    );
    update();
    media.addEventListener('change', update);
    touch.addEventListener('change', update);
    return () => {
      media.removeEventListener('change', update);
      touch.removeEventListener('change', update);
    };
  }, []);

  const requestOrientation = async () => {
    const ctor = getOrientationConstructor();
    if (!ctor?.requestPermission || requestingPermission) return;
    setRequestingPermission(true);
    try {
      // Safari's native permission must be requested synchronously from a real tap.
      orientationPermission = await ctor.requestPermission();
      setNeedsPermission(false);
    } catch {
      // A blocked/unsupported sensor must never block login or desktop parallax.
      orientationPermission = 'denied';
      setNeedsPermission(false);
    } finally {
      setRequestingPermission(false);
    }
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    let animationFrameId = 0;
    let width=Math.max(1,window.innerWidth),height=Math.max(1,window.innerHeight);
    let scale=1;
    const sizeCanvas=()=>{const b=canvasBudget(width,height);scale=b.scale;canvas.width=b.width;canvas.height=b.height;ctx.setTransform(scale,0,0,scale,0,0)};
    sizeCanvas();
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
    let prefersReducedMotion = motionPreference.matches;

    // Normalized screen coordinates survive resizing and use the same depth on all devices.
    const targetMouse = { x: 0, y: 0 };
    const currentMouse = { x: 0, y: 0 };
    const coarsePointer = window.matchMedia('(pointer: coarse)');
    let baseline: TiltSample | null = null;
    let angle = getScreenAngle();
    let source: 'mouse' | 'orientation' | null = null;

    const resetOrientation = () => {
      baseline = null;
      angle = getScreenAngle();
      if (source === 'orientation') {
        targetMouse.x = 0;
        targetMouse.y = 0;
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (prefersReducedMotion || event.pointerType !== 'mouse') return;
      // Synthetic mouse events after a touch must not replace a live inclinometer.
      if (source === 'orientation' && coarsePointer.matches) return;
      source = 'mouse';
      targetMouse.x = Math.max(-1, Math.min(1, (event.clientX - width / 2) / (width / 2)));
      targetMouse.y = Math.max(-1, Math.min(1, (event.clientY - height / 2) / (height / 2)));
    };
    const handlePointerLeave = () => {
      if (source !== 'mouse') return;
      targetMouse.x = targetMouse.y = 0;
    };

    const handleOrientation = (event: DeviceOrientationEvent) => {
      if (prefersReducedMotion || document.hidden || orientationPermission === 'denied') return;
      const {beta, gamma} = event;
      if (typeof beta !== 'number' || typeof gamma !== 'number' || !Number.isFinite(beta) || !Number.isFinite(gamma)) return;
      const nextAngle = getScreenAngle();
      if (angle !== nextAngle) resetOrientation();
      // A desktop mouse remains authoritative on a non-touch device.
      if (source === 'mouse' && !coarsePointer.matches && navigator.maxTouchPoints === 0) return;
      source = 'orientation';
      const sample = {beta, gamma};
      if (!baseline) baseline = sample;
      const projected = projectDeviceTilt(sample, baseline, angle);
      targetMouse.x = projected.x;
      targetMouse.y = projected.y;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', handlePointerLeave, { passive: true });
    window.addEventListener('deviceorientation', handleOrientation, { passive: true });
    window.addEventListener('orientationchange', resetOrientation);
    window.screen.orientation?.addEventListener('change', resetOrientation);

    // Handle Resize
    let resizeFrame=0;
    const handleResize = () => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame=requestAnimationFrame(()=>{width=Math.max(1,window.innerWidth);height=Math.max(1,window.innerHeight);if(angle!==getScreenAngle())resetOrientation();sizeCanvas();initStars();if(prefersReducedMotion&&!document.hidden)render(performance.now())});
    };

    window.addEventListener('resize', handleResize);

    // 3 Layers of Star Points (Pure, clean natural starlight tones)
    let stars: StarPoint[] = [];
    const starColors = ['#ffffff', '#ffffff', '#f8fafc', '#f1f5f9', '#fefce8', '#e2e8f0'];

    const initStars = () => {
      stars = [];

      // Layer 1: Deep Universe (Distant Micro Stars) - Count: ~180
      const countL1 = Math.min(320,Math.floor((width * height) / 7500));
      for (let i = 0; i < countL1; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const baseAlpha = 0.2 + Math.random() * 0.45;
        stars.push({
          x,
          y,
          baseX: x,
          baseY: y,
          size: 0.5 + Math.random() * 0.6,
          color: starColors[Math.floor(Math.random() * starColors.length)],
          alpha: baseAlpha,
          baseAlpha,
          twinkleSpeed: 0.008 + Math.random() * 0.02,
          twinkleOffset: Math.random() * Math.PI * 2,
          vx: (Math.random() - 0.5) * 0.03,
          vy: (Math.random() - 0.5) * 0.03,
          layer: 1
        });
      }

      // Layer 2: Mid-field Stardust & Galaxy Stars - Count: ~90
      const countL2 = Math.min(160,Math.floor((width * height) / 14000));
      for (let i = 0; i < countL2; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const baseAlpha = 0.4 + Math.random() * 0.45;
        stars.push({
          x,
          y,
          baseX: x,
          baseY: y,
          size: 1.1 + Math.random() * 0.8,
          color: starColors[Math.floor(Math.random() * starColors.length)],
          alpha: baseAlpha,
          baseAlpha,
          twinkleSpeed: 0.015 + Math.random() * 0.03,
          twinkleOffset: Math.random() * Math.PI * 2,
          vx: (Math.random() - 0.5) * 0.06,
          vy: (Math.random() - 0.5) * 0.06,
          layer: 2
        });
      }

      // Layer 3: Foreground Radiant Aurora Sparkles - Count: ~35
      const countL3 = Math.min(70,Math.floor((width * height) / 32000));
      for (let i = 0; i < countL3; i++) {
        const x = Math.random() * width;
        const y = Math.random() * height;
        const baseAlpha = 0.6 + Math.random() * 0.35;
        stars.push({
          x,
          y,
          baseX: x,
          baseY: y,
          size: 1.8 + Math.random() * 1.2,
          color: '#ffffff',
          alpha: baseAlpha,
          baseAlpha,
          twinkleSpeed: 0.02 + Math.random() * 0.04,
          twinkleOffset: Math.random() * Math.PI * 2,
          vx: (Math.random() - 0.5) * 0.1,
          vy: (Math.random() - 0.5) * 0.1,
          layer: 3
        });
      }
    };

    initStars();

    // Occasional subtle Shooting Star
    let shootingStar: ShootingStar = {
      x: 0,
      y: 0,
      length: 0,
      speed: 0,
      angle: 0,
      opacity: 0,
      active: false,
      color: '#ffffff'
    };

    let nextShootingStarTime = Date.now() + 4000 + Math.random() * 6000;

    const spawnShootingStar = () => {
      shootingStar = {
        x: Math.random() * (width * 0.8),
        y: Math.random() * (height * 0.4),
        length: 70 + Math.random() * 60,
        speed: 9 + Math.random() * 7,
        angle: Math.PI / 4 + (Math.random() - 0.5) * 0.3,
        opacity: 0.9,
        active: true,
        color: ['#a78bfa', '#38bdf8', '#34d399', '#fef08a'][Math.floor(Math.random() * 4)]
      };
      nextShootingStarTime = Date.now() + 8000 + Math.random() * 12000;
    };

    // Time tracking for animation
    let time = 0;

    let lastFrame:number|null=null;
    const render = (now:number) => {
      if(document.hidden)return;
      const step=frameStep(lastFrame,now);lastFrame=now;
      time+=0.012*step;

      // Smooth mouse lerp for natural parallax dampening
      currentMouse.x = parallaxBlend(currentMouse.x, targetMouse.x, step);
      currentMouse.y = parallaxBlend(currentMouse.y, targetMouse.y, step);

      const normMouseX = currentMouse.x;
      const normMouseY = currentMouse.y;

      ctx.clearRect(0, 0, width, height);

      // 1. ORGANIC AURORA GALAXY NEBULA BLOBS (Subtle background glow drifting)
      const auroraTime = time * 0.35;
      
      // Blob 1: Cosmic Violet Nebula (Top Left to Center)
      const a1X = width * 0.25 + Math.sin(auroraTime) * 100 - normMouseX * 10;
      const a1Y = height * 0.2 + Math.cos(auroraTime * 0.8) * 80 - normMouseY * 10;
      const g1 = ctx.createRadialGradient(a1X, a1Y, 10, a1X, a1Y, Math.max(width, height) * 0.45);
      g1.addColorStop(0, 'rgba(112, 26, 117, 0.16)'); // Deep Fuchsia/Violet
      g1.addColorStop(0.5, 'rgba(67, 24, 255, 0.08)');
      g1.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, width, height);

      // Blob 2: Aurora Teal / Emerald Veil (Bottom Right to Center)
      const a2X = width * 0.75 + Math.cos(auroraTime * 0.9) * 120 - normMouseX * 18;
      const a2Y = height * 0.65 + Math.sin(auroraTime * 0.7) * 90 - normMouseY * 18;
      const g2 = ctx.createRadialGradient(a2X, a2Y, 10, a2X, a2Y, Math.max(width, height) * 0.5);
      g2.addColorStop(0, 'rgba(13, 148, 136, 0.15)'); // Emerald/Teal Aurora
      g2.addColorStop(0.5, 'rgba(16, 185, 129, 0.06)');
      g2.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, width, height);

      // Blob 3: Deep Stellar Cyan & Indigo (Top Right Pulsing)
      const a3X = width * 0.8 + Math.sin(auroraTime * 0.6) * 80 - normMouseX * 14;
      const a3Y = height * 0.25 + Math.cos(auroraTime * 0.5) * 70 - normMouseY * 14;
      const g3 = ctx.createRadialGradient(a3X, a3Y, 10, a3X, a3Y, Math.max(width, height) * 0.4);
      g3.addColorStop(0, 'rgba(30, 58, 138, 0.18)'); // Stellar Blue
      g3.addColorStop(0.6, 'rgba(59, 130, 246, 0.05)');
      g3.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g3;
      ctx.fillRect(0, 0, width, height);

      // Blob 4: Mysterious Astral Amber Core (Lower Left Drift)
      const a4X = width * 0.2 + Math.cos(auroraTime * 0.5) * 90 - normMouseX * 8;
      const a4Y = height * 0.8 + Math.sin(auroraTime * 0.6) * 80 - normMouseY * 8;
      const g4 = ctx.createRadialGradient(a4X, a4Y, 10, a4X, a4Y, Math.max(width, height) * 0.38);
      g4.addColorStop(0, 'rgba(217, 119, 6, 0.08)'); // Subtle Solar/Stellar Gold
      g4.addColorStop(0.5, 'rgba(180, 83, 9, 0.03)');
      g4.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = g4;
      ctx.fillRect(0, 0, width, height);

      // 2. RENDER 3 PARALLAX LAYERS OF STARS
      for (let i = 0; i < stars.length; i++) {
        const star = stars[i];

        // Drift
        star.baseX += star.vx*step;
        star.baseY += star.vy*step;

        // Wrap around viewport edges
        if (star.baseX < -20) star.baseX = width + 20;
        if (star.baseX > width + 20) star.baseX = -20;
        if (star.baseY < -20) star.baseY = height + 20;
        if (star.baseY > height + 20) star.baseY = -20;

        // Parallax multipliers according to depth layer
        // Layer 1 (Distant): 8px max parallax offset
        // Layer 2 (Midfield): 24px max parallax offset
        // Layer 3 (Foreground): 48px max parallax offset
        const parallaxFactor = star.layer === 1 ? 8 : star.layer === 2 ? 24 : 48;
        const drawX = star.baseX - normMouseX * parallaxFactor;
        const drawY = star.baseY - normMouseY * parallaxFactor;

        // Subtle Twinkling
        const twinkle = Math.sin(time * 60 * star.twinkleSpeed + star.twinkleOffset);
        const currentAlpha = Math.max(0.1, Math.min(1, star.baseAlpha + twinkle * 0.28));

        ctx.globalAlpha = currentAlpha;

        if (star.layer === 3) {
          // Layer 3: Render star with a soft glowing halo
          const halo = ctx.createRadialGradient(drawX, drawY, 0, drawX, drawY, star.size * 3.5);
          halo.addColorStop(0, star.color);
          halo.addColorStop(0.3, star.color);
          halo.addColorStop(1, 'rgba(255, 255, 255, 0)');
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(drawX, drawY, star.size * 3.5, 0, Math.PI * 2);
          ctx.fill();

          // Core
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(drawX, drawY, star.size * 0.8, 0, Math.PI * 2);
          ctx.fill();
        } else if (star.layer === 2) {
          // Layer 2: Medium glowing star
          ctx.fillStyle = star.color;
          ctx.beginPath();
          ctx.arc(drawX, drawY, star.size, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Layer 1: Crisp distant micro point
          ctx.fillStyle = star.color;
          ctx.beginPath();
          ctx.arc(drawX, drawY, star.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 3. SHOOTING STAR LOGIC & RENDER
      if (Date.now() > nextShootingStarTime && !shootingStar.active) {
        spawnShootingStar();
      }

      if (shootingStar.active) {
        shootingStar.x += Math.cos(shootingStar.angle) * shootingStar.speed*step;
        shootingStar.y += Math.sin(shootingStar.angle) * shootingStar.speed*step;
        shootingStar.opacity -= 0.016*step;

        if (shootingStar.opacity <= 0 || shootingStar.x > width + 100 || shootingStar.y > height + 100) {
          shootingStar.active = false;
        } else {
          ctx.save();
          ctx.globalAlpha = shootingStar.opacity;
          const tailX = shootingStar.x - Math.cos(shootingStar.angle) * shootingStar.length;
          const tailY = shootingStar.y - Math.sin(shootingStar.angle) * shootingStar.length;
          const grad = ctx.createLinearGradient(tailX, tailY, shootingStar.x, shootingStar.y);
          grad.addColorStop(0, 'rgba(255, 255, 255, 0)');
          grad.addColorStop(0.8, shootingStar.color);
          grad.addColorStop(1, '#ffffff');

          ctx.strokeStyle = grad;
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(tailX, tailY);
          ctx.lineTo(shootingStar.x, shootingStar.y);
          ctx.stroke();

          // Head spark
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(shootingStar.x, shootingStar.y, 2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      ctx.globalAlpha = 1.0;
      if (!prefersReducedMotion && !document.hidden) {
        animationFrameId = requestAnimationFrame(render);
      }
    };

    const handleVisibilityChange = () => {
      cancelAnimationFrame(animationFrameId);lastFrame=null;
      resetOrientation();
      if (prefersReducedMotion) {
        targetMouse.x = targetMouse.y = currentMouse.x = currentMouse.y = 0;
      }
      if (!document.hidden) animationFrameId = requestAnimationFrame(render);
    };
    const handleMotionChange = (event:MediaQueryListEvent) => {
      prefersReducedMotion=event.matches;
      handleVisibilityChange();
    };
    motionPreference.addEventListener('change',handleMotionChange);

    document.addEventListener('visibilitychange', handleVisibilityChange);
    render(performance.now());

    return () => {
      cancelAnimationFrame(animationFrameId);cancelAnimationFrame(resizeFrame);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionPreference.removeEventListener('change',handleMotionChange);
      window.removeEventListener('pointermove', handlePointerMove);
      document.documentElement.removeEventListener('pointerleave', handlePointerLeave);
      window.removeEventListener('deviceorientation', handleOrientation);
      window.removeEventListener('orientationchange', resetOrientation);
      window.screen.orientation?.removeEventListener('change', resetOrientation);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <>
    <div aria-hidden="true" className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
      {/* Dynamic Multi-Color Aurora Shifting Gradient Background */}
      <div 
        className="absolute inset-0 bg-[#02000c] transition-colors duration-1000"
        style={{
          background: `
            radial-gradient(ellipse 90% 80% at 50% -20%, rgba(88, 28, 135, 0.28), transparent 70%),
            radial-gradient(ellipse 70% 60% at 85% 60%, rgba(13, 148, 136, 0.22), transparent 70%),
            radial-gradient(ellipse 80% 70% at 15% 75%, rgba(67, 56, 202, 0.24), transparent 70%),
            radial-gradient(ellipse 60% 50% at 50% 110%, rgba(112, 26, 117, 0.20), transparent 70%),
            linear-gradient(180deg, #02000d 0%, #050218 50%, #030010 100%)
          `
        }}
      />

      {/* Animated Subtle Shifting Aurora Glow Waves */}
      <div 
        className="absolute inset-0 opacity-40 mix-blend-screen motion-safe:animate-pulse pointer-events-none"
        style={{
          animationDuration: '14s',
          background: 'radial-gradient(circle at 40% 30%, rgba(56, 189, 248, 0.12) 0%, transparent 60%)'
        }}
      />
      <div 
        className="absolute inset-0 opacity-30 mix-blend-color-dodge motion-safe:animate-pulse pointer-events-none"
        style={{
          animationDuration: '18s',
          animationDelay: '4s',
          background: 'radial-gradient(circle at 70% 70%, rgba(52, 211, 153, 0.14) 0%, transparent 65%)'
        }}
      />

      {/* Parallax Starfield & Galaxy Points Canvas (3 Layers) */}
      <canvas 
        ref={canvasRef}
        data-aurora-parallax-canvas
        className="absolute inset-0 w-full h-full pointer-events-none"
      />
    </div>
    {showMotionControl && needsPermission && (
      <button type="button" onClick={requestOrientation} disabled={requestingPermission}
        className="cosmic-dialog-action fixed z-20 px-3 bg-[#0b0816]/85 border border-violet-400/25 text-violet-200/80 backdrop-blur-md hover:border-violet-300/60 cursor-pointer text-xs"
        style={{bottom: "max(12px, env(safe-area-inset-bottom))", right: "max(12px, env(safe-area-inset-right))"}}
        aria-label="Ativar movimento do fundo"
      >{requestingPermission ? "Ativando..." : "Ativar movimento do fundo"}</button>
    )}
    </>
  );
};
