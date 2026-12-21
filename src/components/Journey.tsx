import { useEffect, useRef, useState, type FocusEvent as ReactFocusEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { steps } from "../data/content";

const stills = {
  plant: { src: "/images/journey/planting.jpg", alt: "Coffee seedlings in nursery bags under shade" },
  harvest: { src: "/images/journey/pick.jpg", alt: "Ripe coffee cherries on the branch" },
  collect: { src: "/images/journey/deliver.jpg", alt: "Baskets of ripe cherry beside a truck" },
  sort: { src: "/images/journey/sort.jpg", alt: "Red and yellow cherries in a sorting tank" },
  pulp: { src: "/images/journey/pulping.jpg", alt: "A depulper taking the skin off ripe cherry" },
  wash: { src: "/images/journey/washing.jpg", alt: "Parchment coffee rinsing in a washing channel" },
  dry: { src: "/images/drying-beds.jpg", alt: "Raised beds of drying coffee" },
  rest: { src: "/images/journey/resting.jpg", alt: "Dried parchment coffee resting in a store" },
  hull: { src: "/images/journey/mill.jpg", alt: "Dried coffee ready for hulling" },
  mill: { src: "/images/journey/process.jpg", alt: "Green coffee at the mill" },
  cup: { src: "/images/cupping-lab.jpg", alt: "Green coffee set out for a quality check" },
  pack: { src: "/images/journey/ship.jpg", alt: "Green coffee packed in jute sacks" },
  sell: { src: "/images/journey/sales.jpg", alt: "Sample bags of green coffee prepared for a buyer" },
} as const;

function Icon({ id }: { id: (typeof steps)[number]["id"] }) {
  const common = { viewBox: "0 0 64 64", "aria-hidden": true as const, className: `journey-svg is-${id}` };
  const icons: Record<(typeof steps)[number]["id"], ReactNode> = {
    plant: (
      <svg {...common}>
        <path d="M32 46V28" />
        <path className="icon-sun" d="M32 28c-8 0-10-8-6-12 6 2 8 8 6 12zM32 30c8-1 12-8 8-13-6 2-9 8-8 13z" />
      </svg>
    ),
    harvest: (
      <svg {...common}>
        <circle className="icon-cherry" cx="32" cy="36" r="10" />
        <path d="M32 26c2-8 10-10 14-8" />
      </svg>
    ),
    collect: (
      <svg {...common}>
        <path d="M10 40h44" />
        <circle className="icon-roll" cx="22" cy="32" r="6" />
      </svg>
    ),
    sort: (
      <svg {...common}>
        <circle cx="22" cy="28" r="7" />
        <circle className="icon-drop" cx="40" cy="36" r="7" />
      </svg>
    ),
    pulp: (
      <svg {...common}>
        <circle cx="32" cy="32" r="14" />
        <path className="icon-turn" d="M32 18v14l8 6" />
      </svg>
    ),
    wash: (
      <svg {...common}>
        <path d="M16 40c6-8 10-8 16 0s10 8 16 0" />
        <circle className="icon-drip" cx="32" cy="22" r="3" />
      </svg>
    ),
    dry: (
      <svg {...common}>
        <path d="M12 44h40M16 38h32M20 32h24" />
        <path className="icon-sun" d="M32 16a8 8 0 0 1 0 10" />
      </svg>
    ),
    rest: (
      <svg {...common}>
        <path d="M16 40h32V22H16z" />
        <path className="icon-steam" d="M26 16c2 3-2 4 0 6M36 14c2 3-2 4 0 6" />
      </svg>
    ),
    hull: (
      <svg {...common}>
        <path d="M18 40c6-16 22-16 28 0" />
        <path className="icon-turn" d="M24 34h16" />
      </svg>
    ),
    mill: (
      <svg {...common}>
        <circle cx="26" cy="32" r="8" />
        <circle className="icon-roll" cx="40" cy="32" r="8" />
      </svg>
    ),
    cup: (
      <svg {...common}>
        <path d="M18 26h22v10a10 10 0 0 1-20 0V26z" />
        <path d="M40 30h6a6 6 0 0 1 0 12h-6" />
        <path className="icon-steam" d="M26 16c2 3-2 4 0 8M34 14c2 3-2 4 0 8" />
      </svg>
    ),
    pack: (
      <svg {...common}>
        <path d="M18 22h28v24H18z" />
        <path className="icon-sail" d="M18 30h28" />
      </svg>
    ),
    sell: (
      <svg {...common}>
        <path d="M18 36c6-10 10-10 14 0" />
        <path className="icon-roll" d="M32 36c4-10 8-10 14 0" />
      </svg>
    ),
  };
  return icons[id];
}

const count = steps.length;

function wrapIndex(value: number) {
  return ((value % count) + count) % count;
}

function deltaOf(itemIndex: number, position: number) {
  let delta = itemIndex - position;
  delta = ((delta % count) + count) % count;
  if (delta > count / 2) delta -= count;
  return delta;
}

export default function Journey() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const origin = useRef<{ x: number; position: number } | null>(null);
  const moved = useRef(false);
  const turned = useRef(false);
  const [position, setPosition] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const [box, setBox] = useState({ w: 1100, h: 760 });
  const shown = wrapIndex(Math.round(position));
  const step = steps[shown];

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const measure = () => setBox({ w: stage.clientWidth, h: stage.clientHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.2 },
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!inView) {
      turned.current = false;
      return;
    }
    if (reduce.matches || dragging || paused) return;
    const advance = () => setPosition((current) => current + 1);
    if (!turned.current) {
      turned.current = true;
      advance();
    }
    const timer = window.setInterval(advance, 3400);
    return () => window.clearInterval(timer);
  }, [dragging, paused, inView]);

  function goTo(next: number) {
    const target = wrapIndex(next);
    setPosition((current) => {
      const from = wrapIndex(Math.round(current));
      let diff = target - from;
      if (diff > count / 2) diff -= count;
      if (diff < -count / 2) diff += count;
      return Math.round(current) + diff;
    });
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    if ((event.target as HTMLElement).closest(".journey-arrow")) return;
    origin.current = { x: event.clientX, position };
    moved.current = false;
    setDragging(true);
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (!origin.current) return;
    const dx = event.clientX - origin.current.x;
    if (Math.abs(dx) < 6) return;
    moved.current = true;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      /* capture is optional; the drag still tracks the pointer */
    }
    setPosition(origin.current.position - dx / 220);
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    if (!origin.current) return;
    const dx = event.clientX - origin.current.x;
    const live = origin.current.position - (Math.abs(dx) < 6 ? 0 : dx / 220);
    origin.current = null;
    setDragging(false);
    setPosition(Math.round(live));
  }

  const wide = box.w >= 800;
  const panelW = Math.min(wide ? 176 : 92, Math.max(80, box.w * (wide ? 0.15 : 0.27)));
  const panelH = panelW * 1.46;
  const radius = Math.min(box.w * (wide ? 0.37 : 0.4), wide ? 410 : 148);
  const tilt = wide ? 66 : 58;
  const cx = box.w / 2;
  const cy = wide ? box.h * 0.5 : box.h * 0.38;

  return (
    <section className="journey tone-coffee seam-ivory" aria-labelledby="spine-title" ref={sectionRef}>
      <div className="journey-head">
        <p className="kicker">Seed to contract</p>
        <h2 id="spine-title">One line, from the seed to the sale.</h2>
      </div>
      <div
        className={dragging ? "journey-body is-drag" : "journey-body"}
        ref={stageRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        onPointerEnter={() => setPaused(true)}
        onPointerLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={(event: ReactFocusEvent<HTMLDivElement>) => {
          if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setPaused(false);
        }}
      >
        <p className="journey-hint">Drag to turn</p>
        <div className="journey-orbit">
          <div className="journey-ring" style={{ left: cx, top: cy, transform: `rotateX(${tilt}deg)` }}>
          <i className="journey-ellipse" aria-hidden="true" style={{ width: (radius + 26) * 2, height: (radius + 26) * 2 }} />
          {steps.map((item, itemIndex) => {
            const travel = itemIndex - position;
            const theta = -travel * (360 / count);
            const angle = (travel * Math.PI * 2) / count;
            const depth = (Math.cos(angle) + 1) / 2;
            const yaw = Math.sin(angle) * (wide ? 36 : 18);
            const on = Math.abs(deltaOf(itemIndex, position)) < 0.35;
            const still = stills[item.id];
            return (
              <div
                key={item.id}
                className="journey-slot"
                style={{ transform: `rotateZ(${theta.toFixed(2)}deg) translateY(${radius.toFixed(1)}px) rotateZ(${(-theta).toFixed(2)}deg)` }}
              >
              <button
                type="button"
                className={on ? "journey-panel is-on" : "journey-panel"}
                style={{
                  width: panelW,
                  height: panelH,
                  marginLeft: -panelW / 2,
                  marginTop: -panelH,
                  transform: `rotateX(${-tilt}deg) rotateY(${yaw.toFixed(2)}deg)`,
                  ["--dim" as string]: ((1 - depth) * 0.22).toFixed(3),
                }}
                aria-current={on ? "true" : undefined}
                onClick={() => {
                  if (moved.current) return;
                  goTo(itemIndex);
                }}
                onKeyDown={(event) => {
                  if (event.key === "ArrowRight") {
                    event.preventDefault();
                    goTo(shown + 1);
                  }
                  if (event.key === "ArrowLeft") {
                    event.preventDefault();
                    goTo(shown - 1);
                  }
                }}
              >
                <img src={still.src} alt={still.alt} />
                <span>{item.title}</span>
              </button>
              </div>
            );
          })}
          </div>
        </div>
        <div className="journey-foot">
          <div className="journey-copy">
            <Icon id={step.id} />
            <div>
              <p className="kicker">
                Move {shown + 1} of {count}
              </p>
              <h3>{step.title}</h3>
              <p>{step.text}</p>
            </div>
          </div>
          <div className="journey-controls">
            <span>
              {String(shown + 1).padStart(2, "0")} / {String(count).padStart(2, "0")}
            </span>
            <button className="journey-arrow" type="button" aria-label="Previous move" onClick={() => goTo(shown - 1)}>
              <i />
            </button>
            <button className="journey-arrow is-next" type="button" aria-label="Next move" onClick={() => goTo(shown + 1)}>
              <i />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
