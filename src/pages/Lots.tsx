import { useEffect, useMemo, useState, type KeyboardEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { lots, processes, regions, type Process, type Region } from "../data/content";
import LotLedger from "../components/LotLedger";

export default function Lots() {
  const [params, setParams] = useSearchParams();
  const initialRegion = params.get("region");
  const [region, setRegion] = useState<Region | "All">(
    regions.includes(initialRegion as Region) ? (initialRegion as Region) : "All",
  );
  const [process, setProcess] = useState<Process | "All">("All");
  const [picked, setPicked] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Lots — Teke Coffee";
  }, []);

  useEffect(() => {
    const next = params.get("region");
    if (regions.includes(next as Region)) setRegion(next as Region);
  }, [params]);

  const visible = useMemo(
    () =>
      lots.filter((lot) => (region === "All" || lot.region === region) && (process === "All" || lot.process === process)),
    [region, process],
  );

  function chooseRegion(next: Region | "All") {
    setRegion(next);
    const updated = new URLSearchParams(params);
    if (next === "All") updated.delete("region");
    else updated.set("region", next);
    setParams(updated, { replace: true });
  }

  const filtered = region !== "All" || process !== "All";
  const placed = [...visible].sort((a, b) => a.score - b.score);
  const focus = placed.find((lot) => lot.id === picked) ?? placed[0];
  const low = placed[0]?.score ?? 0;
  const high = placed[placed.length - 1]?.score ?? 0;
  const span = high - low;

  useEffect(() => {
    setPicked((current) => (visible.some((lot) => lot.id === current) ? current : (visible[0]?.id ?? null)));
  }, [visible]);

  function markLeft(score: number) {
    if (placed.length < 2 || span === 0) return 50;
    return 8 + ((score - low) / span) * 84;
  }

  function moveMark(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next = event.key === "ArrowRight" ? Math.min(placed.length - 1, index + 1) : Math.max(0, index - 1);
    setPicked(placed[next].id);
    const buttons = event.currentTarget.parentElement?.querySelectorAll("button");
    buttons?.[next]?.focus();
  }

  return (
    <div className="page tone-ivory">
      <section className="stage" aria-labelledby="lots-title">
        <div className="stage-copy">
          <p className="kicker">Offer sheet · harvest 2026/27</p>
          <h1 id="lots-title">The lots.</h1>
          <p className="deck">
            Green coffee for buyers. Scores are cupped in Addis on the SCA protocol. Open a row for the
            cup, then request the sample.
          </p>
        </div>
        <figure className="stage-plate">
          <img src="/images/cupping-lab.jpg" alt="" />
          <figcaption>Cupping table · generated for Teke</figcaption>
        </figure>
      </section>

      <section aria-labelledby="filter-title">
        <h2 id="filter-title" className="vh">
          Filter the offer sheet
        </h2>
        <div className="filters">
          <div>
            <p className="kicker">Region</p>
            <div className="chips" role="group" aria-label="Filter by region">
              <button type="button" className="chip" aria-pressed={region === "All"} onClick={() => chooseRegion("All")}>
                All
              </button>
              {regions.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="chip"
                  aria-pressed={region === item}
                  onClick={() => chooseRegion(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          <div>
            <p className="kicker">Process</p>
            <div className="chips" role="group" aria-label="Filter by process">
              <button type="button" className="chip" aria-pressed={process === "All"} onClick={() => setProcess("All")}>
                All
              </button>
              {processes.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="chip"
                  aria-pressed={process === item}
                  onClick={() => setProcess(item)}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
        </div>
        {focus ? (
          <div className="axis" aria-labelledby="axis-title">
            <p className="kicker" id="axis-title">
              Cupping axis
            </p>
            <div className="axis-scale" aria-hidden="true">
              <span>{low.toFixed(2)}</span>
              <span>{high.toFixed(2)}</span>
            </div>
            <div className="axis-rule" role="group" aria-label="Lots by cupping score">
              {placed.map((lot, index) => {
                const left = markLeft(lot.score);
                const edge = left < 16 ? "is-start" : left > 84 ? "is-end" : "";
                const pressed = lot.id === focus.id;
                return (
                  <button
                    key={lot.id}
                    type="button"
                    className={edge ? `axis-mark ${edge}` : "axis-mark"}
                    aria-pressed={pressed}
                    aria-controls="axis-cup"
                    style={{ left: `${left}%` }}
                    onClick={() => setPicked(lot.id)}
                    onKeyDown={(event) => moveMark(event, index)}
                  >
                    <span className="vh">
                      {lot.name}, {lot.score.toFixed(2)}
                    </span>
                    {pressed ? <span className="axis-mark-name">{lot.name}</span> : null}
                  </button>
                );
              })}
            </div>
            <div className="axis-cup" id="axis-cup">
              <p className="axis-score">
                <span className="vh">Cupping score </span>
                {focus.score.toFixed(2)}
              </p>
              <div>
                <p className="kicker">
                  {focus.code} · {focus.region} · {focus.process}
                </p>
                <h2>{focus.name}</h2>
                <p className="axis-notes">{focus.notes.join(" · ")}</p>
                <p>{focus.profile}</p>
                <Link className="text-btn" to={`/samples?lot=${focus.id}`}>
                  Request {focus.name}
                </Link>
              </div>
            </div>
          </div>
        ) : null}
        <p className="fine count" aria-live="polite">
          {visible.length} {visible.length === 1 ? "lot" : "lots"}
          {filtered ? (
            <>
              {" "}
              ·{" "}
              <button
                type="button"
                className="text-btn"
                onClick={() => {
                  chooseRegion("All");
                  setProcess("All");
                }}
              >
                Clear filters
              </button>
            </>
          ) : null}
        </p>
        <LotLedger lots={visible} activeId={focus?.id} onActivate={setPicked} />
      </section>
    </div>
  );
}
