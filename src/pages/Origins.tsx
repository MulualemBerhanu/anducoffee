import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { stations } from "../data/content";

const FLOOR = 1980;
const CEIL = 2140;

function meters(altitude: string) {
  return Number(altitude.replace(/[^\d]/g, ""));
}

function altitudePercent(altitude: string) {
  return ((meters(altitude) - FLOOR) / (CEIL - FLOOR)) * 100;
}

export default function Origins() {
  const listRef = useRef<HTMLDivElement>(null);
  const [here, setHere] = useState(0);
  const active = stations[here];

  useEffect(() => {
    document.title = "Origins — Teke Coffee";
  }, []);

  useEffect(() => {
    const root = listRef.current;
    if (!root) return;
    let frame = 0;
    let current = 0;
    const place = () => {
      const items = Array.from(root.querySelectorAll("article"));
      if (items.length === 0) return;
      const mark = window.innerHeight * 0.46;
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

  function openStation(index: number) {
    const item = listRef.current?.querySelectorAll("article")[index];
    if (!item) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    item.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "center" });
  }

  function moveStation(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const next = event.key === "ArrowDown" ? Math.min(stations.length - 1, index + 1) : Math.max(0, index - 1);
    openStation(next);
    const buttons = event.currentTarget.parentElement?.querySelectorAll("button");
    buttons?.[next]?.focus();
  }

  return (
    <div className="page tone-forest">
      <section className="stage" aria-labelledby="origins-title">
        <div className="stage-copy">
          <p className="kicker">Farms and stations</p>
          <h1 id="origins-title">Location first. Then the mill.</h1>
          <p className="deck">
            Four stations, by ownership and partnership, east of the Rift. Cherries are washed, honeyed,
            dried as naturals, or held for a small experiment. The beds in the photograph are a picture
            of the work, not a portrait of one hill.
          </p>
        </div>
        <figure className="stage-plate">
          <img src="/images/drying-beds.jpg" alt="" />
          <figcaption>Raised beds · generated for Teke</figcaption>
        </figure>
      </section>

      <section className="altimeter" aria-labelledby="staff-title">
        <aside className="staff-col">
          <h2 id="staff-title" className="vh">
            Four stations by altitude
          </h2>
          <p className="kicker">By altitude</p>
          <div
            className="staff"
            style={{ "--bead": `${altitudePercent(active.altitude)}%` } as CSSProperties}
          >
            <span className="staff-line" aria-hidden="true" />
            <span className="staff-bead" aria-hidden="true" />
            {stations.map((station, index) => (
              <button
                key={station.id}
                type="button"
                aria-current={index === here ? "true" : undefined}
                style={{ bottom: `${altitudePercent(station.altitude)}%` }}
                onClick={() => openStation(index)}
                onKeyDown={(event) => moveStation(event, index)}
              >
                <span className="staff-alt">{station.altitude}</span>
                <span className="staff-name">{station.name}</span>
              </button>
            ))}
          </div>
        </aside>

        <div className="station-list" ref={listRef}>
          {stations.map((station, index) => (
            <article
              key={station.id}
              id={station.id}
              className={index === here ? "station-pass is-here" : "station-pass"}
            >
              <div>
                <p className="kicker">
                  {station.num} · {station.zone === station.region ? station.region : `${station.region} · ${station.zone}`}
                </p>
                <h2>{station.name}</h2>
                <p className="station-sensory">{station.sensory}</p>
              </div>
              <div className="station-pass-body">
                <dl className="facts">
                  <div>
                    <dt>Altitude</dt>
                    <dd>{station.altitude}</dd>
                  </div>
                  <div>
                    <dt>Process</dt>
                    <dd>{station.process}</dd>
                  </div>
                </dl>
                <p>{station.text}</p>
                <Link className="text-btn" to={`/lots?region=${encodeURIComponent(station.region)}`}>
                  Lots from {station.region}
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
