import { Link } from "react-router-dom";
import { stations } from "../data/content";
import { ethiopiaOutline, yirgaChefe } from "../data/ethiopia";
import Contours from "./Contours";

const station = stations.find((item) => item.id === "idido") ?? stations[0];

export default function OriginMap() {
  return (
    <section className="origin-map tone-forest" aria-labelledby="map-title">
      <Contours variant="field" />
      <div className="origin-copy">
        <p className="kicker">Ethiopia</p>
        <h2 id="map-title">Deri, Yirga Chefe.</h2>
        <p className="deck">
          The pin marks the town of Yirga Chefe. Deri, in Kochere, sits in this same highland. Idido is
          the station.
        </p>
        <p className="fine">Country outline from geoBoundaries.</p>
      </div>
      <div className="origin-stage">
        <div className="origin-chart">
          <svg viewBox="0 0 640 420" role="img" aria-label="Ethiopia, with a pin at Yirga Chefe">
            <path
              d={ethiopiaOutline}
              fill="rgba(244,239,230,0.05)"
              stroke="rgba(224,176,122,0.78)"
              strokeWidth="1.25"
              strokeLinejoin="round"
            />
          </svg>
          <span
            className="origin-pin is-on"
            style={{ left: `${(yirgaChefe.x / 640) * 100}%`, top: `${(yirgaChefe.y / 420) * 100}%` }}
          >
            <span>Yirga Chefe</span>
          </span>
        </div>
        <article className="origin-card">
          <p className="kicker">
            {station.region} · {station.zone}
          </p>
          <h3>{station.name}</h3>
          <p className="origin-sense">{station.sensory}</p>
          <p>
            {station.process} · {station.altitude}
          </p>
          <p className="fine">Yirga Chefe town, Gedeo</p>
          <Link className="text-btn" to={`/origins#${station.id}`}>
            Enter {station.name}
          </Link>
        </article>
      </div>
    </section>
  );
}
