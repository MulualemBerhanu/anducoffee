import { FormEvent, useEffect, useRef, useState } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Logo } from "./Marks";

const links = [
  { to: "/", label: "Home" },
  { to: "/story", label: "Story" },
  { to: "/origins", label: "Origins" },
  { to: "/partners", label: "Partners" },
  { to: "/lots", label: "Lots" },
  { to: "/samples", label: "Request a sample" },
];
const pageLinks = links.filter((link) => link.to !== "/samples");

function validEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export default function Layout() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [joined, setJoined] = useState(false);
  const [sheetEmail, setSheetEmail] = useState("");
  const [sheetError, setSheetError] = useState("");
  const menuRef = useRef<HTMLDivElement>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.classList.toggle("nav-open", open);
    return () => document.body.classList.remove("nav-open");
  }, [open]);

  useEffect(() => {
    const move = (event: PointerEvent) => {
      document.documentElement.style.setProperty("--mx", `${event.clientX}px`);
      document.documentElement.style.setProperty("--my", `${event.clientY}px`);
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  useEffect(() => {
    if (!open) {
      if (wasOpen.current) toggleRef.current?.focus();
      wasOpen.current = false;
      return;
    }
    wasOpen.current = true;
    const root = menuRef.current;
    const focusables = root ? Array.from(root.querySelectorAll<HTMLElement>("a, button")) : [];
    focusables[0]?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        return;
      }
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const index = focusables.indexOf(document.activeElement as HTMLElement);
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        if (index < 0) {
          (event.key === "ArrowDown" ? first : last).focus();
          return;
        }
        const next = event.key === "ArrowDown" ? index + 1 : index - 1;
        focusables[(next + focusables.length) % focusables.length]?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const progress = max > 0 ? window.scrollY / max : 0;
        document.documentElement.style.setProperty("--p", progress.toFixed(4));
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [pathname]);

  function onSheet(event: FormEvent) {
    event.preventDefault();
    if (!validEmail(sheetEmail)) {
      setSheetError("Enter a working email for the offer sheet.");
      return;
    }
    setSheetError("");
    setJoined(true);
  }

  return (
    <div className="shell">
      <div className="glow" aria-hidden="true" />
      <div className="progress" aria-hidden="true" />
      <a className="skip" href="#content">
        Skip to content
      </a>
      <header className="nav is-ready">
        <NavLink to="/" end className="logo-link" aria-label="Andu Coffee, home">
          <Logo />
        </NavLink>
        <nav className="nav-links" aria-label="Primary">
          {pageLinks.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === "/"}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <NavLink to="/samples" className="nav-sample">
          Request a sample
        </NavLink>
        <button
          ref={toggleRef}
          className="nav-toggle"
          type="button"
          aria-expanded={open}
          aria-controls="site-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          <span className="nav-bars" aria-hidden="true">
            <i />
            <i />
          </span>
        </button>
      </header>
      {open ? (
        <div ref={menuRef} id="site-menu" className="menu" role="dialog" aria-modal="true" aria-label="Menu">
          <img className="menu-still" src="/video/poster.jpg" alt="" />
          <nav aria-label="Mobile">
            {pageLinks.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === "/"}>
                {link.label}
              </NavLink>
            ))}
          </nav>
          <NavLink to="/samples" className="nav-sample menu-sample">
            Request a sample
          </NavLink>
          <p className="menu-foot">
            Addis Ababa
            <a href="mailto:hello@anducoffee.com">hello@anducoffee.com</a>
          </p>
        </div>
      ) : null}
      <main id="content" {...(open ? { inert: true } : {})}>
        <Outlet />
      </main>
      <footer className="footer" data-motion="drift" {...(open ? { inert: true } : {})}>
        <div className="footer-lead">
          <Logo />
          <p>Producer and exporter. The lab is in Addis Ababa. The gardens are east of the Rift.</p>
        </div>
        <div className="footer-grid">
          <nav aria-label="Footer">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} end={link.to === "/"}>
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div>
            <p className="kicker">Lab</p>
            <p>
              Addis Ababa
              <br />
              <a href="mailto:hello@anducoffee.com">hello@anducoffee.com</a>
            </p>
          </div>
          <div>
            <p className="kicker">Offer sheet</p>
            {joined ? (
              <p role="status">
                Saved on this page for {sheetEmail}. The offer sheet is not emailed yet — write
                hello@anducoffee.com to be added.
              </p>
            ) : (
              <form onSubmit={onSheet} noValidate>
                <label className="vh" htmlFor="sheet-email">
                  Email for the offer sheet
                </label>
                <input
                  id="sheet-email"
                  name="email"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  placeholder="Email address"
                  value={sheetEmail}
                  onChange={(event) => setSheetEmail(event.target.value)}
                  aria-invalid={sheetError ? true : undefined}
                  aria-describedby={sheetError ? "sheet-error" : undefined}
                />
                {sheetError ? (
                  <p id="sheet-error" className="err">
                    {sheetError}
                  </p>
                ) : (
                  <p className="fine">Written when the next harvest is named.</p>
                )}
                <button className="btn" type="submit">
                  Send the sheet
                </button>
              </form>
            )}
          </div>
        </div>
        <div className="footer-base">
          <p>© {new Date().getFullYear()} Andu Coffee</p>
        </div>
      </footer>
    </div>
  );
}
