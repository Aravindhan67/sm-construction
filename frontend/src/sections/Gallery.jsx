import { useState } from 'react';
import SectionHeading from '../components/SectionHeading.jsx';
import DetailModal from '../components/DetailModal.jsx';
import { Link } from '../hooks/useRouter.js';
import { designDecisions, galleryFeatures } from '../data/guideData.js';

const styles = [
  {
    id: 'contemporary-elevation',
    tag: 'Residential',
    title: 'Contemporary elevation',
    text: 'Clean lines, balanced balconies and warm masonry accents.',
    img: '/images/sm-house.jpg',
    alt: 'Modern two-storey home elevation with warm masonry accents',
    overview:
      'A practical two-storey South Indian facade pairing clean geometric projections with warm terracotta-toned cladding, shaded balconies and generous window openings for natural light and airflow.',
    idealFor: 'Independent family homes (G+1 / G+2), 2 BHK to 4 BHK plots',
    recommendedTiers: 'Premium · Premium Plus · Luxury',
    scope: [
      'Front elevation drafting & 3D visual alignment before masonry',
      'Weather-resistant exterior plaster & low-maintenance cladding zones',
      'Deep balcony slabs & sunshades protecting windows from sun and rain',
      'Integrated porch canopy, stair headroom & compound gate proportion',
    ],
  },
  {
    id: 'vasthu-planning',
    tag: 'Planning',
    title: 'Vasthu floor planning',
    text: 'Room placement, kitchen, pooja and entrance aligned before structural work begins.',
    img: '/images/style-vasthu.jpg',
    alt: 'Architect desk with residential floor plan sketches, brass compass and ruler',
    overview:
      'Every room is laid out carefully around directional Vasthu principles alongside everyday usability — ensuring natural morning light, cross-ventilation, smooth kitchen workflow and comfortable privacy for every family member.',
    idealFor: 'New residential plots of all facing directions (East, North, West, South)',
    recommendedTiers: 'Included in all 4 packages (Standard to Luxury)',
    scope: [
      'Main entrance, pooja room & kitchen corner alignment',
      'Master bedroom, children/guest room & staircase positioning',
      'Window placement for cross-breeze & reduced daytime lighting use',
      'Water sump, septic tank & borewell corner planning',
    ],
  },
  {
    id: 'commercial-buildings',
    tag: 'Commercial',
    title: 'Shops & commercial spaces',
    text: 'Practical storefronts and durable multi-storey buildings built for business use.',
    img: '/images/style-commercial.jpg',
    alt: 'Modern two-storey South Indian commercial showroom facade',
    overview:
      'Durable commercial structures engineered for visibility, open flexible interiors, higher electrical loads and straightforward long-term maintenance — suited for retail shops, offices, clinics or rental floors.',
    idealFor: 'Main-road plots, ground-floor shops with upper offices or residences',
    recommendedTiers: 'Custom written quote based on span, height & finish',
    scope: [
      'Wider column-free spans for flexible storefront or office layouts',
      'Glass facade framing, shutter/door provisions & signage space',
      '3-phase electrical load readiness & practical customer washrooms',
      'Ramp/step access, parking setbacks & durable flooring choices',
    ],
  },
  {
    id: 'renovation-extensions',
    tag: 'Renovation',
    title: 'Renovation & extensions',
    text: 'Additional floors, facade updates and thoughtful restorations of existing homes.',
    img: '/images/style-renovation.jpg',
    alt: 'Renovated South Indian family home veranda with clay tiles and timber pillars',
    overview:
      'Give an older family house renewed strength and modern comfort — whether adding an upper floor, reworking kitchens and bathrooms, fixing dampness or refreshing the exterior facade while keeping what works.',
    idealFor: 'Existing homes needing extra rooms, modernization or repair',
    recommendedTiers: 'Assessed after site inspection with a clear written scope',
    scope: [
      'Column, beam & terrace structural assessment before upper-floor work',
      'Waterproofing repairs for roofs, parapets & damp bathroom walls',
      'Updated flooring, electrical rewiring, plumbing & modular kitchen prep',
      'Refreshed veranda, tiles, windows, grills & exterior paint finish',
    ],
  },
];

export default function Gallery() {
  const [selected, setSelected] = useState(null);

  return (
    <section className="section section-alt" id="gallery">
      <div className="container">
        <SectionHeading
          eyebrow="Project styles"
          title="Building types and design directions."
          lede="Click any card to view full scope, ideal plot fit and recommended package details."
        />
        <div className="gallery-grid">
          {styles.map((style) => (
            <button
              key={style.id}
              type="button"
              className="gallery-card gallery-card-btn"
              onClick={() => setSelected(style)}
              aria-label={`View details for ${style.title}`}
            >
              <div className="gallery-media">
                <img src={style.img} alt={style.alt} loading="lazy" />
              </div>
              <div className="gallery-body">
                <span className="index-label">{style.tag}</span>
                <h3>{style.title}</h3>
                <p>{style.text}</p>
                {galleryFeatures[style.title] && (
                  <ul className="compact-list">
                    {galleryFeatures[style.title].map((f) => <li key={f}>{f}</li>)}
                  </ul>
                )}
                <span className="card-action-link">View full details →</span>
              </div>
            </button>
          ))}
        </div>

        <div className="sub-block">
          <SectionHeading
            eyebrow="Design guide"
            title="Key details worth deciding early."
            lede="Reviewing these four areas during the drawing stage improves comfort and prevents mid-build changes."
          />
          <div className="values-grid">
            {designDecisions.map((item, i) => (
              <div key={item.title} className="value-card">
                <span className="index-label">0{i + 1}</span>
                <h3>{item.title}</h3>
                <p>{item.text}</p>
              </div>
            ))}
          </div>
          <div className="inline-actions">
            <Link className="btn btn-primary" to="/contact">Discuss your design ideas</Link>
            <Link className="btn btn-outline" to="/calculator">Estimate project budget</Link>
          </div>
        </div>
      </div>

      <DetailModal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? selected.title : 'Project style details'}
      >
        {selected && (
          <div className="modal-content-grid">
            <div className="modal-media">
              <img src={selected.img} alt={selected.alt} />
            </div>
            <div className="modal-details">
              <span className="index-label">{selected.tag}</span>
              <h2>{selected.title}</h2>
              <p>{selected.overview}</p>

              <dl className="modal-meta">
                <div>
                  <dt>Best suited for</dt>
                  <dd>{selected.idealFor}</dd>
                </div>
                <div>
                  <dt>Package fit</dt>
                  <dd>{selected.recommendedTiers}</dd>
                </div>
              </dl>

              <div className="modal-scope">
                <h3>Key scope included</h3>
                <ul className="compact-list">
                  {selected.scope.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>

              <div className="inline-actions">
                <Link className="btn btn-primary" to="/calculator" onClick={() => setSelected(null)}>
                  Estimate cost
                </Link>
                <Link className="btn btn-outline" to="/contact" onClick={() => setSelected(null)}>
                  Enquire about this style
                </Link>
              </div>
            </div>
          </div>
        )}
      </DetailModal>
    </section>
  );
}
