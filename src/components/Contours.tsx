import { useEffect, useRef, useState } from "react";

const lines = [
  "M-20 172 C 180 138, 320 196, 520 156 S 820 102, 1040 148 S 1280 196, 1460 136",
  "M-20 132 C 150 96, 340 158, 540 118 S 860 62, 1080 112 S 1300 164, 1460 96",
  "M-20 92 C 190 52, 360 118, 560 76 S 900 24, 1120 70 S 1320 124, 1460 56",
  "M-20 52 C 210 16, 400 84, 600 40 S 940 -4, 1160 36 S 1340 88, 1460 20",
];

export default function Contours({ variant = "band" }: { variant?: "band" | "field" }) {
  const ref = useRef<HTMLDivElement>(null);
  const [drawn, setDrawn] = useState(false);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setDrawn(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setDrawn(true);
        observer.disconnect();
      },
      { threshold: 0.35 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={drawn ? `contours is-${variant} is-drawn` : `contours is-${variant}`} aria-hidden="true">
      <svg viewBox="0 0 1440 200" preserveAspectRatio="none">
        {lines.map((d) => (
          <path key={d} className="contour" d={d} pathLength={1} />
        ))}
      </svg>
    </div>
  );
}
