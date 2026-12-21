export function Logo() {
  return (
    <span className="logo">
      <img src="/images/bean-mark.png" alt="" width={34} height={34} />
      <span>
        <strong>Teke</strong>
        <small>Coffee</small>
      </span>
    </span>
  );
}

export function Arrow() {
  return (
    <svg className="arrow" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M4 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.25" />
    </svg>
  );
}
