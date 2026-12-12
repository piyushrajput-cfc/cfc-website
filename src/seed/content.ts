/**
 * docs/BRIEF.md section 14 transcribed as typed data.
 * Rules: wording comes from the brief only; where the brief has no value the field is
 * omitted or empty. Nothing here is a placeholder.
 */

type Service = {
  title: string
  slug: 'renovation' | 'home-inventory' | 'infrastructure'
  tagline?: string
  summary?: string
  outcomeHeadline?: string
  ctaLabel?: string
  items: { heading: string; body?: string; anchor: string }[]
  steps: { title: string; body?: string }[]
  stepsConfirmed: boolean
  faqs: { question: string; answer: string }[]
}

type CaseStudy = {
  title: string
  slug: string
  client?: string
  city?: string
  state?: string
  scope?: string
  homes?: string
  start?: string
  end?: string
  featured: boolean
  relatedServiceSlugs: Service['slug'][]
}

type SeedJob = {
  jobId: string
  communityName?: string
  showName: boolean
  city: string
  state: string
  lat: number
  lng: number
  serviceType: 'infill' | 'skirting-decks'
  homes?: number
  caseStudySlug: string
}

const services: Service[] = [
  {
    title: 'Home Inventory',
    slug: 'home-inventory',
    tagline: 'Source, Set, Renovate',
    summary:
      'A dedicated team of Project Managers, in-house crews plus a network of reliable contractors for infill needs.',
    outcomeHeadline: 'Fill your vacant lots with move-in-ready homes',
    ctaLabel: 'Ready to fill your vacant lots?',
    items: [
      {
        heading: 'Sourcing new and used inventory',
        body: 'Acquires new and pre-owned homes from trusted suppliers to fill vacant lots faster and more cost-effectively.',
        anchor: 'sourcing-new-and-used-inventory',
      },
      {
        heading: 'Transport and set of homes',
        body: 'Placed, levelled and anchored to code, handled from permitting to final inspection.',
        anchor: 'transport-and-set-of-homes',
      },
      {
        heading: 'Utility connections and upgrades',
        body: 'Water, sewer, electrical and gas hookups.',
        anchor: 'utility-connections-and-upgrades',
      },
      {
        heading: 'Renovation of existing inventory',
        body: 'Flooring, cabinetry and exterior work, at a basic or high-end finish level.',
        anchor: 'renovation-of-existing-inventory',
      },
      { heading: 'Skirting, decks and steps installation', anchor: 'skirting-decks-and-steps-installation' },
    ],
    // Drafted only from the "Source, Set, Renovate" tagline and the item wording in 14.2.
    steps: [
      {
        title: 'Source',
        body: 'Acquires new and pre-owned homes from trusted suppliers to fill vacant lots faster and more cost-effectively.',
      },
      {
        title: 'Set',
        body: 'Placed, levelled and anchored to code, handled from permitting to final inspection.',
      },
      {
        title: 'Renovate',
        body: 'Flooring, cabinetry and exterior work, at a basic or high-end finish level.',
      },
    ],
    stepsConfirmed: false,
    faqs: [],
  },
  {
    title: 'Renovation',
    slug: 'renovation',
    summary: 'From a single-unit makeover to a full-community renovation.',
    items: [
      { heading: 'Structural repairs', anchor: 'structural-repairs' },
      { heading: 'Siding and roofing', anchor: 'siding-and-roofing' },
      { heading: 'Flooring', anchor: 'flooring' },
      { heading: 'Painting', anchor: 'painting' },
      { heading: 'Complete interior upgrades', anchor: 'complete-interior-upgrades' },
      { heading: 'Energy-efficiency improvements', anchor: 'energy-efficiency-improvements' },
    ],
    steps: [],
    stepsConfirmed: false,
    faqs: [],
  },
  {
    title: 'Infrastructure',
    slug: 'infrastructure',
    tagline: 'Water, Sewer, Drainage & More',
    ctaLabel: 'Ready to build better infrastructure?',
    items: [
      {
        heading: 'Water line repairs and installation',
        body: 'New lines, upgrades, fast repairs, to code.',
        anchor: 'water-line-repairs-and-installation',
      },
      {
        heading: 'Sewer line repairs and septic system design',
        body: 'Includes WWTP troubleshooting and site-specific septic design and installation.',
        anchor: 'sewer-line-repairs-and-septic-system-design',
      },
      {
        heading: 'Demolition and site preparation',
        body: 'Homes, buildings and roadways, plus debris removal and grading.',
        anchor: 'demolition-and-site-preparation',
      },
      { heading: 'Solar street lighting', anchor: 'solar-street-lighting' },
      {
        heading: 'Storm disaster response',
        body: 'Emergency repairs, debris removal and full restoration.',
        anchor: 'storm-disaster-response',
      },
    ],
    steps: [],
    stepsConfirmed: false,
    faqs: [],
  },
]

const caseStudies: CaseStudy[] = [
  {
    title: 'Oak Grove Infill Project',
    slug: 'oak-grove-infill',
    client: 'Oak Grove MHC',
    city: 'Albany',
    state: 'GA',
    scope:
      'Sourced and set used homes on 15 vacant lots, then renovated these plus 25+ existing vacant homes: 40+ homes in total, many 30–40 years old. Seven different CFC crews worked on site.',
    homes: '40+',
    start: 'Spring 2024',
    end: 'Fall 2025',
    featured: true,
    relatedServiceSlugs: ['home-inventory'],
  },
  {
    title: 'ACS Communities vacant-home turnaround',
    slug: 'acs-communities-turnaround',
    client: 'ACS Communities',
    scope:
      '7 vacant park-owned homes fully remodelled. Within a few months all 7 were occupied as tenant-owned homes, and the community reached 100% occupancy. Lead: Ryan Monroe.',
    homes: '7',
    featured: true,
    relatedServiceSlugs: ['renovation'],
  },
  {
    title: 'Blank Family Communities: skirting, decks and propane conversion',
    slug: 'blank-family-manteno',
    client: 'Blank Family Communities',
    city: 'Manteno',
    state: 'IL',
    scope:
      'About 1 week on site. Skirted 5 homes, built front and rear decks and steps, and converted gas appliances from natural gas to propane.',
    homes: '5',
    featured: true,
    relatedServiceSlugs: ['home-inventory'],
  },
  { title: 'Project #377', slug: 'project-377', featured: false, relatedServiceSlugs: ['renovation'] },
  { title: 'Project #408', slug: 'project-408', featured: false, relatedServiceSlugs: ['renovation'] },
  { title: 'Reno-ABR-14', slug: 'reno-abr-14', featured: false, relatedServiceSlugs: ['renovation'] },
]

const team = [
  {
    name: 'Sam Hales',
    role: 'CEO and Founder',
    bio: 'Private Equity Real Estate fund manager with $360M+ AUM. 15 years of real estate and management experience in distressed asset workouts, land development, redevelopment, and single-family and mobile home communities.',
    order: 1,
  },
  {
    name: 'Fletcher Alexander',
    role: 'Director of Operations',
    bio: "15+ years of project management in real estate, utility and urban planning. Started at CFC's sister organisation in 2020 as a Project Manager, then became Senior Project Manager at CFC. Promoted to Director of Operations in 2026.",
    order: 2,
  },
  {
    name: 'Ryan Monroe',
    role: 'Senior Project Manager',
    bio: 'Extensive residential construction experience. Moved exclusively into manufactured housing in 2022. Focus: utility/CAPEX projects, home acquisition and renovation.',
    order: 3,
  },
]

// Nick Najjar's written quote, copied word for word from the live /testimonials page (11 Dec 2026).
const lexicalParagraphs = (paragraphs: string[]) => ({
  root: {
    type: 'root',
    format: '' as const,
    indent: 0,
    version: 1,
    direction: 'ltr' as const,
    children: paragraphs.map((text) => ({
      type: 'paragraph',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: 'ltr' as const,
      textFormat: 0,
      children: [{ type: 'text', text, detail: 0, format: 0, mode: 'normal', style: '', version: 1 }],
    })),
  },
})

const testimonials = [
  {
    name: 'Nick Najjar',
    title: 'Owner',
    company: 'ACS Communities',
    quote: lexicalParagraphs([
      '\u201cAs the owner of ACS Communities, I can confidently say that working with Community First Construction and Ryan Monroe has been one of the best contracting experiences we\u2019ve had. Our portfolio had seven old park-owned homes that had been sitting vacant for far too long. Ryan and his team came in and fully remodeled all seven units. As a result, within just a few months, we went from vacancies to seven occupied, tenant-owned homes.',
      'In our industry, one of the biggest challenges is finding contractors who will not only start a project but actually finish it to 100% completion. Community First Construction delivered exactly what they promised\u2014on time and with quality. Thanks to their work, our community is now 100% occupied, which has made a huge impact on both the residents and our operations.',
      'I highly recommend Ryan and his team to any mobile home park owner dealing with vacant park-owned homes. They get the job done right, and the results speak for themselves.\u201d',
    ]),
    youtubeId: 'qsTQRAIQbuU',
    featured: true,
  },
]

const roles = [
  { title: 'Mobile Home Repair Technician', active: true },
  { title: 'Home Renovation Specialist', active: true },
]

const articles = [
  { title: 'Top 5 Mistakes Mobile Home Communities Make During Renovations', slug: 'top-5-renovation-mistakes' },
  {
    title: 'A 3-step winter defense plan: underbelly and skirting protection',
    slug: 'winter-defense-plan-underbelly-skirting',
  },
  { title: 'How to renovate a mobile home park step by step', slug: 'renovate-a-mobile-home-park-step-by-step' },
]

const jobs: SeedJob[] = [
  {
    jobId: 'sample-oak-grove',
    communityName: 'Oak Grove MHC',
    showName: true,
    city: 'Albany',
    state: 'GA',
    serviceType: 'infill',
    lat: 31.5785,
    lng: -84.1557,
    caseStudySlug: 'oak-grove-infill',
  },
  {
    jobId: 'sample-manteno',
    showName: false,
    city: 'Manteno',
    state: 'IL',
    serviceType: 'skirting-decks',
    lat: 41.2506,
    lng: -87.8314,
    homes: 5,
    caseStudySlug: 'blank-family-manteno',
  },
]

const siteSettings = {
  phone: '(865) 210-8012',
  phoneHref: 'tel:+18652108012',
  email: 'contact@communityfirstconstruction.com',
  address: '9111 Cross Park Drive, Suite D243, Knoxville, TN 37923',
  linkedinUrl: 'https://www.linkedin.com/company/community-first-construction/',
  tagline: 'We Renovate Homes',
  purpose: 'Transforming Homes. Elevating Communities. Building Value.',
  // Stand-in: the public Paycom jobs page embedded on the live /career page. Replace when CFC confirms its own URL.
  paycomJobsUrl: 'https://www.paycomonline.net/v4/ats/web.php/jobs?clientkey=BE791D67E4686F3397AFD6EE5C3D5150&fromClientSide=true',
  stats: [
    { label: 'Home renovations', y2024: 102, y2025: 99, y2025IsYearToDate: true },
    { label: 'Home sets', y2024: 119, y2025: 78, y2025IsYearToDate: true },
    { label: 'Completed projects', y2024: 221, y2025: 177, y2025IsYearToDate: true },
  ],
  whyCfc: [
    {
      heading: 'Competitive Pricing',
      body: 'Materials bought in bulk from preferred suppliers. In most cases the crew stays in one of the vacant units during the project, which cuts lodging costs and passes the savings to the client.',
    },
    {
      heading: 'Flexible Standards',
      body: "From a simple, basic renovation to high-end materials and finishes, matched to the client's standards.",
    },
    {
      heading: 'Professionalism & Transparency',
      body: "Communication throughout, plus a link to the project-management system (now Buildertrend's client portal) with real-time photos and status.",
    },
  ],
  values: [
    { name: 'Integrity', line: 'Honesty at all costs.' },
    { name: 'Servant Leadership', line: 'Service > Self.' },
    {
      name: 'Best Shot Attitude',
      line: "You can't always be the best, but you can always give it your best shot.",
    },
    { name: 'Grit', line: "Git 'er done." },
    { name: 'Extreme Ownership', line: 'What if it was your company?' },
    { name: 'Abundance Mentality', line: 'Creating value for others.' },
  ],
  problems: [
    { sentence: 'I have vacant lots to fill', serviceSlug: 'home-inventory' as const, anchor: undefined as string | undefined },
    { sentence: 'I have vacant or ageing homes to fix up', serviceSlug: 'renovation' as const, anchor: undefined },
    { sentence: 'My water, sewer or drainage is failing', serviceSlug: 'infrastructure' as const, anchor: undefined },
    { sentence: 'A storm damaged my community', serviceSlug: 'infrastructure' as const, anchor: 'storm-disaster-response' },
    {
      sentence: 'I need skirting, decks or steps',
      serviceSlug: 'home-inventory' as const,
      anchor: 'skirting-decks-and-steps-installation',
    },
  ],
  trust: [] as { label: string; detail?: string }[],
  crewCallout:
    'Do you have vacant inventory that needs fixing up? We have over 20 construction workers that travel throughout the continental US working on refurbishing manufactured homes to get them move-in ready.',
}

export const content = { services, caseStudies, team, testimonials, roles, articles, jobs, siteSettings }
