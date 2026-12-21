import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { paths, practices, standards, storySections } from "../data/content";

export default function Story() {
  const listRef = useRef<HTMLDivElement>(null);
  const [path, setPath] = useState(0);
  const [here, setHere] = useState(0);
  const [practice, setPractice] = useState(0);
  const chosen = paths[path];

  useEffect(() => {
    document.title = "Story — Teke Coffee";
  }, []);

  useEffect(() => {
    const root = listRef.current;
    if (!root) return;
    let frame = 0;
    let current = 0;
    const place = () => {
      const items = Array.from(root.querySelectorAll<HTMLElement>("[data-chapter]"));
      if (items.length === 0) return;
      const mark = window.innerHeight * 0.42;
      let best = 0;
      let bestDist = Number.POSITIVE_INFINITY;
      items.forEach((item, index) => {
        const box = item.getBoundingClientRect();
        const dist = Math.abs(box.top + box.height / 2 - mark);
        if (dist < bestDist) {
          bestDist = dist;
          best = index;
        }
      });
      if (best !== current) {
        current = best;
        setHere(best);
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

  function showChapter(index: number) {
    const item = listRef.current?.querySelectorAll<HTMLElement>("[data-chapter]")[index];
    if (!item) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    item.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  }

  function movePath(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    const key = event.key;
    if (key !== "ArrowDown" && key !== "ArrowUp" && key !== "ArrowRight" && key !== "ArrowLeft") return;
    event.preventDefault();
    const delta = key === "ArrowDown" || key === "ArrowRight" ? 1 : -1;
    const next = (index + delta + paths.length) % paths.length;
    setPath(next);
    const buttons = event.currentTarget.parentElement?.querySelectorAll("button");
    buttons?.[next]?.focus();
  }

  return (
    <div className="page tone-ivory">
      <section className="stage" aria-labelledby="story-title">
        <div className="stage-copy">
          <p className="kicker">The house</p>
          <h1 id="story-title">Coffee, kept in one line of sight.</h1>
          <p className="deck">
            Teke is a producer of Ethiopian green coffee. We cup in Addis Ababa and work the harvest
            east of the Rift, where coffee still grows in the shade of a family plot.
          </p>
        </div>
        <figure className="stage-plate">
          <img src="/images/shade-garden.jpg" alt="" />
          <figcaption>Shade garden · generated for Teke</figcaption>
        </figure>
      </section>

      <section className="path-band" aria-labelledby="sources-title">
        <div className="source-band-head">
          <p className="kicker">Three ways a lot begins</p>
          <h2 id="sources-title">Gardens, stations, estates.</h2>
        </div>
        <div className="path-deck">
          <div className="path-list" role="tablist" aria-label="Three ways a lot begins">
            {paths.map((item, index) => (
              <button
                key={item.id}
                id={`path-tab-${item.id}`}
                type="button"
                role="tab"
                aria-selected={index === path}
                aria-controls="path-panel"
                tabIndex={index === path ? 0 : -1}
                onClick={() => setPath(index)}
                onKeyDown={(event) => movePath(event, index)}
              >
                <span>{item.num}</span>
                <strong>{item.title}</strong>
              </button>
            ))}
          </div>
          <div
            className="path-panel"
            id="path-panel"
            role="tabpanel"
            aria-labelledby={`path-tab-${chosen.id}`}
          >
            <p className="path-ghost" aria-hidden="true">
              {chosen.num}
            </p>
            <p className="kicker">{chosen.kicker}</p>
            <h3>{chosen.title}</h3>
            <p>{chosen.text}</p>
            <Link className="text-btn" to={chosen.href}>
              {chosen.link}
            </Link>
          </div>
        </div>
      </section>

      <section className="folio" aria-labelledby="folio-title">
        <h2 id="folio-title" className="vh">
          Five chapters
        </h2>
        <aside className="folio-rail">
          <p className="folio-num" key={here} aria-hidden="true">
            0{here + 1}
          </p>
          <p className="kicker">The reading</p>
          <div className="folio-ticks" role="tablist" aria-label="Chapters">
            {storySections.map((section, index) => (
              <button
                key={section.id}
                type="button"
                aria-current={index === here ? "true" : undefined}
                onClick={() => showChapter(index)}
              >
                <span>0{index + 1}</span>
                {section.heading}
              </button>
            ))}
          </div>
        </aside>
        <div className="chapter-list" ref={listRef}>
          {storySections.map((section, index) => (
            <section
              key={section.id}
              data-chapter=""
              className={index === here ? "chapter is-here" : "chapter"}
              aria-labelledby={`${section.id}-title`}
            >
              <p className="chapter-index">0{index + 1}</p>
              <div>
                <h2 id={`${section.id}-title`}>{section.heading}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </section>
          ))}
        </div>
      </section>

      <section aria-labelledby="practice-title">
        <div className="source-band-head">
          <p className="kicker">The practice</p>
          <h2 id="practice-title">How the gardens are kept.</h2>
        </div>
        <div className="practice">
        {practices.map((item, index) => {
          const open = index === practice;
          return (
            <article key={item.title} className={open ? "is-open" : undefined}>
              <h3>
                <button
                  type="button"
                  aria-pressed={open}
                  aria-controls={`practice-${index}`}
                  onClick={() => setPractice(index)}
                >
                  {item.title}
                </button>
              </h3>
              <p id={`practice-${index}`}>{item.text}</p>
            </article>
          );
        })}
        </div>
      </section>

      <section aria-labelledby="standards-title">
        <div className="source-band-head">
          <p className="kicker">Every lot</p>
          <h2 id="standards-title">Three standards.</h2>
        </div>
        <div className="standards">
        {standards.map((standard, index) => (
          <article key={standard.title}>
            <p className="chapter-index">0{index + 1}</p>
            <h3>{standard.title}</h3>
            <p>{standard.text}</p>
          </article>
        ))}
        </div>
      </section>
    </div>
  );
}
