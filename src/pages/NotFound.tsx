import { useEffect } from "react";
import { Link } from "react-router-dom";
import { lots } from "../data/content";

const waiting = lots.filter((lot) => lot.status === "Sample ready").slice(0, 3);

export default function NotFound() {
  useEffect(() => {
    document.title = "Not on the sheet — Teke Coffee";
  }, []);

  return (
    <div className="page">
      <section className="miss">
        <p className="kicker">404</p>
        <h1>Not on the sheet.</h1>
        <p className="deck">The lot you asked for is not here. These three still are.</p>
        <div className="miss-lots">
          {waiting.map((lot) => (
            <Link key={lot.id} to={`/lots#${lot.id}`}>
              <span className="kicker">{lot.region}</span>
              <strong>{lot.name}</strong>
              <span>
                {lot.score.toFixed(2)} · {lot.process}
              </span>
            </Link>
          ))}
        </div>
        <div className="miss-actions">
          <Link className="btn" to="/lots">
            The offer sheet
          </Link>
          <Link className="text-btn" to="/">
            Return home
          </Link>
        </div>
      </section>
    </div>
  );
}
