export const HERO_MODE: 'film' | '3d' = 'film';

// TODO: Supply `public/hero/akruti-day.mp4`, `public/hero/akruti-night.mp4` (1920x1080, 25 fps, ~6.5 s, same frame count),
// plus `public/hero/plate-day.png` and `public/hero/plate-night.png`, then run `npm run hero:plates`.
// Until the MP4 files are added, ScrollFilmHero displays the theme-matched WebP plates with all scroll-driven beats active.
export const HERO_FILM = {
  day: '/hero/akruti-day.mp4',
  night: '/hero/akruti-night.mp4',
  plateDay: '/hero/plate-day-1920.webp',
  plateNight: '/hero/plate-night-1920.webp',
  plateDayMobile: '/hero/plate-day-960.webp',
  plateNightMobile: '/hero/plate-night-960.webp',
  fps: 25,
} as const;

export const BUSINESS = {
  // ──────────────────────────────────────────────────────────────
  // EDITABLE PLACEHOLDERS — Update these values in one place only
  // (Also mirror phone/email/address in index.html JSON-LD schema)
  // ──────────────────────────────────────────────────────────────
  phone: '[ADD NUMBER]',
  whatsappNumber: '', // Digits only with country code, e.g. '919876543210'
  email: '[ADD EMAIL]',
  address: '[ADD FULL ADDRESS]',
  hours: '[ADD HOURS]',
  instagram: '[ADD LINKS]',
  facebook: '[ADD LINKS]',
  formspreeEndpoint: '', // Optional: paste your Formspree endpoint URL here
  projectsCount: '500+', // TODO: confirm exact project count

  // ── Core studio details (do not alter rating/reviewCount) ──
  name: 'Akruti Interior Designer',
  shortName: 'Akruti Interiors',
  wordmark: 'AKRUTI',
  founder: 'Mrs. Divya Patel',
  established: 2007,
  yearsExperience: '18+',
  city: 'Surat, Gujarat',
  areas: ['Dindoli', 'Vesu', 'Adajan', 'Pal', 'Althan', 'Varachha'],
  futureExpansion: 'Across Gujarat',
  rating: '4.6',
  reviewCount: 13,
  tagline: 'Spaces that reflect you.',
  subTagline: 'From concept to completion, since 2007.',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=Akruti%20Interior%20Designer&query_place_id=ChIJe-WoygBS4DsRIO1pysNQkao',
  mapsEmbedUrl:
    'https://maps.google.com/maps?q=21.1504518,72.7758308+(Akruti+Interior+Designer)&t=&z=16&ie=UTF8&iwloc=&output=embed',
};

export function getWhatsAppHref(customMessage?: string) {
  const message = encodeURIComponent(
    customMessage ||
      'Hello Akruti Interior Designer, I would like to book a free consultation for my interior project in Surat.'
  );
  const digits = BUSINESS.whatsappNumber.replace(/\D/g, '');
  if (digits.length >= 10) {
    return `https://wa.me/${digits}?text=${message}`;
  }
  return `https://wa.me/?text=${message}`;
}

export function getPhoneHref() {
  const digits = BUSINESS.phone.replace(/\D/g, '');
  return digits.length >= 7 ? `tel:+${digits}` : '#contact';
}

export interface ServiceItem {
  id: string;
  title: string;
  shortDesc: string;
  fullDesc: string;
  icon: 'home' | 'building' | 'chef-hat' | 'sun-medium' | 'cube' | 'hammer';
  highlights: string[];
  image: string;
}

export const SERVICES: ServiceItem[] = [
  {
    id: 'residential',
    title: 'Residential Interiors',
    shortDesc:
      'Bespoke 2BHK, 3BHK, 4BHK flats, bungalows, and villas shaped around how your family truly lives.',
    fullDesc:
      'From compact city apartments to expansive family bungalows, we craft serene, storage-smart homes across Surat. Every layout balances visual calm, natural light, Vastu sensitivity, and practical daily flow—tailored strictly around your lifestyle and investment budget.',
    icon: 'home',
    highlights: [
      '2BHK, 3BHK & 4BHK turnkey homes',
      'Bungalow & villa spatial planning',
      'Custom wardrobes, pooja units & foyers',
      'Acoustic, lighting & furniture curation',
    ],
    image: '/images/google/webp/akruti-google-09.webp',
  },
  {
    id: 'commercial',
    title: 'Commercial Interiors',
    shortDesc:
      'Refined offices, boutiques, shops, and showrooms engineered for brand presence and workflow clarity.',
    fullDesc:
      'Your workspace shapes how clients perceive you and how your team performs. We design cohesive commercial interiors—executive cabins, reception lounges, retail displays, and lighting schemes—that elevate brand trust and maximize every square foot.',
    icon: 'building',
    highlights: [
      'Corporate offices & director suites',
      'Retail shops & luxury showrooms',
      'Reception lounges & meeting rooms',
      'Brand-aligned material & signage palettes',
    ],
    image: '/images/google/webp/akruti-google-03.webp',
  },
  {
    id: 'modular-kitchen',
    title: 'Modular Kitchens',
    shortDesc:
      'Ergonomic, durable modular kitchens combining warm timber finishes, quartz counters, and effortless storage.',
    fullDesc:
      'Designed around the Indian cooking rhythm, our modular kitchens pair smart work-triangle ergonomics with moisture-resistant materials, soft-close hardware, tall pantry units, and refined lighting so cooking feels calm and uncluttered.',
    icon: 'chef-hat',
    highlights: [
      'L-shape, U-shape, parallel & island layouts',
      'Hettich / Hafele-grade fittings & finishes',
      'Heat & moisture-resistant cabinetry',
      'Dedicated spice, cutlery & appliance zones',
    ],
    image: '/images/project-kitchen-vesu.jpg',
  },
  {
    id: 'exterior',
    title: 'Exterior Design',
    shortDesc:
      'Architectural facades and villa elevations that create timeless curb appeal in Surat’s climate.',
    fullDesc:
      'First impressions begin before stepping inside. We design contemporary and timeless bungalow elevations using natural stone cladding, timber louvers, recessed lighting, and shaded verandas suited to Gujarat’s sun and monsoon seasons.',
    icon: 'sun-medium',
    highlights: [
      'Modern villa & bungalow elevations',
      'Compound wall & gate detailing',
      'Balcony, terrace & landscape framing',
      'Weather-resilient facade materials',
    ],
    image: '/images/project-exterior-althan.jpg',
  },
  {
    id: '3d-visualization',
    title: '3D Visualization',
    shortDesc:
      'Photorealistic 3D renders and walkthroughs so you experience every room before site work begins.',
    fullDesc:
      'Eliminate guesswork completely. Before a single wall is painted or cabinet cut, you walk through photorealistic 3D renders showcasing lighting moods, colour combinations, veneer grains, and exact furniture proportions.',
    icon: 'cube',
    highlights: [
      'Photorealistic day & evening renders',
      'Immersive room-by-room walkthroughs',
      'Real-time finish & palette revisions',
      'Clear sign-off before execution starts',
    ],
    image: '/images/google/webp/akruti-google-04.webp',
  },
  {
    id: 'turnkey',
    title: 'Turnkey Execution',
    shortDesc:
      'Concept to handover delivered smoothly by our own experienced site supervisors and installation team.',
    fullDesc:
      'With Akruti Interiors, you deal with one accountable studio from first sketch to final styling. Our in-house carpentry, electrical, ceiling, painting, and vendor network ensures disciplined timelines, transparent costing, and spotless finishing.',
    icon: 'hammer',
    highlights: [
      'In-house skilled execution team',
      'Transparent BOQ & stage-wise budgets',
      'Dedicated site supervision & QA checks',
      'On-time handover with zero coordination stress',
    ],
    image: '/images/google/webp/akruti-google-06.webp',
  },
];

export type ProjectCategory =
  | 'All'
  | 'Living Room'
  | 'Bedroom'
  | 'Kitchen'
  | 'Office'
  | 'Exterior';

export interface ProjectItem {
  slug: string;
  title: string;
  area: string;
  category: Exclude<ProjectCategory, 'All'>;
  typology: string;
  size: string;
  year: string;
  image: string;
  tall?: boolean;
  summary: string;
  challenge: string;
  solution: string;
  materials: string[];
  deliverables: string[];
}

export const PROJECTS: ProjectItem[] = [
  {
    slug: 'curved-beige-living-surat',
    title: 'Warm Oak Living Room',
    area: 'Surat',
    category: 'Living Room',
    typology: 'Residential Interior',
    size: 'Living Lounge',
    year: '2025',
    image: '/images/google/webp/akruti-google-09.webp',
    tall: true,
    summary:
      'A calm, welcoming family living space pairing full-height warm oak wall paneling with a custom curved cream sofa accented in muted olive.',
    challenge:
      'Balancing generous seating capacity with an open, airy window wall while keeping finishes timeless and easy to maintain.',
    solution:
      'We framed the sofa along the timber-paneled corner, paired it with a low travertine coffee table, and softened bright daylight with layered floral sheer drapery.',
    materials: ['Warm Oak Veneer', 'Cream Leatherette', 'Olive Base Trim', 'Travertine Marble', 'Layered Sheers'],
    deliverables: ['Space Planning', 'Custom Sofa', 'Wall Paneling', 'Curtains & Styling'],
  },
  {
    slug: 'sage-travertine-master-suite',
    title: 'Sage & Travertine Master Suite',
    area: 'Surat',
    category: 'Bedroom',
    typology: 'Residential Interior',
    size: 'Master Suite',
    year: '2025',
    image: '/images/google/webp/akruti-google-06.webp',
    tall: true,
    summary:
      'A tranquil master bedroom anchored by a warmly backlit travertine feature wall, sculptural brass-and-terracotta sconce, and forest-green upholstery.',
    challenge:
      'Creating warm hotel-grade evening atmosphere without harsh overhead glare or cluttered bedside surfaces.',
    solution:
      'Concealed fluted soffit coves wash the travertine slab softly while custom rounded floating nightstands and soft sage bedding keep the palette cohesive and restful.',
    materials: ['Honed Travertine', 'Forest-Green Leatherette', 'Brushed Brass', 'Fluted Timber', 'Sage Linen'],
    deliverables: ['Concept & Lighting', 'Headboard Joinery', 'Feature Wall', 'Turnkey Handover'],
  },
  {
    slug: 'modern-living-tv-console',
    title: 'Modern Living & TV Feature',
    area: 'Surat',
    category: 'Living Room',
    typology: 'Residential Interior',
    size: 'Living & Dining',
    year: '2025',
    image: '/images/google/webp/akruti-google-07.webp',
    summary:
      'A crisp contemporary living room blending geometric side paneling, dark glass inlays, fluted walnut slats, and a grey marble floating TV console.',
    challenge:
      'Giving a compact apartment living area a refined architectural focal wall while preserving effortless floor-cleaning and open circulation.',
    solution:
      'Floating staggered white media drawers keep the marble floor visible underneath, balanced by vertical walnut fluting and warm linear ceiling lighting.',
    materials: ['Grey Marble Slab', 'Fluted Walnut', 'Matte Laminate', 'Tinted Mirror Glass', 'Linear LED'],
    deliverables: ['3D Visualization', 'TV Unit Fabrication', 'Wall Paneling', 'False Ceiling'],
  },
  {
    slug: 'commercial-reception-lobby',
    title: 'Commercial Reception Lobby',
    area: 'Surat',
    category: 'Office',
    typology: 'Commercial Interior',
    size: 'Reception & Waiting',
    year: '2024',
    image: '/images/google/webp/akruti-google-03.webp',
    summary:
      'A warm, inviting commercial reception desk framed by wood-paneled walls, a sculptural metallic geometric screen, and a lively green vertical accent.',
    challenge:
      'Creating a memorable first impression for arriving clients within a clean, welcoming corporate entry corridor.',
    solution:
      'Soft downlights graze the warm timber backdrop while metallic laser-cut geometry continues overhead into the ceiling, unifying the compact lobby into a cohesive signature entry.',
    materials: ['Wood Veneer Paneling', 'Metallic CNC Screen', 'Vertical Greenery', 'Gloss Marble', 'Warm Spotlights'],
    deliverables: ['Commercial Planning', 'Reception Millwork', 'CNC Feature Wall', 'Turnkey Execution'],
  },
  {
    slug: 'textile-studio-executive-cabin',
    title: 'Textile Studio & Executive Cabin',
    area: 'Surat',
    category: 'Office',
    typology: 'Commercial Interior',
    size: 'Studio Cabin',
    year: '2024',
    image: '/images/google/webp/akruti-google-10.webp',
    summary:
      'A thoughtfully organized Surat textile workspace uniting bespoke backlit walnut sample shelving, clean worktables, and focused task lighting.',
    challenge:
      'Displaying hundreds of fabric rolls neatly inside an executive cabin so client discussions remain calm, uncluttered, and elevated.',
    solution:
      'Floor-to-ceiling walnut cubbies with warm strip backlighting turn working inventory into a refined backdrop paired with a crisp white desk surface for color accuracy.',
    materials: ['Walnut Laminate', 'Solid Surface Desk', 'Warm LED Strips', 'Charcoal Ceiling', 'Indoor Planters'],
    deliverables: ['Space Zoning', 'Display Shelving', 'Executive Desk', 'Complete Turnkey Build'],
  },
  {
    slug: 'charcoal-master-bedroom-surat',
    title: 'Contemporary Charcoal Master Suite',
    area: 'Surat',
    category: 'Bedroom',
    typology: 'Residential Interior',
    size: 'Master Bedroom',
    year: '2024',
    image: '/images/google/webp/akruti-google-05.webp',
    summary:
      'A moody, restful master bedroom balancing dark charcoal veneer, subtle brass inlay strips, a glowing moon halo sconce, and twilight balcony views.',
    challenge:
      'Delivering rich dark-toned elegance without making the room feel cramped or heavy.',
    solution:
      'Mirrored wardrobe fronts, crisp light marble flooring, and generous floor-to-ceiling sliding glass bounce light generously while warm bedside drops soften evening moods.',
    materials: ['Dark Veneer', 'Textured Stone Panel', 'Brass Inlays', 'Mirror Glass', 'Taupe Upholstery'],
    deliverables: ['Interior Concept', 'Wardrobe Joinery', 'Feature Wall', 'Lighting Setup'],
  },
];

export const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Research & Case Study',
    desc: 'We meet at your site or studio to understand your family’s routines, aesthetic taste, storage needs, and target budget.',
  },
  {
    number: '02',
    title: 'Master Plan & 3D Design',
    desc: 'Detailed floor plans followed by photorealistic 3D renders and walkthroughs so you see every corner before work begins.',
  },
  {
    number: '03',
    title: 'Choose Your Finishes',
    desc: 'Curated studio sessions with Mrs. Divya Patel to finalize veneers, stones, laminates, fabrics, hardware, and lighting.',
  },
  {
    number: '04',
    title: 'Installation by Our Team',
    desc: 'Disciplined on-site execution by our own team and trusted vendors—keeping you informed at every milestone until handover.',
  },
];

export const WHY_CHOOSE_US = [
  {
    number: '01',
    title: '18+ Years of Experience',
    desc: 'Founded in 2007 in Surat, bringing seasoned spatial wisdom across hundreds of residential and commercial builds.',
  },
  {
    number: '02',
    title: 'Own Execution Team',
    desc: 'In-house installation specialists and long-standing cooperative vendors ensure consistent craft and timely progress.',
  },
  {
    number: '03',
    title: 'Design Within Your Budget',
    desc: 'Thoughtful material pairing and transparent costing so every rupee goes into lasting quality and visual harmony.',
  },
  {
    number: '04',
    title: 'Involved at Every Step',
    desc: 'Your preferences guide every decision—from initial mood boards and 3D reviews to the final cushion placed on site.',
  },
];

export type GalleryCategory =
  | 'living'
  | 'bedroom'
  | 'kitchen'
  | 'office'
  | 'exterior'
  | 'other';

export interface GalleryItem {
  id: string;
  src: string;
  thumb: string;
  category: GalleryCategory;
  title: string;
  area: string;
  alt: string;
  isRealPhoto: boolean;
  tall?: boolean;
  projectSlug?: string;
}

export const GALLERY_FILTER_TABS: { id: 'all' | GalleryCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'living', label: 'Living Room' },
  { id: 'bedroom', label: 'Bedroom' },
  { id: 'kitchen', label: 'Kitchen' },
  { id: 'office', label: 'Office' },
  { id: 'exterior', label: 'Exterior' },
];

// Real Google Business Profile photos (converted to 1600px WebP + 600px thumbs via `npm run photos:convert`).
// No lh3.googleusercontent.com URLs are hotlinked; everything serves from /public.
// Generated fallback images remain ONLY for `kitchen` and `exterior` where no real photo was included yet.
export const GALLERY_PHOTOS: GalleryItem[] = [
  {
    id: 'google-09',
    src: '/images/google/webp/akruti-google-09.webp',
    thumb: '/images/google/thumbs/akruti-google-09.webp',
    category: 'living',
    title: 'Curved Beige Living Room Seating',
    area: 'Surat',
    alt: 'Warm oak paneled living room in Surat featuring a curved cream leatherette sofa with olive base trim, layered sheer curtains, and low travertine coffee table',
    isRealPhoto: true,
    tall: true,
  },
  {
    id: 'google-06',
    src: '/images/google/webp/akruti-google-06.webp',
    thumb: '/images/google/thumbs/akruti-google-06.webp',
    category: 'bedroom',
    title: 'Sage & Travertine Master Bedroom',
    area: 'Surat',
    alt: 'Master bedroom in Surat with backlit travertine feature wall, sculptural terracotta and brass ring sconce, forest-green headboard, and soft sage bedding',
    isRealPhoto: true,
    tall: true,
  },
  {
    id: 'google-07',
    src: '/images/google/webp/akruti-google-07.webp',
    thumb: '/images/google/thumbs/akruti-google-07.webp',
    category: 'living',
    title: 'Modern Living Room & TV Unit',
    area: 'Surat',
    alt: 'Contemporary living room in Surat with fluted walnut slats, grey marble TV feature wall, geometric wall paneling with dark glass accents, and veined marble coffee table',
    isRealPhoto: true,
  },
  {
    id: 'google-05',
    src: '/images/google/webp/akruti-google-05.webp',
    thumb: '/images/google/thumbs/akruti-google-05.webp',
    category: 'bedroom',
    title: 'Contemporary Charcoal Master Suite',
    area: 'Surat',
    alt: 'Master suite in Surat with dark veneer and stone feature wall accented with brass inlays, circular backlit moon sconce, taupe upholstered bed, and balcony sliding doors',
    isRealPhoto: true,
  },
  {
    id: 'google-03',
    src: '/images/google/webp/akruti-google-03.webp',
    thumb: '/images/google/thumbs/akruti-google-03.webp',
    category: 'office',
    title: 'Commercial Reception Lobby',
    area: 'Surat',
    alt: 'Commercial office reception in Surat with warm wood wall paneling, geometric metallic wall and ceiling sculpture, backlit reception desk with green vertical accent, and marble flooring',
    isRealPhoto: true,
  },
  {
    id: 'google-10',
    src: '/images/google/webp/akruti-google-10.webp',
    thumb: '/images/google/thumbs/akruti-google-10.webp',
    category: 'office',
    title: 'Textile Studio & Executive Cabin',
    area: 'Surat',
    alt: 'Commercial studio office in Surat featuring custom walnut display shelving with warm LED backlighting for fabric rolls, white-top desk, backlit logo wall piece, and indoor plants',
    isRealPhoto: true,
  },
  {
    id: 'google-01',
    src: '/images/google/webp/akruti-google-01.webp',
    thumb: '/images/google/thumbs/akruti-google-01.webp',
    category: 'bedroom',
    title: 'Coastal Mural Platform Bedroom',
    area: 'Surat',
    alt: 'Bedroom in Surat with raised wooden platform bed lit by recessed warm LED perimeter strips, terracotta upholstered headboard, coastal mountain and sea mural, and sheer curtains',
    isRealPhoto: true,
  },
  {
    id: 'google-02',
    src: '/images/google/webp/akruti-google-02.webp',
    thumb: '/images/google/thumbs/akruti-google-02.webp',
    category: 'bedroom',
    title: 'Botanical Master Bedroom Concept',
    area: 'Surat',
    alt: 'Neutral bedroom design featuring sepia palm botanical wall mural, wood wainscot paneling, upholstered low bed, and sculptural wavy pendant lights with warm cove glow',
    isRealPhoto: true,
  },
  {
    id: 'google-04',
    src: '/images/google/webp/akruti-google-04.webp',
    thumb: '/images/google/thumbs/akruti-google-04.webp',
    category: 'other',
    title: '3D Isometric 3BHK Floor Plan',
    area: 'Surat',
    alt: 'Isometric 3D interior layout visualization for a 3BHK residence in Surat showing three bedrooms, bathrooms, dining table, and living room seating before execution',
    isRealPhoto: true,
  },
  {
    id: 'google-08',
    src: '/images/google/webp/akruti-google-08.webp',
    thumb: '/images/google/thumbs/akruti-google-08.webp',
    category: 'bedroom',
    title: 'Platform Bedroom – Detail View',
    area: 'Surat',
    alt: 'Close-up portrait view of platform bedroom in Surat showcasing terracotta vertical-channel headboard, warm recessed LED platform lighting, and coastal mountain wall mural',
    isRealPhoto: true,
    tall: true,
  },
  // Fallback placeholders kept only for categories without a real Google Business photo yet:
  {
    id: 'fallback-kitchen',
    src: '/images/project-kitchen-vesu.jpg',
    thumb: '/images/project-kitchen-vesu.jpg',
    category: 'kitchen',
    title: 'Warm Walnut Modular Kitchen',
    area: 'Surat',
    alt: 'Representative modular island kitchen featuring beige upper cabinets, fluted walnut base units, and brass pendant lighting',
    isRealPhoto: false,
  },
  {
    id: 'fallback-exterior',
    src: '/images/project-exterior-althan.jpg',
    thumb: '/images/project-exterior-althan.jpg',
    category: 'exterior',
    title: 'Contemporary Villa Elevation',
    area: 'Surat',
    alt: 'Representative modern bungalow exterior elevation with sandstone cladding, recessed timber louvers, and arched veranda overhang',
    isRealPhoto: false,
    tall: true,
  },
];

export const BEFORE_AFTER_PAIRS = [
  {
    id: 'living-transformation',
    title: '3BHK Living Room Transformation',
    location: 'Dindoli, Surat',
    scope: 'Drag to reveal how our monochrome design concept transforms into a warm turnkey living room',
    // TODO: Replace beforeImage/afterImage with a matching real before/after construction pair and set beforeStyle: 'photo'
    beforeImage: '/images/project-living-dindoli.jpg',
    afterImage: '/images/project-living-dindoli.jpg',
    beforeLabel: 'Before · Design Concept',
    afterLabel: 'After · Turnkey Finish',
    beforeStyle: 'concept' as const,
  },
  {
    id: 'kitchen-transformation',
    title: 'Modular Kitchen Makeover',
    location: 'Vesu, Surat',
    scope: 'From initial planning draft to bespoke walnut, beige & brushed brass island kitchen',
    // TODO: Replace beforeImage/afterImage with a matching real before/after construction pair and set beforeStyle: 'photo'
    beforeImage: '/images/project-kitchen-vesu.jpg',
    afterImage: '/images/project-kitchen-vesu.jpg',
    beforeLabel: 'Before · Concept Draft',
    afterLabel: 'After · Modular Finish',
    beforeStyle: 'concept' as const,
  },
];

export interface ReviewItem {
  author: string;
  badge?: string;
  rating: number;
  text: string;
}

export const REVIEWS: ReviewItem[] = [
  {
    author: 'Manjit Singh Rajput',
    badge: '3BHK Home · Dindoli',
    rating: 5,
    text: 'Very good work. I recently got the interiors of my 3BHK home in Dindoli done. Akruti Interiors Surat does really good work.',
  },
  {
    author: 'Jash Jariwala',
    badge: 'Homeowner · Surat',
    rating: 5,
    text: 'We chose Akruti Interiors for our home and the overall experience was great. The team understood our taste and planned everything well. We could share our ideas and they helped implement them practically. Highly recommended.',
  },
  {
    author: 'Aastha',
    badge: 'Homeowner · Surat',
    rating: 5,
    text: 'Really happy with how our home turned out! The team understood our preferences and made the whole process smooth.',
  },
  {
    author: 'Piyush',
    badge: 'Local Guide · 4BHK Flat',
    rating: 5,
    text: "Finding someone who can balance aesthetics with everyday practicality isn't easy, and she nailed both for our 4BHK flat. She listened carefully to our requirements from design to final build.",
  },
  {
    author: 'madhusudan rathi',
    badge: 'Verified Google Review',
    rating: 5,
    text: 'Very nice designing. Very prompt service. The vendors and agencies are also very cooperative.',
  },
  {
    author: 'Karan Bhagat',
    badge: 'Verified Google Review',
    rating: 5,
    text: 'Very professional and good work.',
  },
];
