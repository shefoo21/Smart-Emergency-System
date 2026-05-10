import { useEffect, useRef } from 'react';

interface Particle {
  x: number; y: number; vx: number; vy: number; life: number; maxLife: number;
}
interface Node {
  x: number; y: number; pulse: number; pulseSpeed: number;
}
interface PulseRing {
  x: number; y: number; r: number; maxR: number; alpha: number;
}

export function CityBackground({ isDark }: { isDark: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = canvas.width = canvas.offsetWidth;
    let height = canvas.height = canvas.offsetHeight;

    const nodes: Node[] = Array.from({ length: 30 }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      pulse: Math.random() * Math.PI * 2,
      pulseSpeed: 0.02 + Math.random() * 0.03,
    }));

    const particles: Particle[] = [];
    const pulseRings: PulseRing[] = [];
    let frame = 0;

    const gridSize = 60;

    function spawnParticle(from: Node, to: Node) {
      particles.push({
        x: from.x, y: from.y,
        vx: (to.x - from.x) / 80,
        vy: (to.y - from.y) / 80,
        life: 0, maxLife: 80,
      });
    }

    function spawnPulse(x: number, y: number) {
      pulseRings.push({ x, y, r: 5, maxR: 80 + Math.random() * 60, alpha: 0.8 });
    }

    const resizeObs = new ResizeObserver(() => {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
    });
    resizeObs.observe(canvas);

    function draw() {
      ctx!.clearRect(0, 0, width, height);

      // Background
      if (isDark) {
        const grad = ctx!.createRadialGradient(width / 2, height / 2, 0, width / 2, height / 2, Math.max(width, height) / 1.5);
        grad.addColorStop(0, 'rgba(17,24,55,1)');
        grad.addColorStop(1, 'rgba(11,18,32,1)');
        ctx!.fillStyle = grad;
      } else {
        ctx!.fillStyle = 'rgba(226,232,240,1)';
      }
      ctx!.fillRect(0, 0, width, height);

      // Grid lines
      ctx!.strokeStyle = isDark ? 'rgba(59,130,246,0.06)' : 'rgba(59,130,246,0.1)';
      ctx!.lineWidth = 1;
      for (let x = 0; x < width; x += gridSize) {
        ctx!.beginPath(); ctx!.moveTo(x, 0); ctx!.lineTo(x, height); ctx!.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx!.beginPath(); ctx!.moveTo(0, y); ctx!.lineTo(width, y); ctx!.stroke();
      }

      // Connection lines between nearby nodes
      ctx!.lineWidth = 0.8;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const d = Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y);
          if (d < 180) {
            const alpha = (1 - d / 180) * 0.3;
            ctx!.strokeStyle = isDark
              ? `rgba(59,130,246,${alpha})`
              : `rgba(59,130,246,${alpha * 1.5})`;
            ctx!.beginPath();
            ctx!.moveTo(nodes[i].x, nodes[i].y);
            ctx!.lineTo(nodes[j].x, nodes[j].y);
            ctx!.stroke();
          }
        }
      }

      // Nodes
      nodes.forEach(n => {
        n.pulse += n.pulseSpeed;
        const s = 0.5 + 0.5 * Math.sin(n.pulse);
        const r = 3 + s * 3;
        const glow = ctx!.createRadialGradient(n.x, n.y, 0, n.x, n.y, r * 4);
        glow.addColorStop(0, `rgba(59,130,246,${0.8 * s})`);
        glow.addColorStop(1, 'rgba(59,130,246,0)');
        ctx!.fillStyle = glow;
        ctx!.beginPath(); ctx!.arc(n.x, n.y, r * 4, 0, Math.PI * 2); ctx!.fill();
        ctx!.fillStyle = `rgba(147,197,253,${0.6 + 0.4 * s})`;
        ctx!.beginPath(); ctx!.arc(n.x, n.y, r, 0, Math.PI * 2); ctx!.fill();
      });

      // Particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx; p.y += p.vy; p.life++;
        if (p.life >= p.maxLife) { particles.splice(i, 1); continue; }
        const a = (1 - p.life / p.maxLife) * 0.8;
        ctx!.fillStyle = `rgba(96,165,250,${a})`;
        ctx!.beginPath(); ctx!.arc(p.x, p.y, 2, 0, Math.PI * 2); ctx!.fill();
      }

      // Pulse rings
      for (let i = pulseRings.length - 1; i >= 0; i--) {
        const pr = pulseRings[i];
        pr.r += 1.5; pr.alpha -= 0.012;
        if (pr.alpha <= 0) { pulseRings.splice(i, 1); continue; }
        ctx!.strokeStyle = `rgba(239,68,68,${pr.alpha})`;
        ctx!.lineWidth = 1.5;
        ctx!.beginPath(); ctx!.arc(pr.x, pr.y, pr.r, 0, Math.PI * 2); ctx!.stroke();
      }

      // Occasional emergency pulses
      if (frame % 120 === 0) {
        const node = nodes[Math.floor(Math.random() * nodes.length)];
        spawnPulse(node.x, node.y);
      }

      // Spawn particles
      if (frame % 40 === 0) {
        const i = Math.floor(Math.random() * nodes.length);
        const j = Math.floor(Math.random() * nodes.length);
        if (i !== j) spawnParticle(nodes[i], nodes[j]);
      }

      frame++;
      animId = requestAnimationFrame(draw);
    }

    draw();
    return () => {
      cancelAnimationFrame(animId);
      resizeObs.disconnect();
    };
  }, [isDark]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full"
      style={{ display: 'block' }}
    />
  );
}
