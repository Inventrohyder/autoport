import { withBase } from "@/lib/paths";

export const company = {
  name: "Autoports Freight Terminals",
  legalName: "Autoports Freight Terminals Ltd",
  tagline: "Your navigator in the logistics world",
  email: "info@autoportsfreight.com",
  phone: "+254 706 533 444",
  phoneHref: "tel:+254706533444",
  address: "Moi Avenue, P.O. Box 84834-80100, Mombasa, Kenya",
  instagram: "https://www.instagram.com/autoportske/",
  linkedin: "http://linkedin.com/company/autoports-freight-terminals-ltd/",
};

export const assets = {
  logo: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/6740530adb4f75e919296d7a_logo.svg",
  favicon: withBase("/favicon.svg"),
  hero: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/67225228bdbde66b696d4d2e_hero-01.avif",
  aboutHero: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/67225228bdbde66b696d4d2e_hero-01.avif",
  cfsHero: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/67225228bdbde66b696d4d2e_hero-01.avif",
  breakbulkHero: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/67225228bdbde66b696d4ddb_service-01.avif",
  projectHero: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/67225228bdbde66b696d4d49_service-03.avif",
  warehouseHero: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/67225228bdbde66b696d4dbf_about-03.avif",
  transportHero: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/67225228bdbde66b696d4de5_pricing-02.avif",
  footerMap: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/67225228bdbde66b696d4d7a_map-01.png",
  crane: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/67225228bdbde66b696d4d30_png-01.png",
  forklift: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/67225228bdbde66b696d4d78_png-02.png",
  container: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/67225228bdbde66b696d4dab_png-06.png",
};

export const navItems = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/services" },
  { label: "Insights", href: "/insights" },
  { label: "Contact", href: "/contact" },
];

export const authRoutes = [
  "log-in",
  "sign-up",
  "reset-password",
  "update-password",
  "access-denied",
  "user-account",
];

export const countries = ["South Sudan", "Uganda", "Kenya", "Tanzania", "Rwanda", "Burundi"];

export const supporters = [
  {
    name: "KPA",
    logo: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/6731c3fe237bb04d9144151a_KPA-logo.png",
    alt: "Kenya Ports Authority logo",
    size: "seal",
  },
  {
    name: "KRA",
    logo: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/6731c52ec9ab3a07a882a616_kra-logo-jpg.jpg",
    alt: "Kenya Revenue Authority logo",
    size: "seal-large",
  },
  {
    name: "NTSA",
    logo: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/6731c5a1bbabdbee1ed1f78f_ntsa-logo.svg",
    alt: "National Transport and Safety Authority logo",
    size: "wide",
  },
  {
    name: "KEBS",
    logo: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/6731c5b278c44a7dceccaee7_kebs_logo.png",
    alt: "Kenya Bureau of Standards logo",
    size: "wide",
  },
  {
    name: "Kenya Railways",
    logo: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/6731c712f2132a968b80e3a4_Kenya_Railways_logo.png",
    alt: "Kenya Railways logo",
    size: "seal",
  },
  {
    name: "KMA",
    logo: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/6731ca94f0339c484d9a0f73_kma-logo.webp",
    alt: "Kenya Maritime Authority logo",
    size: "wide",
  },
  {
    name: "Maersk",
    logo: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/6731c74f93b13f70b91ff877_maeu.svg",
    alt: "Maersk logo",
    size: "wide",
  },
  {
    name: "Diamond Shipping Services",
    logo: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/6731c75e74013549ee0aba8c_dss-logo.png",
    alt: "Diamond Shipping Services logo",
    size: "xwide",
    darkTreatment: "invert",
  },
  {
    name: "Hapag-Lloyd",
    logo: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/6731c7774c5cc651f2f6c65d_hapag-lloyd-logo.png",
    alt: "Hapag-Lloyd logo",
    size: "wide",
  },
  {
    name: "MSC",
    logo: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/6731c9717ddd3e6e498b33cd_msc-logo.svg.png",
    alt: "MSC logo",
    size: "seal-large",
    darkTreatment: "invert",
  },
  {
    name: "COSCO Shipping",
    logo: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/6731c98f831796a6f290a92b_cosco-logo.png",
    alt: "COSCO Shipping logo",
    size: "xwide",
    darkTreatment: "invert",
  },
  {
    name: "CMA CGM",
    logo: "https://cdn.prod.website-files.com/67225228bdbde66b696d4c58/6731c9a00dc297bd4be4ce63_cma-logo.svg",
    alt: "CMA CGM logo",
    size: "xwide",
    darkTreatment: "invert",
  },
] as const;

export const proofSignals = [
  {
    label: "Company-reported operating scale",
    value: "120K TEU capacity, 4.2M TEUs moved, 550K sq ft warehousing",
    source: "Official Autoports service pages",
    href: "/cfs",
  },
  {
    label: "Breakbulk capability",
    value: "Shed 7 & 8, berths 7 & 8, 6,000 MT dry-bulk discharge capability in 24 hours",
    source: "Official breakbulk page",
    href: "/breakbulk",
  },
  {
    label: "Public social presence",
    value: "LinkedIn and Instagram carry the Autoports tagline: Your navigator in the logistics world",
    source: "LinkedIn and Instagram profiles",
    href: company.linkedin,
  },
] as const;

export const services = [
  {
    number: "01",
    slug: "cfs",
    title: "CFS",
    short: "Container freight station services for fast cargo movement, secure handling, and port-adjacent efficiency.",
    hero: assets.cfsHero,
    headline: "Container freight solutions tailored to your cargo flow",
    subtitle: "Navigating the seas of logistics with a trusted container freight partner close to Mombasa port.",
    stats: [
      ["120K", "TEU capacity"],
      ["610K", "sq ft yard footprint"],
      ["< 1", "km from port"],
      ["4.2M", "TEU moved"],
    ],
    features: ["Efficient cargo handling", "Expert documentation support", "Secure storage solutions", "Real-time tracking"],
  },
  {
    number: "02",
    slug: "breakbulk",
    title: "Breakbulk",
    short: "Specialized handling for non-containerized cargo, heavy lifts, bulk consignments, and complex port operations.",
    hero: assets.breakbulkHero,
    headline: "Specialized services for breakbulk cargo",
    subtitle: "Heavy, irregular, or high-value cargo receives disciplined planning, equipment coordination, and careful supervision.",
    stats: [
      ["3.13M+", "MT handled"],
      ["610K", "sq ft footprint"],
      ["6000", "MT discharged in 24 hrs"],
    ],
    features: ["Bulk cargo handling", "Heavy equipment coordination", "Port discharge planning", "Cargo safety controls"],
  },
  {
    number: "03",
    slug: "project-logistics",
    title: "Project Logistics",
    short: "End-to-end planning for oversized, high-value, long-distance, and time-sensitive project cargo.",
    hero: assets.projectHero,
    headline: "Project logistics built around the mission",
    subtitle: "From route design to final handoff, Autoports aligns partners, documentation, and equipment for complex cargo moves.",
    stats: [
      ["10+", "project categories"],
      ["6+", "regional markets"],
      ["50+", "specialized moves"],
    ],
    features: ["Route planning", "Permits and coordination", "Risk controls", "Milestone visibility"],
  },
  {
    number: "04",
    slug: "warehousing",
    title: "Warehousing",
    short: "Secure, flexible warehousing with inventory discipline, API-ready systems, and regional reach.",
    hero: assets.warehouseHero,
    headline: "Warehousing that keeps inventory visible and moving",
    subtitle: "Storage, stock control, and value-added services designed for importers, exporters, and regional distributors.",
    stats: [
      ["550K", "sq ft storage"],
      ["WMS", "RFID and API ready"],
      ["3", "key logistics locations"],
    ],
    features: ["Inventory management", "Bonded storage", "Order staging", "Flexible storage programs"],
  },
  {
    number: "05",
    slug: "multimodal-transport",
    title: "Multimodal Transport",
    short: "Reliable ocean, road, and inland transport coordination for secure regional cargo movement.",
    hero: assets.transportHero,
    headline: "Multimodal transport across East Africa",
    subtitle: "Integrated port-to-destination movements across Kenya and neighboring markets with practical route visibility.",
    stats: [
      ["6", "regional markets"],
      ["24/7", "operations coordination"],
      ["1", "connected logistics plan"],
    ],
    features: ["Ocean freight coordination", "Road transport", "Inland destination planning", "Regional partner network"],
  },
] as const;

export function servicePath(slug: string) {
  return withBase(`/${slug}`);
}

export const timeline = [
  {
    year: "2012",
    title: "Our beginnings",
    body: "Autoports began with a commitment to cost-effective, reliable logistics services.",
  },
  {
    year: "2018",
    title: "Breakbulk acceleration",
    body: "The team expanded breakbulk handling within Mombasa port, including 6000 MT discharge performance in 24 hours.",
  },
  {
    year: "Today",
    title: "Regional logistics partner",
    body: "The business now serves importers, exporters, shipping lines, and project cargo operators across East Africa.",
  },
];
