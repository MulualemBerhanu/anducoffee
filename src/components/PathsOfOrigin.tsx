import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { Link } from "react-router-dom";
import { paths } from "../data/content";
import Contours from "./Contours";

const frames = {
  gardens: {
    src: "/images/paths/gardens.webp?v=2",
    srcSet: "/images/paths/gardens.webp?v=2 316w, /images/paths/gardens-720.webp?v=2 480w",
    width: 316,
    height: 394,
    alt: "An Ethiopian grower harvesting ripe red coffee cherries into a woven basket.",
    caption: "The identity of one grower.",
  },
  stations: {
    src: "/images/paths/stations.webp?v=2",
    srcSet: "/images/paths/stations.webp?v=2 319w, /images/paths/stations-640.webp?v=2 480w",
    width: 319,
    height: 394,
    alt: "Raised drying beds of coffee cherries in the Ethiopian highlands.",
    caption: "The work of neighboring growers.",
  },
  estates: {
    src: "/images/paths/estates.webp?v=2",
    srcSet: "/images/paths/estates.webp?v=2 316w, /images/paths/estates-640.webp?v=2 480w",
    width: 316,
    height: 394,
    alt: "Terraced highland coffee gardens under morning light.",
    caption: "Cultivated for the future.",
  },
} as const;

export default function PathsOfOrigin() {
  const sectionRef = useRef<HTMLElement>(null);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const [way, setWay] = useState(0);
  const [entered, setEntered] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setEntered(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setEntered(true);
        observer.disconnect();
      },
      { threshold: 0.22 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  function move(next: number) {
    const index = (next + paths.length) % paths.length;
    setWay(index);
    tabs.current[index]?.focus();
  }

  function onKey(event: ReactKeyboardEvent<HTMLDivElement>) {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      move(way + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      move(way - 1);
    } else if (event.key === "Home") {
      event.preventDefault();
      move(0);
    } else if (event.key === "End") {
      event.preventDefault();
      move(paths.length - 1);
    }
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    swipe.current = { x: event.clientX, y: event.clientY };
  }

  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < 56 || Math.abs(dx) < Math.abs(dy) * 1.2) return;
    swiped.current = true;
    move(way + (dx < 0 ? 1 : -1));
  }

  function choose(index: number) {
    if (swiped.current) {
      swiped.current = false;
      return;
    }
    setWay(index);
  }

  return (
    <section
      ref={sectionRef}
      className={entered ? "origin-paths tone-forest seam-coffee is-in" : "origin-paths tone-forest seam-coffee"}
      aria-labelledby="ways-title"
    >
      <Contours variant="field" />
      <header className="origin-intro">
        <p className="kicker">Three beginnings</p>
        <h2 id="ways-title">How a lot is born.</h2>
        <p className="origin-sub">Three paths. One commitment to origin.</p>
      </header>

      <div
        className="origin-panels"
        role="tablist"
        aria-label="The three paths of origin"
        onKeyDown={onKey}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          swipe.current = null;
        }}
      >
        {paths.map((path, index) => {
          const frame = frames[path.id];
          const open = way === index;
          return (
            <article key={path.id} className={open ? "origin-panel is-open" : "origin-panel"}>
              <img
                src={frame.src}
                srcSet={frame.srcSet}
                sizes="(max-width: 899px) 100vw, 55vw"
                width={frame.width}
                height={frame.height}
                alt={frame.alt}
                loading="lazy"
                decoding="async"
              />
              <div className="origin-light" aria-hidden="true" />
              <button
                ref={(node) => {
                  tabs.current[index] = node;
                }}
                type="button"
                role="tab"
                id={`path-tab-${path.id}`}
                className="origin-tab"
                aria-selected={open}
                aria-controls={`path-panel-${path.id}`}
                tabIndex={open ? 0 : -1}
                onClick={() => choose(index)}
              >
                <span className="origin-tab-num">{path.num}</span>
                <span className="origin-tab-name">{path.title}</span>
              </button>
              <div
                role="tabpanel"
                id={`path-panel-${path.id}`}
                aria-labelledby={`path-tab-${path.id}`}
                className="path-copy"
                inert={open ? undefined : true}
              >
                <p className="origin-caption">
                  <span>{path.num}</span>
                  {frame.caption}
                </p>
                <h3>{path.title}</h3>
                <p className="way-kicker">{path.kicker}</p>
                <p className="deck">{path.text}</p>
                <Link className="text-btn" to={path.href}>
                  {path.link}
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
