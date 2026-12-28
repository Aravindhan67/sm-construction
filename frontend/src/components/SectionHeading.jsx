export default function SectionHeading({ eyebrow, title, accent, lede, align = 'left' }) {
  return (
    <div className={`section-heading align-${align}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2>
        {title}
        {accent ? <> <span>{accent}</span></> : null}
      </h2>
      {lede && <p className="section-lede">{lede}</p>}
    </div>
  );
}
