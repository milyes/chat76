import React, { useEffect, useRef } from 'react';
import { ThemePaletteId, NANS_THEMES } from '../lib/theme';

interface NeuralNetworkCanvasProps {
  themeId?: ThemePaletteId;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  pulse: number;
  pulseSpeed: number;
}

interface PulseSignal {
  fromIndex: number;
  toIndex: number;
  progress: number;
  speed: number;
  color: string;
}

export const NeuralNetworkCanvas: React.FC<NeuralNetworkCanvasProps> = ({
  themeId = 'deep-space-orange'
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const theme = NANS_THEMES[themeId] || NANS_THEMES['deep-space-orange'];

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = 0;
    let height = 0;

    // Mouse tracking for subtle field interactivity
    const mouse = {
      x: -1000,
      y: -1000,
      radius: 160
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseleave', handleMouseLeave);

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.scale(dpr, dpr);
    };

    resize();
    window.addEventListener('resize', resize);

    // Dynamic particle count based on resolution
    const particleCount = Math.min(85, Math.max(35, Math.floor((width * height) / 18000)));
    const particles: Particle[] = [];

    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        radius: Math.random() * 1.8 + 1.2,
        baseAlpha: Math.random() * 0.4 + 0.3,
        pulse: Math.random() * Math.PI * 2,
        pulseSpeed: 0.015 + Math.random() * 0.02
      });
    }

    const pulses: PulseSignal[] = [];
    let lastPulseTime = 0;

    const colors = theme.canvasColors;
    const particleRgb = theme.particleRgb;
    const particleGlowRgb = theme.particleGlowRgb;

    const maxDistance = 145;

    const render = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      // Spawn periodic synaptic data pulses along connected nodes
      if (time - lastPulseTime > 350 && particles.length > 1) {
        lastPulseTime = time;
        const fromIndex = Math.floor(Math.random() * particles.length);
        const p1 = particles[fromIndex];

        // Find close neighbor
        const closeNeighbors: number[] = [];
        for (let j = 0; j < particles.length; j++) {
          if (fromIndex === j) continue;
          const p2 = particles[j];
          const dx = p1.x - p2.x;
          const dy = p1.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < maxDistance) {
            closeNeighbors.push(j);
          }
        }

        if (closeNeighbors.length > 0) {
          const toIndex = closeNeighbors[Math.floor(Math.random() * closeNeighbors.length)];
          pulses.push({
            fromIndex,
            toIndex,
            progress: 0,
            speed: 0.025 + Math.random() * 0.03,
            color: colors[Math.floor(Math.random() * colors.length)]
          });
        }
      }

      // Update and draw particles
      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];

        p.x += p.vx;
        p.y += p.vy;

        // Soft bounce on borders
        if (p.x < 0 || p.x > width) p.vx *= -1;
        if (p.y < 0 || p.y > height) p.vy *= -1;

        // Mouse interactive force field
        const dxMouse = mouse.x - p.x;
        const dyMouse = mouse.y - p.y;
        const distMouse = Math.sqrt(dxMouse * dxMouse + dyMouse * dyMouse);
        if (distMouse < mouse.radius && distMouse > 0) {
          const force = (mouse.radius - distMouse) / mouse.radius;
          p.x -= (dxMouse / distMouse) * force * 0.6;
          p.y -= (dyMouse / distMouse) * force * 0.6;
        }

        p.pulse += p.pulseSpeed;
        const currentAlpha = p.baseAlpha + Math.sin(p.pulse) * 0.2;

        // Draw node particle with soft radial glow
        const glowGradient = ctx.createRadialGradient(
          p.x, p.y, 0,
          p.x, p.y, p.radius * 4
        );
        glowGradient.addColorStop(0, `rgba(${particleRgb}, ${currentAlpha})`);
        glowGradient.addColorStop(0.5, `rgba(${particleGlowRgb}, ${currentAlpha * 0.4})`);
        glowGradient.addColorStop(1, 'rgba(0, 0, 0, 0)');

        ctx.beginPath();
        ctx.fillStyle = glowGradient;
        ctx.arc(p.x, p.y, p.radius * 4, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(1, currentAlpha + 0.3)})`;
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        // Connect nearby particles with synaptic lines
        for (let j = i + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dx = p.x - p2.x;
          const dy = p.y - p2.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < maxDistance) {
            const lineAlpha = (1 - dist / maxDistance) * 0.22;
            ctx.beginPath();
            ctx.strokeStyle = `rgba(${particleRgb}, ${lineAlpha})`;
            ctx.lineWidth = 0.8;
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        }
      }

      // Draw active synaptic pulses moving along neural connections
      for (let k = pulses.length - 1; k >= 0; k--) {
        const pulse = pulses[k];
        pulse.progress += pulse.speed;

        if (pulse.progress >= 1) {
          pulses.splice(k, 1);
          continue;
        }

        const p1 = particles[pulse.fromIndex];
        const p2 = particles[pulse.toIndex];

        if (p1 && p2) {
          const currX = p1.x + (p2.x - p1.x) * pulse.progress;
          const currY = p1.y + (p2.y - p1.y) * pulse.progress;

          const pulseGradient = ctx.createRadialGradient(
            currX, currY, 0,
            currX, currY, 6
          );
          pulseGradient.addColorStop(0, '#ffffff');
          pulseGradient.addColorStop(0.4, pulse.color);
          pulseGradient.addColorStop(1, `rgba(${particleRgb}, 0)`);

          ctx.beginPath();
          ctx.fillStyle = pulseGradient;
          ctx.arc(currX, currY, 6, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [themeId, theme]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-60 mix-blend-screen transition-opacity duration-1000"
      aria-hidden="true"
    />
  );
};
