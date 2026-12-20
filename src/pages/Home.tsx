import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { lots, paths, stations, steps } from "../data/content";
import LotLedger from "../components/LotLedger";

const featuredIds = ["buleye-019", "cheri-011", "halo-021"];
const quoteWords = ["A", "cherry", "should", "arrive", "with", "its", "name", "intact"];
const pathStills = {
  gardens: { src: "/images/cluster.jpg", caption: "Cherry cluster" },
  stations: { src: "/images/cherry.jpg", caption: "Ripe cherry" },
  estates: { src: "/images/green.jpg", caption: "Green coffee" },
} as const;
const passingCherries = [
  { id: "left", x: 0.26, size: 44, spin: -12, restX: 0.78, restY: 0.16 },
  { id: "mid", x: 0.58, size: 32, spin: 8, restX: 0.9, restY: 0.48 },
  { id: "right", x: 0.74, size: 26, spin: 4, restX: 0.7, restY: 0.78 },
];

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const reelRef = useRef<HTMLElement>(null);
  const roastRef = useRef<HTMLDivElement>(null);
  const seamRef = useRef(50);
  const quoteRef = useRef<HTMLElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const waysRef = useRef<HTMLElement>(null);
  const spineRef = useRef<HTMLElement>(null);
  const [landed, setLanded] = useState(false);
  const [showCopy, setShowCopy] = useState(false);
  const [copyDone, setCopyDone] = useState(false);
  const [needsPlay, setNeedsPlay] = useState(false);
  const [quoteIn, setQuoteIn] = useState(false);
  const [way, setWay] = useState(0);
  const [station, setStation] = useState(0);
  const [move, setMove] = useState(0);

  useEffect(() => {
    document.title = "Andu Coffee — From the garden to the roaster";
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.pause();
      setShowCopy(true);
      setCopyDone(true);
      setLanded(true);
      return;
    }
    const onTime = () => {
      if (video.currentTime >= 0.35) setShowCopy(true);
      if (video.currentTime >= 5.15) setLanded(true);
    };
    video.addEventListener("timeupdate", onTime);
    video.play().catch(() => setNeedsPlay(true));
    return () => video.removeEventListener("timeupdate", onTime);
  }, []);

  useEffect(() => {
    const root = reelRef.current;
    if (!root) return;
    let frame = 0;
    let current = 0;
    const update = () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const scrollable = root.offsetHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, -root.getBoundingClientRect().top / scrollable)) : 0;
      root.style.setProperty("--turn", `${(-progress * 270).toFixed(2)}deg`);
      let best = 0;
      let bestDelta = 360;
      stations.forEach((_, index) => {
        let angle = index * 90 - progress * 270;
        angle = ((angle % 360) + 360) % 360;
        if (angle > 180) angle -= 360;
        const delta = Math.abs(angle);
        if (delta < bestDelta) {
          bestDelta = delta;
          best = index;
        }
      });
      if (best !== current) {
        current = best;
        setStation(best);
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const hero = heroRef.current;
    const quote = quoteRef.current;
    const drop = dropRef.current;
    const land = quote?.querySelector<HTMLElement>(".quote-land");
    const keeper = drop?.querySelector<HTMLElement>(".is-keeper");
    const bits = drop ? Array.from(drop.querySelectorAll<HTMLElement>(".is-pass")) : [];
    if (!hero || !quote || !drop || !land || !keeper) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setQuoteIn(true);
      return;
    }

    let frame = 0;
    let caught = false;
    const place = () => {
      const heroBox = hero.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -heroBox.top / (hero.offsetHeight || 1)));
      const ease = progress ** 1.15;
      if (progress > 0.2) setQuoteIn(true);

      const fontSize = parseFloat(getComputedStyle(land).fontSize) || 48;
      const size = fontSize * 0.62;
      const landBox = land.getBoundingClientRect();
      const endX = landBox.left + landBox.width * 0.68 - size / 2;
      const endY = landBox.top + landBox.height * 0.32 - size;
      const startX = heroBox.left + heroBox.width * 0.42 - size / 2;
      const startY = heroBox.bottom - size * 0.85;
      const x = startX + (endX - startX) * ease;
      const y = startY + (endY - startY) * ease;
      keeper.style.width = `${size}px`;
      keeper.style.opacity = progress < 0.04 ? "0" : "1";
      keeper.style.transform = `translate3d(${x}px, ${y}px, 0) rotate(${-16 * (1 - ease)}deg) scale(${1.08 - 0.08 * ease})`;

      if (!caught && ease > 0.94) {
        caught = true;
        quote.classList.add("is-settled");
      }

      const quoteBox = quote.getBoundingClientRect();
      bits.forEach((bit, index) => {
        const spec = passingCherries[index];
        const startX = heroBox.left + heroBox.width * spec.x;
        const startY = heroBox.bottom - spec.size * 0.4;
        const endX = quoteBox.left + quoteBox.width * spec.restX - spec.size / 2;
        const endY = quoteBox.top + quoteBox.height * spec.restY - spec.size / 2;
        bit.style.width = `${spec.size}px`;
        bit.style.opacity = progress < 0.04 ? "0" : "1";
        bit.style.transform = `translate3d(${startX + (endX - startX) * ease}px, ${startY + (endY - startY) * ease}px, 0) rotate(${spec.spin * (1 - ease)}deg)`;
      });
    };

    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    };
    place();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const root = waysRef.current;
    if (!root) return;
    const gates = Array.from(root.querySelectorAll<HTMLElement>(".ways-gate"));
    let frame = 0;
    let current = 0;
    const place = () => {
      const wide = window.matchMedia("(min-width: 900px)").matches;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduce) {
        gates.forEach((gate) => gate.style.setProperty("--open", "1"));
        return;
      }
      if (!wide) {
        const scrollable = root.offsetHeight - window.innerHeight;
        const progress = scrollable > 0 ? Math.min(1, Math.max(0, -root.getBoundingClientRect().top / scrollable)) : 0;
        const next = Math.min(gates.length - 1, Math.floor(progress * gates.length * 0.999));
        if (next !== current) {
          current = next;
          setWay(next);
        }
        return;
      }
      const scrollable = root.offsetHeight - window.innerHeight;
      const progress = scrollable > 0 ? Math.min(1, Math.max(0, -root.getBoundingClientRect().top / scrollable)) : 0;
      root.style.setProperty("--ways-p", progress.toFixed(3));
      const chapter = 1 / gates.length;
      const fade = 0.1;
      const opens = gates.map((_, index) => {
        const start = index * chapter;
        const end = start + chapter;
        if (progress <= start) return Math.max(0, 1 - (start - progress) / fade);
        if (progress >= end) return Math.max(0, 1 - (progress - end) / fade);
        return 1;
      });
      const weighted = opens.map((open) => open ** 2);
      const sum = weighted.reduce((total, value) => total + value, 0) || 1;
      weighted.forEach((value, index) => {
        root.style.setProperty(`--w${index}`, `${(0.16 + (value / sum) * 1.85).toFixed(3)}fr`);
        gates[index]?.style.setProperty("--open", opens[index].toFixed(3));
      });
      let next = current;
      weighted.forEach((value, index) => {
        if (index !== current && value > weighted[current] + 0.05) next = index;
      });
      if (next !== current) {
        current = next;
        setWay(next);
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    };
    place();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    const root = spineRef.current;
    if (!root) return;
    let frame = 0;
    let current = 0;
    const place = () => {
      const items = Array.from(root.querySelectorAll("li"));
      if (items.length === 0) return;
      const mid = window.innerHeight * 0.46;
      let best = 0;
      let bestDist = Number.POSITIVE_INFINITY;
      items.forEach((item, index) => {
        const box = item.getBoundingClientRect();
        const dist = Math.abs(box.top + box.height / 2 - mid);
        if (dist < bestDist) {
          bestDist = dist;
          best = index;
        }
      });
      if (best !== current) {
        current = best;
        setMove(best);
      }
    };
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(place);
    };
    place();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  function openMove(index: number) {
    const item = spineRef.current?.querySelectorAll("li")[index];
    if (!item) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    item.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  }

  function setSeam(next: number) {
    const stage = roastRef.current;
    if (!stage) return;
    const value = Math.min(82, Math.max(18, next));
    seamRef.current = value;
    stage.style.setProperty("--seam", `${value.toFixed(2)}%`);
    stage.querySelector(".roast-handle")?.setAttribute("aria-valuenow", String(Math.round(value)));
  }

  function seamFromPointer(clientX: number) {
    const stage = roastRef.current;
    if (!stage) return;
    const box = stage.getBoundingClientRect();
    if (box.width <= 0) return;
    setSeam(((clientX - box.left) / box.width) * 100);
  }

  function openStation(index: number) {
    const root = reelRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.style.setProperty("--turn", `${-index * 90}deg`);
      setStation(index);
      return;
    }
    const scrollable = root.offsetHeight - window.innerHeight;
    const top = window.scrollY + root.getBoundingClientRect().top;
    const last = Math.max(1, stations.length - 1);
    window.scrollTo({ top: top + scrollable * (index / last), behavior: "smooth" });
  }

  function openWay(index: number) {
    const root = waysRef.current;
    if (!root) return;
    const wide = window.matchMedia("(min-width: 900px)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!wide) {
      if (reduce) {
        setWay(index);
        return;
      }
      const scrollable = root.offsetHeight - window.innerHeight;
      const top = window.scrollY + root.getBoundingClientRect().top;
      window.scrollTo({ top: top + scrollable * ((index + 0.5) / paths.length), behavior: "smooth" });
      return;
    }
    if (reduce) return;
    const scrollable = root.offsetHeight - window.innerHeight;
    const top = window.scrollY + root.getBoundingClientRect().top;
    window.scrollTo({ top: top + scrollable * ((index + 0.5) / paths.length), behavior: "smooth" });
  }

  function replay() {
    const video = videoRef.current;
    if (!video) return;
    setLanded(false);
    setShowCopy(false);
    setCopyDone(false);
    setNeedsPlay(false);
    video.currentTime = 0;
    video.play().catch(() => setNeedsPlay(true));
  }

  function finish() {
    const video = videoRef.current;
    if (!video) return;
    video.pause();
    if (Number.isFinite(video.duration)) video.currentTime = Math.max(0, video.duration - 0.05);
    setShowCopy(true);
    setCopyDone(true);
    setLanded(true);
  }

  const featured = featuredIds
    .map((id) => lots.find((lot) => lot.id === id))
    .filter((lot): lot is (typeof lots)[number] => Boolean(lot));

  return (
    <div className="page">
      <section ref={heroRef} className="hero-film" data-motion="still">
        <video
          ref={videoRef}
          className="hero-video"
          src="/video/hero.mp4"
          poster="/video/poster.jpg"
          muted
          playsInline
          preload="auto"
          aria-label="A sunbird flies in and lands on a coffee branch among ripe red cherries."
          onEnded={() => setLanded(true)}
        />
        <div className="hero-shade" />
        <div className={`hero-copy${showCopy ? " is-in" : ""}${copyDone ? " is-done" : ""}`}>
          <p className="kicker">The landing · Ethiopia</p>
          <h1>Andu</h1>
          <p className="deck">The bird settles. The cherry stays named. From this branch to the roaster.</p>
          <div className="hero-actions">
            <Link className="btn" to="/lots">
              Open the offer sheet
            </Link>
            <button className="text-btn" type="button" onClick={replay}>
              Play the flight again
            </button>
          </div>
        </div>
        {!landed ? (
          <button className="skip-flight" type="button" onClick={needsPlay ? replay : finish}>
            {needsPlay ? "Play the flight" : "Skip to the landing"}
          </button>
        ) : null}
      </section>

      <div ref={dropRef} className="hero-drop" aria-hidden="true">
        <img className="is-keeper" src="/motion/cherry-mark.png" alt="" />
        {passingCherries.map((cherry) => (
          <img key={cherry.id} className="is-pass" src="/motion/cherry-mark.png" alt="" />
        ))}
      </div>

      <section ref={quoteRef} className={quoteIn ? "scene quote-scene is-in" : "scene quote-scene"}>
        <h2>
          {quoteWords.map((word, index) => (
            <span key={word} className="quote-word" style={{ animationDelay: `${index * 0.08}s` }}>
              {word === "intact" ? (
                <span className="quote-land">
                  {word}.
                  <img className="quote-cherry" src="/motion/cherry-mark.png" alt="" />
                </span>
              ) : (
                word
              )}
            </span>
          ))}
        </h2>
        <p className="deck">Not as a blend of a dozen hands. Red on the branch. Named in the sack.</p>
      </section>

      <section ref={waysRef} className="ways" aria-labelledby="ways-title">
        <div className="ways-pin">
          <header className="ways-top">
            <div>
              <p className="kicker">Three beginnings</p>
              <h2 id="ways-title">How a lot is born.</h2>
            </div>
            <div className="ways-jump" role="group" aria-label="Choose a beginning">
              {paths.map((path, index) => (
                <button key={path.id} type="button" aria-pressed={way === index} onClick={() => openWay(index)}>
                  <span>{path.num}</span>
                  {path.title}
                </button>
              ))}
            </div>
            <i className="ways-rule" aria-hidden="true" />
          </header>
          <div className="ways-gates">
            {paths.map((path, index) => {
              const still = pathStills[path.id];
              return (
                <article key={path.id} className={way === index ? "ways-gate is-open" : "ways-gate"}>
                  <img src={still.src} alt="" />
                  <div className="ways-veil" />
                  <p className="ways-ghost" aria-hidden="true">
                    {path.num}
                  </p>
                  <button
                    type="button"
                    className="ways-spine"
                    tabIndex={-1}
                    aria-hidden="true"
                    onClick={() => openWay(index)}
                  >
                    <span className="ways-spine-num">{path.num}</span>
                    <span className="ways-spine-name">{path.title}</span>
                  </button>
                  <div className="ways-gate-copy">
                    <p className="ways-caption">{still.caption}</p>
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
        </div>
      </section>

      <section className="reel-pin" ref={reelRef} aria-labelledby="reel-title">
        <div className="reel-sticky">
          <p className="reel-label" id="reel-title">
            Four stations, east of the Rift
          </p>
          <div className="reel-stage">
            <div className="reel-world">
              <div className="reel-orbit" aria-hidden="true" />
              {stations.map((place, index) => (
                <button
                  key={place.id}
                  type="button"
                  className={station === index ? "reel-seat is-front" : "reel-seat"}
                  style={{ ["--i" as string]: index }}
                  aria-pressed={station === index}
                  onClick={() => openStation(index)}
                >
                  <span className="reel-face">
                    <span>{place.num}</span>
                    <span className="reel-name">{place.name}</span>
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="reel-hub">
            <p className="kicker">
              {stations[station].zone === stations[station].region
                ? stations[station].region
                : `${stations[station].region} · ${stations[station].zone}`}
            </p>
            <p className="reel-sensory">{stations[station].sensory}</p>
            <p className="reel-process">
              {stations[station].process} · {stations[station].altitude}
            </p>
            <Link className="text-btn" to={`/origins#${stations[station].id}`}>
              Enter {stations[station].name}
            </Link>
          </div>
        </div>
      </section>

      <section className="roast-scene" aria-labelledby="roast-title">
        <div
          className="roast-stage"
          ref={roastRef}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            if ((event.target as HTMLElement).closest(".roast-handle")) return;
            seamFromPointer(event.clientX);
          }}
        >
          <figure className="roast-skin is-cherry">
            <img src="/motion/cherry-field.jpg" alt="A pile of ripe unpeeled red and yellow coffee cherries" />
            <figcaption>
              <span>01</span>
              Unpeeled
              <span className="roast-where"> · on the branch</span>
            </figcaption>
          </figure>
          <figure className="roast-skin is-fire">
            <img src="/motion/roast-field.jpg" alt="A pile of dark roasted coffee beans" />
            <figcaption>
              <span>02</span>
              Roasted
              <span className="roast-where"> · after the fire</span>
            </figcaption>
          </figure>
          <div className="roast-scrim" aria-hidden="true" />
          <i className="roast-line" aria-hidden="true" />
          <div className="roast-copy">
            <p className="kicker">Two skins</p>
            <h2 id="roast-title">
              Red on the tree.
              <span> Dark after the fire.</span>
            </h2>
            <p className="deck">
              The unpeeled cherry is the harvest. The roasted bean is what the roaster will chase. Andu
              lives between them — drying, milling, cupping — and ships the green that connects the two.
            </p>
          </div>
          <button
            type="button"
            className="roast-handle"
            role="slider"
            aria-label="Pull the line between the cherry and the roast"
            aria-orientation="horizontal"
            aria-valuemin={18}
            aria-valuemax={82}
            aria-valuenow={50}
            onPointerDown={(event) => {
              if (event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
              seamFromPointer(event.clientX);
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowLeft") {
                event.preventDefault();
                setSeam(seamRef.current - 6);
              }
              if (event.key === "ArrowRight") {
                event.preventDefault();
                setSeam(seamRef.current + 6);
              }
            }}
          />
        </div>
      </section>

      <section className="share-scene" aria-labelledby="share-title">
        <div className="share-split">
          <div className="share-garden">
            <p className="giant" aria-hidden="true">
              88<span>%</span>
            </p>
            <div className="share-copy">
              <p className="kicker">The Garden Return</p>
              <h2 id="share-title">As much as 88% returns to the garden.</h2>
              <div className="share-meter" aria-hidden="true">
                <i />
              </div>
              <p className="deck">
                Andu keeps a transparent share for the sample, the grade, and the export. Nothing is final
                until the grower agrees the price.
              </p>
              <Link className="text-btn" to="/partners">
                The partnership
              </Link>
            </div>
          </div>
          <aside className="share-held" aria-label="Andu's share">
            <p>Andu's share</p>
            <ul>
              <li>Sample</li>
              <li>Grade</li>
              <li>Export</li>
            </ul>
          </aside>
        </div>
      </section>

      <section className="spine" ref={spineRef} aria-labelledby="spine-title">
        <div className="spine-head">
          <p className="kicker">Cherry to sack</p>
          <h2 id="spine-title">Eight moves. One line.</h2>
        </div>
        <ol>
          {steps.map((step, index) => (
            <li key={step.id} className={move === index ? "is-here" : undefined}>
              <button
                type="button"
                onClick={() => openMove(index)}
                aria-current={move === index ? "step" : undefined}
              >
                <span className="move-num">0{index + 1}</span>
                <span className="move-copy">
                  <h3>{step.title}</h3>
                  <p>{step.text}</p>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </section>

      <section className="scene offer-scene" aria-labelledby="offer-title">
        <div className="scene-head">
          <div>
            <p className="kicker">Offer sheet · 2026/27</p>
            <h2 id="offer-title">Ready to cup.</h2>
          </div>
          <Link className="text-btn" to="/lots">
            All lots
          </Link>
        </div>
        <LotLedger lots={featured} layout="sheet" />
      </section>

      <section className="invite" aria-labelledby="invite-title">
        <div className="invite-copy">
          <p className="kicker">For roasters</p>
          <h2 id="invite-title">Tell us the lot.</h2>
          <p className="deck">Samples leave from the lab in Addis Ababa. New crop is on the beds.</p>
          <Link className="btn" to="/samples">
            Request a sample
          </Link>
        </div>
        <figure className="invite-plate">
          <img src="/motion/cherry-field.jpg" alt="" />
        </figure>
      </section>
    </div>
  );
}
