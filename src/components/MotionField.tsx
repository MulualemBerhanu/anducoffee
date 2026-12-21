import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

type Sprite = HTMLCanvasElement;

function knockOut(image: HTMLImageElement) {
  const size = 280;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext("2d");
  if (!context) return canvas;
  context.drawImage(image, 0, 0, size, size);
  const pixels = context.getImageData(0, 0, size, size);
  const data = pixels.data;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] === 0) continue;
      const max = Math.max(data[i], data[i + 1], data[i + 2]);
      if (max < 14) data[i + 3] = 0;
    }
  context.putImageData(pixels, 0, 0);
  return canvas;
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(src));
    image.src = src;
  });
}

export default function MotionField() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const { pathname } = useLocation();

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let alive = true;
    let frame = 0;
    let mode = "still";
    const pointer = { x: 0.5, y: 0.5 };
    const count = window.innerWidth < 800 ? 14 : 24;
    const particles = Array.from({ length: count }, (_, index) => ({
      x: Math.random(),
      y: Math.random(),
      vx: 0,
      vy: 0,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.8,
      size: 42 + (index % 5) * 18,
      kind: index % 3 === 0 ? 1 : 0,
      phase: Math.random() * Math.PI * 2,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const onPointer = (event: PointerEvent) => {
      pointer.x = event.clientX / window.innerWidth;
      pointer.y = event.clientY / window.innerHeight;
    };
    window.addEventListener("pointermove", onPointer);
    window.addEventListener("resize", resize);

    const observer = new IntersectionObserver(
      (entries) => {
        const best = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (best) mode = best.target.getAttribute("data-motion") || "drift";
      },
      { threshold: [0.25, 0.5, 0.75] },
    );
    document.querySelectorAll("[data-motion]").forEach((node) => observer.observe(node));

    let sprites: Sprite[] = [];
    let last = performance.now();

    const tick = (now: number) => {
      if (!alive) return;
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      const width = window.innerWidth;
      const height = window.innerHeight;
      const time = now / 1000;
      context.clearRect(0, 0, width, height);
      if (mode !== "still" && sprites.length === 2 && document.visibilityState !== "hidden") {
        for (const particle of particles) {
          let tvx = Math.sin(time + particle.phase) * 10;
          let tvy = 12;
          let kind = particle.kind;
          if (mode === "fall") {
            tvx = Math.sin(time * 0.8 + particle.phase) * 22;
            tvy = 50 + particle.size * 0.25;
            kind = 0;
          } else if (mode === "rise") {
            tvx = Math.cos(time * 0.6 + particle.phase) * 16;
            tvy = -42;
            kind = 0;
          } else if (mode === "drift") {
            tvx = 36 + (pointer.x - 0.5) * 70;
            tvy = Math.sin(time + particle.phase) * 16;
            kind = 1;
          } else if (mode === "roast") {
            tvx = (pointer.x - 0.5) * 90;
            tvy = 26 + Math.sin(time + particle.phase) * 10;
            kind = 1;
          } else if (mode === "orbit") {
            const angle = time * 0.45 + particle.phase;
            const radius = 120 + (particle.size % 5) * 38;
            const tx = width * 0.68 + Math.cos(angle) * radius;
            const ty = height * 0.48 + Math.sin(angle) * radius * 0.72;
            tvx = (tx - particle.x) * 1.6;
            tvy = (ty - particle.y) * 1.6;
            kind = 1;
          } else if (mode === "swirl") {
            const angle = time * 0.7 + particle.phase;
            tvx = Math.cos(angle) * 70;
            tvy = Math.sin(angle) * 70;
            kind = particle.phase > 3 ? 1 : 0;
          }
          const dx = particle.x - pointer.x * width;
          const dy = particle.y - pointer.y * height;
          const dist = Math.hypot(dx, dy) || 1;
          if (dist < 150) {
            tvx += (dx / dist) * 80;
            tvy += (dy / dist) * 80;
          }
          particle.vx += (tvx - particle.vx) * 1.6 * dt;
          particle.vy += (tvy - particle.vy) * 1.6 * dt;
          particle.x += particle.vx * dt * 60 * 0.35;
          particle.y += particle.vy * dt * 60 * 0.35;
          particle.rot += particle.vr * dt;
          const pad = particle.size;
          if (particle.x < -pad) particle.x = width + pad;
          if (particle.x > width + pad) particle.x = -pad;
          if (particle.y < -pad) particle.y = height + pad;
          if (particle.y > height + pad) particle.y = -pad;
          const sprite = sprites[kind];
          context.save();
          context.translate(particle.x, particle.y);
          context.rotate(particle.rot);
          context.globalAlpha = mode === "orbit" ? 0.95 : 0.9;
          if (kind === 1) {
            context.shadowColor = "rgba(224, 176, 122, 0.65)";
            context.shadowBlur = 16;
          }
          context.drawImage(sprite, -particle.size / 2, -particle.size / 2, particle.size, particle.size);
          context.restore();
        }
      }
      frame = requestAnimationFrame(tick);
    };

    Promise.all([loadImage("/motion/cherry.png"), loadImage("/images/green.jpg")])
      .then(([cherry, green]) => {
        if (!alive) return;
        sprites = [knockOut(cherry), knockOut(green)];
        particles.forEach((particle) => {
          particle.x = particle.x * window.innerWidth;
          particle.y = particle.y * window.innerHeight;
        });
        frame = requestAnimationFrame(tick);
      })
      .catch(() => undefined);

    return () => {
      alive = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("resize", resize);
    };
  }, [pathname]);

  return <canvas ref={canvasRef} className="motion-field" aria-hidden="true" />;
}

export function Shower({ src, count = 8 }: { src: string; count?: number }) {
  return (
    <div className="shower" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <img
          key={index}
          src={src}
          alt=""
          style={{
            left: `${(index * 12 + 3) % 94}%`,
            animationDelay: `${(index * 0.55) % 3.2}s`,
            animationDuration: `${7 + (index % 5)}s`,
            width: `${56 + (index % 4) * 26}px`,
          }}
        />
      ))}
    </div>
  );
}
