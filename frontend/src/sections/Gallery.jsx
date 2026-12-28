import SectionHeading from '../components/SectionHeading.jsx';

const styles = [
  {
    tag: 'Residential',
    title: 'Contemporary elevation',
    text: 'Clean lines, balanced balconies and warm masonry accents.',
    img: '/images/sm-house.jpg',
    alt: 'Modern two-storey home elevation with warm masonry accents',
  },
  {
    tag: 'Planning',
    title: 'Vasthu floor planning',
    text: 'Room placement, kitchen, pooja and entrance aligned before structural work begins.',
    img: '/images/style-vasthu.jpg',
    alt: 'Architect desk with residential floor plan sketches, brass compass and ruler',
  },
  {
    tag: 'Commercial',
    title: 'Shops & commercial spaces',
    text: 'Practical storefronts and durable multi-storey buildings built for business use.',
    img: '/images/style-commercial.jpg',
    alt: 'Modern two-storey South Indian commercial showroom facade',
  },
  {
    tag: 'Renovation',
    title: 'Renovation & extensions',
    text: 'Additional floors, facade updates and thoughtful restorations of existing homes.',
    img: '/images/style-renovation.jpg',
    alt: 'Renovated South Indian family home veranda with clay tiles and timber pillars',
  },
];

export default function Gallery() {
  return (
    <section className="section section-alt" id="gallery">
      <div className="container">
        <SectionHeading
          eyebrow="Project styles"
          title="Building types and design directions."
          lede="Representative elevation, planning, commercial and renovation styles we handle across Thirukazhukundram."
        />
        <div className="gallery-grid">
          {styles.map((style) => (
            <article key={style.title} className="gallery-card">
              <div className="gallery-media">
                <img src={style.img} alt={style.alt} loading="lazy" />
              </div>
              <div className="gallery-body">
                <span className="index-label">{style.tag}</span>
                <h3>{style.title}</h3>
                <p>{style.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
