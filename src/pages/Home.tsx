import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { lots, paths } from "../data/content";
import Contours from "../components/Contours";
import Journey from "../components/Journey";
import LotLedger from "../components/LotLedger";
import OriginMap from "../components/OriginMap";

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
  const roastRef = useRef<HTMLDivElement>(null);
  const seamRef = useRef(50);
  const quoteRef = useRef<HTMLElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);
  const waysRef = useRef<HTMLElement>(null);
  const [quoteIn, setQuoteIn] = useState(false);
  const [way, setWay] = useState(0);
  const [still, setStill] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    document.title = "Teke Coffee — Green from the garden";
    const video = videoRef.current;
    if (!video) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      video.pause();
      setStill(true);
      return;
    }
    video.play().catch(() => setStill(true));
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

  const featured = featuredIds
    .map((id) => lots.find((lot) => lot.id === id))
    .filter((lot): lot is (typeof lots)[number] => Boolean(lot));

  return (
    <div className="page">
      <section ref={heroRef} className="hero-film" data-motion="still">
        {still ? (
          <img
            className="hero-video"
            src="/images/hero-origin.jpg"
            alt="A ripe red coffee cherry on the branch, with the left of the frame left dark."
          />
        ) : (
          <video
            ref={videoRef}
            className="hero-video"
            src="/video/origin.mp4?v=origin1"
            poster="/images/hero-origin.jpg"
            muted
            playsInline
            preload="auto"
            aria-label="A ripe coffee cherry is picked by hand, then the picture cuts to green coffee settling in a jute sack."
          />
        )}
        <div className="hero-sun" aria-hidden="true" />
        <div className="hero-mist" aria-hidden="true" />
        <div className="hero-shade" />
        <div className="hero-copy is-done">
          <p className="origin-mark">
            <span lang="am">ኢትዮጵያ</span>
            <i aria-hidden="true" />
            <span lang="en">Ethiopia</span>
          </p>
          <h1>Teke Coffee</h1>
          <p className="hero-line">Rooted in Ethiopia. Defined by origin.</p>
          <p className="deck">Ethiopian specialty green coffee for roasters and importers worldwide.</p>
          <div className="hero-actions">
            <Link className="btn" to="/lots">
              Open the offer sheet
            </Link>
            <Link className="btn btn-fill" to="/samples">
              Request a sample
            </Link>
          </div>
        </div>
        <a className="hero-scroll" href="#named-cherry">
          <span>Scroll</span>
          <span className="hero-scroll-well" aria-hidden="true">
            <i />
          </span>
        </a>
      </section>

      <div ref={dropRef} className="hero-drop" aria-hidden="true">
        <img className="is-keeper" src="/motion/cherry-mark.png" alt="" />
        {passingCherries.map((cherry) => (
          <img key={cherry.id} className="is-pass" src="/motion/cherry-mark.png" alt="" />
        ))}
      </div>

      <section id="named-cherry" ref={quoteRef} className={quoteIn ? "scene quote-scene tone-coffee seam-midnight is-in" : "scene quote-scene tone-coffee seam-midnight"}>
        <Contours />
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

      <section ref={waysRef} className="ways tone-forest seam-coffee" aria-labelledby="ways-title">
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

      <OriginMap />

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
            <img src="/images/green.jpg" alt="A pile of green coffee" />
            <figcaption>
              <span>02</span>
              Green
              <span className="roast-where"> · in the sack</span>
            </figcaption>
          </figure>
          <div className="roast-scrim" aria-hidden="true" />
          <i className="roast-line" aria-hidden="true" />
          <div className="roast-copy">
            <p className="kicker">Two skins</p>
            <h2 id="roast-title">
              Red on the tree.
              <span> Green in the sack.</span>
            </h2>
            <p className="deck">
              The cherry is the harvest. Teke dries, mills, and cups the green. The sack is green coffee.
            </p>
          </div>
          <button
            type="button"
            className="roast-handle"
            role="slider"
            aria-label="Pull the line between the cherry and the green"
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

      <section className="share-scene tone-ivory seam-midnight" aria-labelledby="share-title">
        <div className="share-split">
          <div className="share-garden">
            <p className="giant" aria-hidden="true">
              88<span>%</span>
            </p>
            <div className="share-copy">
              <p className="kicker">The Garden Return</p>
              <h2 id="share-title">As much as 88% returns to the garden.</h2>
              <div
                className="share-meter"
                role="img"
                aria-label="As much as 88 percent of the price can return to the garden. Teke's share covers the sample and the grade. The price is agreed with the grower. It is not a guaranteed rate."
              >
                <span className="share-fill" />
                <span className="share-rest" />
              </div>
              <p className="share-legend">
                <span>Garden, as much as 88%</span>
                <span>Teke's share</span>
              </p>
              <p className="deck">
                Teke keeps a transparent share for the sample and the grade. Nothing is final until the
                grower agrees the price.
              </p>
              <Link className="text-btn" to="/partners">
                The partnership
              </Link>
            </div>
          </div>
          <aside className="share-held" aria-label="Teke's share">
            <p>Teke's share</p>
            <ul>
              <li>Sample</li>
              <li>Grade</li>
            </ul>
          </aside>
        </div>
      </section>

      <Journey />

      <section className="scene offer-scene tone-ivory seam-coffee" aria-labelledby="offer-title">
        <div className="scene-head">
          <div>
            <p className="kicker">Offer sheet · harvest 2026/27</p>
            <h2 id="offer-title">Three lots, ready to cup.</h2>
            <p className="deck">
              Buleye, Cheri, and Halo. Scores are from the Addis lab. Open a row for the cup, then request
              that lot.
            </p>
          </div>
          <div className="offer-actions">
            <Link className="btn btn-fill" to="/samples">
              Request a sample
            </Link>
            <Link className="text-btn" to="/lots">
              All lots
            </Link>
          </div>
        </div>
        <LotLedger lots={featured} layout="sheet" />
      </section>

      <section className="invite tone-forest seam-ivory" aria-labelledby="invite-title">
        <div className="invite-copy">
          <p className="kicker">For buyers</p>
          <h2 id="invite-title">Request a sample.</h2>
          <p className="deck">
            Samples leave from the lab in Addis Ababa. Name Buleye, Cheri, Halo, or any lot on the sheet.
          </p>
          <div className="invite-actions">
            <Link className="btn btn-fill" to="/samples">
              Request a sample
            </Link>
            <Link className="text-btn" to="/lots">
              Open the offer sheet
            </Link>
          </div>
        </div>
        <figure className="invite-plate">
          <img src="/motion/cherry-field.jpg" alt="" />
        </figure>
      </section>
    </div>
  );
}
