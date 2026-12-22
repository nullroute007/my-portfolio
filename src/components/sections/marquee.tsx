const items = [
  "Full-Stack Web Developer",
  "UI/UX Designer",
  "Fast Web Apps",
  "Browser Tools",
];

function Row() {
  return (
    <ul className="flex shrink-0 items-center gap-10 pr-10" aria-hidden="true">
      {items.map((t) => (
        <li key={t} className="flex items-center gap-10">
          <span className="whitespace-nowrap text-h2 font-semibold uppercase tracking-tight">{t}</span>
          <span className="size-3 shrink-0 rounded-full bg-accent" />
        </li>
      ))}
    </ul>
  );
}

/** Slow-scrolling text band. Two identical rows loop seamlessly; pauses on hover. */
export function Marquee() {
  return (
    <div className="marquee overflow-hidden border-y border-hairline py-6">
      <p className="sr-only">{items.join(", ")}</p>
      <div className="marquee-track flex w-max">
        <Row />
        <Row />
      </div>
    </div>
  );
}