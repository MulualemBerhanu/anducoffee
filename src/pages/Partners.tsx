import { useEffect, useState, type KeyboardEvent } from "react";
import { Link } from "react-router-dom";
import { gardens, principles, stations, type Lot } from "../data/content";

function addressOf(garden: Lot) {
  const station = stations.find((item) => item.name === garden.station);
  const place = garden.place.split(",")[0]?.trim() || garden.place;
  return [
    { label: "Region", value: garden.region },
    { label: "Zone", value: station?.zone ?? garden.region },
    { label: "Place", value: place },
    { label: "Garden", value: garden.name },
    { label: "Cup", value: garden.score.toFixed(2) },
  ];
}

export default function Partners() {
  const [current, setCurrent] = useState(0);
  const garden = gardens[current];
  const address = addressOf(garden);

  useEffect(() => {
    document.title = "Partners — Andu Coffee";
  }, []);

  function moveGarden(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const next = event.key === "ArrowRight" ? (index + 1) % gardens.length : (index - 1 + gardens.length) % gardens.length;
    setCurrent(next);
    const buttons = event.currentTarget.parentElement?.querySelectorAll("button");
    buttons?.[next]?.focus();
  }

  return (
    <div className="page">
      <section className="stage stage-plain" aria-labelledby="partners-title">
        <div className="stage-copy">
          <p className="kicker">The Garden Return</p>
          <h1 id="partners-title">As much as 88% returns to the garden.</h1>
          <p className="deck">
            Ethiopian rules let a grower with two hectares or more export under their own name. The hard
            part is the market and the paperwork. Andu finds the roaster, sends the sample, grades the
            lot, and carries the export. A contract is accepted only when the grower agrees the price.
            The coffee is sold under the garden’s name.
          </p>
          <Link className="text-btn" to="/samples">
            Request a garden lot
          </Link>
        </div>
        <aside className="return-aside" aria-label="Andu's share">
          <p className="giant" aria-hidden="true">
            88<span>%</span>
          </p>
          <div className="return-copy">
            <div className="return-meter" aria-hidden="true">
              <i />
            </div>
            <p>Andu’s share covers the sample, the grade, and the export.</p>
          </div>
        </aside>
      </section>

      <section className="follow" aria-labelledby="follow-title">
        <div className="source-band-head">
          <p className="kicker">On the sheet</p>
          <h2 id="follow-title">Gardens, named as themselves.</h2>
        </div>
        <div className="follow-names" role="tablist" aria-label="Gardens on the sheet">
          {gardens.map((item, index) => (
            <button
              key={item.id}
              id={`garden-tab-${item.id}`}
              type="button"
              role="tab"
              aria-selected={index === current}
              aria-controls="garden-panel"
              tabIndex={index === current ? 0 : -1}
              onClick={() => setCurrent(index)}
              onKeyDown={(event) => moveGarden(event, index)}
            >
              <span>{item.region}</span>
              <strong>{item.name}</strong>
            </button>
          ))}
        </div>
        <div
          className="follow-card"
          id="garden-panel"
          role="tabpanel"
          aria-labelledby={`garden-tab-${garden.id}`}
          key={garden.id}
        >
          <p className="follow-score">
            <span className="vh">Cupping score </span>
            {garden.score.toFixed(2)}
          </p>
          <div>
            <p className="kicker">
              {garden.process} · {garden.altitude.toLocaleString("en-US")} m · {garden.bags} bags · {garden.status}
            </p>
            <h3>{garden.name}</h3>
            <ol className="follow-line">
              {address.map((step, index) => (
                <li key={step.label}>
                  <span>
                    0{index + 1} {step.label}
                  </span>
                  <strong>{step.value}</strong>
                </li>
              ))}
            </ol>
            <Link className="text-btn" to={`/samples?lot=${garden.id}`}>
              Request {garden.name}
            </Link>
          </div>
        </div>
      </section>

      <section className="principles" aria-labelledby="principles-title">
        <h2 id="principles-title" className="vh">
          What the program promises
        </h2>
        {principles.map((principle) => (
          <article key={principle.title} className="principle">
            <h3>{principle.title}</h3>
            <p>{principle.text}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
