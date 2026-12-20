import { FormEvent, useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { lots, volumes } from "../data/content";

type Volume = (typeof volumes)[number];

type Errors = Partial<Record<"name" | "roastery" | "email" | "country" | "lots", string>>;

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export default function Samples() {
  const [params] = useSearchParams();
  const requested = params.get("lot") ?? "";
  const [name, setName] = useState("");
  const [roastery, setRoastery] = useState("");
  const [email, setEmail] = useState("");
  const [country, setCountry] = useState("");
  const [volume, setVolume] = useState<Volume>(volumes[0]);
  const [selected, setSelected] = useState<string[]>([]);
  const [help, setHelp] = useState(false);
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [done, setDone] = useState(false);
  const successRef = useRef<HTMLHeadingElement>(null);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    document.title = "Request a sample — Andu Coffee";
  }, []);

  useEffect(() => {
    const lot = lots.find((item) => item.id === requested);
    if (!lot) return;
    setSelected((current) => (current.includes(lot.id) ? current : [lot.id, ...current]));
  }, [requested]);

  useEffect(() => {
    if (done) successRef.current?.focus();
  }, [done]);

  function toggleLot(id: string) {
    setSelected((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  function validate(): Errors {
    const next: Errors = {};
    if (name.trim().length < 2) next.name = "Tell us who to address.";
    if (roastery.trim().length < 2) next.roastery = "Add the roastery or importing company.";
    if (!validEmail(email)) next.email = "Enter a working email so the lab can reply.";
    if (country.trim().length < 2) next.country = "Add the country the sample should reach.";
    if (!help && selected.length === 0) next.lots = "Choose a lot, or ask us to choose.";
    return next;
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    const first = Object.keys(next)[0];
    if (first) {
      const field = formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
      field?.focus();
      return;
    }
    setDone(true);
  }

  const chosen = lots.filter((lot) => selected.includes(lot.id));

  return (
    <div className="page">
      <div className="sample-layout">
        <div className="sample-side">
          <header className="sample-intro">
            <p className="kicker">Contact · samples</p>
            <h1>Request a sample.</h1>
            <p className="deck">
              For roasters and importers. Tell us the lot, the volume you have in mind, and where the
              sample should go. We cup in Addis Ababa before a sack is offered.
            </p>
          </header>
          <article className="ticket">
            <figure className="ticket-still">
              <img src="/images/leaf-and-green.jpg" alt="" />
              <figcaption>Green, before the roast · generated for Andu</figcaption>
            </figure>
            <div className="ticket-perf" aria-hidden="true" />
            <div className="ticket-body">
              <p className="kicker">Sample ticket · harvest 2026/27</p>
              <p className="ticket-who">
                {roastery.trim() ? roastery.trim() : "Roastery not named"}
                {country.trim() ? ` · ${country.trim()}` : ""}
              </p>
              <p className="ticket-volume">{volume}</p>
              {chosen.length > 0 ? (
                <ul className="ticket-lots">
                  {chosen.map((lot) => (
                    <li key={lot.id}>
                      <b>{lot.name}</b>
                      <span>
                        {lot.score.toFixed(2)} · {lot.process}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="fine">Name a lot, or ask the lab to choose.</p>
              )}
              {help ? <p className="fine">The lab will suggest from the sheet.</p> : null}
              {done ? <p className="ticket-stamp">Noted on this page · not emailed</p> : null}
            </div>
          </article>
          <dl className="facts">
            <div>
              <dt>Lab</dt>
              <dd>Addis Ababa</dd>
            </div>
            <div>
              <dt>Email</dt>
              <dd>
                <a href="mailto:hello@anducoffee.com">hello@anducoffee.com</a>
              </dd>
            </div>
            <div>
              <dt>Harvest</dt>
              <dd>2026/27, arriving now</dd>
            </div>
          </dl>
        </div>

        {done ? (
          <div className="form-success" role="status">
            <p className="kicker">Noted on this page</p>
            <h2 ref={successRef} tabIndex={-1}>
              The sample request is in.
            </h2>
            <p>
              Held here for {email}{chosen.length > 0 ? `, covering ${chosen.map((lot) => lot.name).join(", ")}` : ""}.{" "}
              {help ? "You also asked the lab to suggest lots. " : "The cupping would follow the lots you named. "}
              This form does not send email yet. Write{" "}
              <a href="mailto:hello@anducoffee.com">hello@anducoffee.com</a> to reach the Addis lab now.
            </p>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setDone(false);
                setNote("");
              }}
            >
              Send another
            </button>
          </div>
        ) : (
          <form ref={formRef} className="form" onSubmit={onSubmit} noValidate>
            <div className="field">
              <label htmlFor="name">Name</label>
              <input
                id="name"
                data-field="name"
                name="name"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                aria-invalid={errors.name ? true : undefined}
                aria-describedby={errors.name ? "name-error" : undefined}
              />
              {errors.name ? (
                <p id="name-error" className="err">
                  {errors.name}
                </p>
              ) : null}
            </div>
            <div className="field">
              <label htmlFor="roastery">Roastery</label>
              <input
                id="roastery"
                data-field="roastery"
                name="organization"
                autoComplete="organization"
                value={roastery}
                onChange={(event) => setRoastery(event.target.value)}
                aria-invalid={errors.roastery ? true : undefined}
                aria-describedby={errors.roastery ? "roastery-error" : undefined}
              />
              {errors.roastery ? (
                <p id="roastery-error" className="err">
                  {errors.roastery}
                </p>
              ) : null}
            </div>
            <div className="field-row">
              <div className="field">
                <label htmlFor="email">Email</label>
                <input
                  id="email"
                  data-field="email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  aria-invalid={errors.email ? true : undefined}
                  aria-describedby={errors.email ? "email-error" : undefined}
                />
                {errors.email ? (
                  <p id="email-error" className="err">
                    {errors.email}
                  </p>
                ) : null}
              </div>
              <div className="field">
                <label htmlFor="country">Country</label>
                <input
                  id="country"
                  data-field="country"
                  name="country"
                  autoComplete="country-name"
                  value={country}
                  onChange={(event) => setCountry(event.target.value)}
                  aria-invalid={errors.country ? true : undefined}
                  aria-describedby={errors.country ? "country-error" : undefined}
                />
                {errors.country ? (
                  <p id="country-error" className="err">
                    {errors.country}
                  </p>
                ) : null}
              </div>
            </div>
            <fieldset className="field">
              <legend>Volume in mind</legend>
              <div className="chips">
                {volumes.map((item) => (
                  <button
                    key={item}
                    type="button"
                    className="chip"
                    aria-pressed={volume === item}
                    onClick={() => setVolume(item)}
                  >
                    {item}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="field" data-field="lots" tabIndex={-1}>
              <legend>Lots</legend>
              <div className="chips" role="group" aria-label="Lots to sample" aria-describedby={errors.lots ? "lots-error" : undefined}>
                <button type="button" className="chip" aria-pressed={help} onClick={() => setHelp((value) => !value)}>
                  Help me choose
                </button>
                {lots.map((lot) => (
                  <button
                    key={lot.id}
                    type="button"
                    className="chip"
                    aria-pressed={selected.includes(lot.id)}
                    onClick={() => toggleLot(lot.id)}
                  >
                    {lot.name}
                    <span className="chip-meta"> {lot.process}</span>
                  </button>
                ))}
              </div>
              {errors.lots ? (
                <p id="lots-error" className="err">
                  {errors.lots}
                </p>
              ) : null}
            </fieldset>
            <div className="field">
              <label htmlFor="note">Note</label>
              <textarea
                id="note"
                name="note"
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder="Profile you are chasing, arrival window, anything the lab should know."
              />
            </div>
            <button className="btn" type="submit">
              Request the sample
            </button>
            <p className="fine">Samples are prepared for roasters and importers.</p>
          </form>
        )}
      </div>
    </div>
  );
}
