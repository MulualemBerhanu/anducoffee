import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Link } from "react-router-dom";
import { pathways, stageNotes, steps, type PathwayId, type StepId } from "../data/content";

const stills: Record<StepId, { src: string; alt: string; w: number; h: number }> = {
  plant: { src: "/images/journey/stage-01-planting.webp", alt: "A young coffee seedling growing in dark soil", w: 306, h: 412 },
  harvest: { src: "/images/journey/stage-02-harvesting.webp", alt: "Hands picking ripe red coffee cherries from the branch", w: 306, h: 412 },
  collect: { src: "/images/journey/stage-03-collection.webp", alt: "Ripe red coffee cherries gathered in a woven basket", w: 305, h: 412 },
  sort: { src: "/images/journey/stage-04-sorting.webp", alt: "Women hand-sorting ripe coffee cherries on a table", w: 306, h: 411 },
  pulp: { src: "/images/journey/stage-05-pulping.webp", alt: "A depulper removing the skin from ripe coffee cherries", w: 306, h: 411 },
  wash: { src: "/images/journey/stage-06-washing.webp", alt: "Parchment coffee being washed in a water channel", w: 305, h: 411 },
  dry: { src: "/images/journey/stage-07-drying.webp", alt: "Coffee drying on raised beds in the highlands", w: 224, h: 268 },
  rest: { src: "/images/journey/stage-08-resting.webp", alt: "Dried parchment coffee resting in a storage warehouse", w: 224, h: 268 },
  hull: { src: "/images/journey/stage-09-hulling.webp", alt: "Green coffee pouring from a hulling machine", w: 223, h: 268 },
  mill: { src: "/images/journey/stage-10-milling.webp", alt: "Hands sorting and grading green coffee beans on a table", w: 224, h: 302 },
  cup: { src: "/images/journey/stage-11-cupping.webp", alt: "Quality control inspection of green coffee samples in a lab", w: 224, h: 302 },
  pack: { src: "/images/journey/stage-12-packaging.webp", alt: "Green coffee packed in jute sacks", w: 223, h: 302 },
  sell: { src: "/images/journey/stage-13-sales.webp", alt: "Green coffee sample bags and contract notebooks on a desk", w: 224, h: 302 },
};

const phases: Record<StepId, "field" | "station" | "mill"> = {
  plant: "field",
  harvest: "field",
  collect: "field",
  sort: "station",
  pulp: "station",
  wash: "station",
  dry: "station",
  rest: "station",
  hull: "mill",
  mill: "mill",
  cup: "mill",
  pack: "mill",
  sell: "mill",
};

const byId = Object.fromEntries(steps.map((item) => [item.id, item])) as Record<StepId, (typeof steps)[number]>;
const order: StepId[] = steps.map((item) => item.id);
const pathwayIds: PathwayId[] = ["washed", "natural", "honey"];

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

function wrap(value: number, n: number) {
  return ((value % n) + n) % n;
}

function shortest(index: number, position: number, n: number) {
  let d = wrap(index - position, n);
  if (d > n / 2) d -= n;
  return d;
}

type Dims = { wide: boolean; cardW: number; cardH: number; rx: number; rz: number };

function measure(width: number): Dims {
  const wide = width >= 900;
  const cardW = Math.round(wide ? Math.min(248, Math.max(200, width * 0.19)) : Math.min(224, Math.max(150, width * 0.54)));
  return {
    wide,
    cardW,
    cardH: Math.round(cardW * 1.32),
    rx: wide ? Math.min(width * 0.45, 620) : width * 0.5,
    rz: wide ? 440 : 280,
  };
}

const pad = (value: number) => String(value).padStart(2, "0");

export default function Journey() {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const dotRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const pathRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pathway, setPathway] = useState<PathwayId>("washed");
  const [shown, setShown] = useState(0);
  const [dims, setDims] = useState<Dims>(() => measure(1100));
  const [dragging, setDragging] = useState(false);
  const [morph, setMorph] = useState(false);
  const [asleep, setAsleep] = useState(true);
  const [more, setMore] = useState(false);

  const route = pathways[pathway];
  const ids = route.stages;
  const n = ids.length;

  const pos = useRef(0);
  const vel = useRef(0);
  const target = useRef(0);
  const frame = useRef(0);
  const shownRef = useRef(0);
  const reduce = useRef(false);
  const suppress = useRef(false);
  const drag = useRef<{ x: number; y: number; from: number; moved: boolean; trail: { t: number; x: number }[] } | null>(null);
  const live = useRef({ n, dims });
  live.current = { n, dims };

  const paint = useCallback(() => {
    const { n: total, dims: size } = live.current;
    const p = pos.current;
    const arc = (Math.PI * 2) / total;
    cardRefs.current.length = total;
    cardRefs.current.forEach((card, index) => {
      if (!card) return;
      const angle = shortest(index, p, total) * arc;
      const s = Math.sin(angle);
      const c = Math.cos(angle);
      const depth = (c + 1) / 2;
      const x = size.rx * s;
      const y = -(1 - depth) * size.cardH * 0.3;
      const z = size.rz * (c - 1);
      const turn = s * (size.wide ? 42 : 34);
      const scale = 0.74 + 0.26 * depth;
      card.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${turn.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      card.style.zIndex = String(Math.round(depth * 100));
      card.style.setProperty("--shade", (Math.pow(1 - depth, 0.85) * 0.74).toFixed(3));
    });
    const index = wrap(Math.round(p), total);
    if (index !== shownRef.current) {
      shownRef.current = index;
      setShown(index);
    }
  }, []);

  const halt = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
  }, []);

  const run = useCallback(() => {
    halt();
    let last = performance.now();
    const stiffness = 110;
    const damping = 2 * Math.sqrt(stiffness);
    const tick = (now: number) => {
      const dt = Math.min(0.034, (now - last) / 1000);
      last = now;
      vel.current += (-stiffness * (pos.current - target.current) - damping * vel.current) * dt;
      pos.current += vel.current * dt;
      if (Math.abs(pos.current - target.current) < 0.0008 && Math.abs(vel.current) < 0.01) {
        pos.current = target.current;
        vel.current = 0;
        frame.current = 0;
        paint();
        return;
      }
      paint();
      frame.current = requestAnimationFrame(tick);
    };
    frame.current = requestAnimationFrame(tick);
  }, [halt, paint]);

  const settle = useCallback(
    (next: number) => {
      target.current = next;
      if (reduce.current) {
        halt();
        pos.current = next;
        vel.current = 0;
        paint();
        return;
      }
      run();
    },
    [halt, paint, run],
  );

  const goTo = useCallback(
    (index: number) => {
      const base = Math.round(target.current);
      settle(base + shortest(wrap(index, live.current.n), base, live.current.n));
    },
    [settle],
  );

  const turn = useCallback((dir: number) => settle(Math.round(target.current) + dir), [settle]);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reduce.current = query.matches;
    };
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(() => setDims(measure(stage.clientWidth)));
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const observer = new IntersectionObserver(([entry]) => {
      setAsleep(!entry.isIntersecting);
      if (!entry.isIntersecting && frame.current) {
        halt();
        pos.current = target.current;
        vel.current = 0;
        paint();
      }
    });
    observer.observe(section);
    return () => observer.disconnect();
  }, [halt, paint]);

  useEffect(() => halt, [halt]);

  useLayoutEffect(() => {
    paint();
  }, [paint, pathway, dims]);

  useEffect(() => {
    if (!morph) return;
    const timer = window.setTimeout(() => setMorph(false), 760);
    return () => window.clearTimeout(timer);
  }, [morph]);

  const id = ids[shown] ?? ids[0];
  useEffect(() => setMore(false), [id, pathway]);

  function choose(next: PathwayId) {
    if (next === pathway) return;
    const current = ids[shownRef.current];
    const nextIds = pathways[next].stages;
    let index = nextIds.indexOf(current);
    if (index < 0) {
      const rank = order.indexOf(current);
      index = nextIds.findIndex((stage) => order.indexOf(stage) > rank);
      if (index < 0) index = nextIds.length - 1;
    }
    halt();
    pos.current = index;
    target.current = index;
    vel.current = 0;
    shownRef.current = index;
    setShown(index);
    setMorph(!reduce.current);
    setPathway(next);
  }

  function pxPerStage() {
    const { n: total, dims: size } = live.current;
    return Math.max(140, size.rx * ((Math.PI * 2) / total) * 0.95);
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    halt();
    suppress.current = false;
    drag.current = { x: event.clientX, y: event.clientY, from: pos.current, moved: false, trail: [{ t: event.timeStamp, x: event.clientX }] };
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    if (!gesture) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    if (!gesture.moved) {
      if (Math.abs(dx) < 6 && Math.abs(dy) < 6) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        drag.current = null;
        settle(target.current);
        return;
      }
      gesture.moved = true;
      setDragging(true);
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        /* capture is optional; the drag still tracks the pointer */
      }
    }
    pos.current = gesture.from - dx / pxPerStage();
    gesture.trail.push({ t: event.timeStamp, x: event.clientX });
    while (gesture.trail.length > 2 && event.timeStamp - gesture.trail[0].t > 110) gesture.trail.shift();
    paint();
  }

  function onPointerEnd(event: ReactPointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    drag.current = null;
    if (!gesture) return;
    if (!gesture.moved) {
      if (pos.current !== target.current) settle(target.current);
      return;
    }
    suppress.current = true;
    setDragging(false);
    const first = gesture.trail[0];
    const span = Math.max(16, event.timeStamp - first.t);
    const speed = event.type === "pointercancel" ? 0 : -((event.clientX - first.x) / span) * (1000 / pxPerStage());
    vel.current = reduce.current ? 0 : Math.max(-10, Math.min(10, speed));
    const reach = Math.max(-3, Math.min(3, vel.current * 0.2));
    settle(Math.round(pos.current + reach));
  }

  function onStageKey(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget) return;
    const keys: Record<string, () => void> = {
      ArrowRight: () => turn(1),
      ArrowLeft: () => turn(-1),
      Home: () => goTo(0),
      End: () => goTo(n - 1),
    };
    const action = keys[event.key];
    if (!action) return;
    event.preventDefault();
    action();
  }

  function onDotKey(event: ReactKeyboardEvent<HTMLButtonElement>, index: number) {
    const moves: Record<string, number> = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: n - 1 };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const next = wrap(moves[event.key], n);
    goTo(next);
    dotRefs.current[next]?.focus();
  }

  function onPathKey(event: ReactKeyboardEvent<HTMLButtonElement>, index: number) {
    const moves: Record<string, number> = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1 };
    if (!(event.key in moves)) return;
    event.preventDefault();
    const next = pathwayIds[wrap(moves[event.key], pathwayIds.length)];
    choose(next);
    pathRefs.current[pathwayIds.indexOf(next)]?.focus();
  }

  const item = byId[id];
  const title = route.titles?.[id] ?? item.title;
  const lead = route.leads?.[id];
  const detail = route.details?.[id] ?? stageNotes[id];
  const still = stills[id];
  const titleOf = (stage: StepId) => route.titles?.[stage] ?? byId[stage].title;

  const sectionClass = ["journey", "origin-orbit", "tone-coffee", "seam-ivory", asleep ? "is-asleep" : ""].filter(Boolean).join(" ");

  return (
    <section className={sectionClass} data-phase={phases[id]} aria-labelledby="spine-title" ref={sectionRef}>
      <div className="orbit-tint" aria-hidden="true" />
      <div className="journey-head orbit-head">
        <p className="kicker">Seed to contract</p>
        <h2 id="spine-title">The Origin Orbit.</h2>
        <p className="deck">One line, from the seed to the sale. Choose a process, then turn the orbit.</p>
      </div>

      <div className="orbit-bar">
        <div className="orbit-paths" role="radiogroup" aria-label="Processing method">
          {pathwayIds.map((key, index) => (
            <button
              key={key}
              ref={(el) => {
                pathRefs.current[index] = el;
              }}
              type="button"
              role="radio"
              aria-checked={key === pathway}
              tabIndex={key === pathway ? 0 : -1}
              className="orbit-path"
              onClick={() => choose(key)}
              onKeyDown={(event) => onPathKey(event, index)}
            >
              {pathways[key].label}
            </button>
          ))}
        </div>
        <p className="orbit-path-line" key={pathway}>
          {route.line} <span>{n} stages.</span>
        </p>
      </div>

      <div
        className={dragging ? "orbit-stage is-drag" : "orbit-stage"}
        ref={stageRef}
        tabIndex={0}
        role="group"
        aria-roledescription="carousel"
        aria-label={`The Origin Orbit, ${route.label.toLowerCase()} process. Use the arrow keys to turn.`}
        onKeyDown={onStageKey}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        onPointerCancel={onPointerEnd}
      >
        <p className="orbit-hint" aria-hidden="true">
          Drag to turn
        </p>
        <div className="orbit-glow" aria-hidden="true" />
        <div
          className={morph ? "orbit-ring is-morph" : "orbit-ring"}
          style={{ ["--cw" as string]: `${dims.cardW}px`, ["--ch" as string]: `${dims.cardH}px` }}
        >
          <i
            className="orbit-track"
            aria-hidden="true"
            style={{
              width: (dims.rx + 34) * 2,
              height: (dims.rz + 34) * 2,
              transform: `translate(-50%, -50%) translate3d(0, ${dims.cardH / 2 + 22}px, ${-dims.rz}px) rotateX(90deg)`,
            }}
          />
          {ids.map((stage, index) => {
            const frame = stills[stage];
            const on = index === shown;
            return (
              <button
                key={stage}
                ref={(el) => {
                  cardRefs.current[index] = el;
                }}
                type="button"
                tabIndex={-1}
                className={on ? "orbit-card is-on" : "orbit-card"}
                aria-label={`${pad(index + 1)}. ${titleOf(stage)}`}
                aria-current={on ? "step" : undefined}
                onClick={() => {
                  if (suppress.current) {
                    suppress.current = false;
                    return;
                  }
                  goTo(index);
                }}
              >
                <img src={frame.src} width={frame.w} height={frame.h} alt="" loading="lazy" decoding="async" draggable={false} />
                <span className="orbit-card-num">{pad(index + 1)}</span>
                <span className="orbit-card-name">{titleOf(stage)}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="orbit-foot">
        <div className="orbit-copy" key={`${pathway}-${id}`}>
          <Icon id={id} />
          <div>
            <p className="kicker">
              Stage {pad(shown + 1)} of {pad(n)} · {route.label}
            </p>
            <h3>{title}</h3>
            {lead && <p className="orbit-lead">{lead}</p>}
            <p className="orbit-text">{item.text}</p>
            <p className="sr-only">{still.alt}.</p>
            {detail && (
              <>
                <button
                  type="button"
                  className="orbit-more"
                  aria-expanded={more}
                  aria-controls="orbit-detail"
                  onClick={() => setMore((value) => !value)}
                >
                  {more ? "Fewer details" : "Stage details"}
                  <i aria-hidden="true" />
                </button>
                <p id="orbit-detail" className="orbit-detail" hidden={!more}>
                  {detail}
                </p>
              </>
            )}
          </div>
        </div>

        <div className="orbit-controls">
          <div className="orbit-nav">
            <span aria-hidden="true">
              {pad(shown + 1)} / {pad(n)}
            </span>
            <button className="orbit-arrow" type="button" aria-label="Previous stage" onClick={() => turn(-1)}>
              <i />
            </button>
            <button className="orbit-arrow is-next" type="button" aria-label="Next stage" onClick={() => turn(1)}>
              <i />
            </button>
          </div>
          <div className="orbit-progress" role="group" aria-label="Stages">
            {ids.map((stage, index) => (
              <button
                key={stage}
                ref={(el) => {
                  dotRefs.current[index] = el;
                }}
                type="button"
                className={index < shown ? "orbit-dot is-done" : "orbit-dot"}
                tabIndex={index === shown ? 0 : -1}
                aria-label={`Stage ${index + 1}: ${titleOf(stage)}`}
                aria-current={index === shown ? "step" : undefined}
                onClick={() => goTo(index)}
                onKeyDown={(event) => onDotKey(event, index)}
              />
            ))}
          </div>
        </div>
      </div>

      <p className="sr-only" aria-live="polite">
        Stage {shown + 1} of {n}, {title}.
      </p>

      {id === "sell" && (
        <div className="orbit-end">
          <p>Every pathway ends here: a named lot, a sample, and a price the grower agrees.</p>
          <div className="orbit-end-actions">
            <a className="btn btn-fill" href="#offer-title">
              See the three lots
            </a>
            <Link className="text-btn" to="/samples">
              Request a sample
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
