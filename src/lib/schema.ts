import { assets, company, countries, navItems, services } from "@/data/site";
import { withBase } from "@/lib/paths";

export type JsonLdNode = Record<string, unknown>;

type BreadcrumbItem = {
  name: string;
  path: string;
};

type StructuredDataInput = {
  siteUrl: string | URL;
  canonical: string;
  pageTitle: string;
  description: string;
  image: string;
  pathname: string;
  pageType?: string | string[];
  breadcrumbs?: readonly BreadcrumbItem[];
  mainEntity?: JsonLdNode;
  extraNodes?: readonly JsonLdNode[];
};

const audience =
  "Cargo owners, importers, exporters, freight forwarders, shipping lines, project cargo teams, and regional logistics operators";

export function toAbsoluteUrl(siteUrl: string | URL, pathOrUrl: string) {
  return new URL(withBase(pathOrUrl), siteUrl).toString();
}

export function safeJsonLd(data: unknown) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

function rootUrl(siteUrl: string | URL) {
  return toAbsoluteUrl(siteUrl, "/");
}

function organizationId(siteUrl: string | URL) {
  return `${rootUrl(siteUrl)}#organization`;
}

function websiteId(siteUrl: string | URL) {
  return `${rootUrl(siteUrl)}#website`;
}

function serviceId(siteUrl: string | URL, slug: string) {
  return `${toAbsoluteUrl(siteUrl, `/${slug}`)}#service`;
}

function pageId(canonical: string) {
  return `${canonical}#webpage`;
}

function reference(node: JsonLdNode) {
  return typeof node["@id"] === "string" ? { "@id": node["@id"] } : node;
}

function localBusiness(siteUrl: string | URL): JsonLdNode {
  return {
    "@type": ["Organization", "LocalBusiness"],
    "@id": organizationId(siteUrl),
    name: company.name,
    legalName: company.legalName,
    alternateName: "Autoports",
    slogan: company.tagline,
    description:
      "Port-adjacent freight terminal, CFS, breakbulk, warehousing, project logistics, and multimodal transport services from Mombasa across East Africa.",
    url: rootUrl(siteUrl),
    logo: assets.logo,
    image: [assets.hero, assets.aboutHero],
    email: company.email,
    telephone: company.phone,
    address: {
      "@type": "PostalAddress",
      streetAddress: "Moi Avenue, P.O. Box 84834-80100",
      addressLocality: "Mombasa",
      addressCountry: "KE",
    },
    areaServed: countries.map((country) => ({ "@type": "Country", name: country })),
    knowsAbout: services.map((service) => service.title),
    sameAs: [company.instagram, company.linkedin],
    contactPoint: [
      {
        "@type": "ContactPoint",
        contactType: "customer service",
        email: company.email,
        telephone: company.phone,
        areaServed: countries,
        availableLanguage: ["en"],
      },
    ],
    openingHoursSpecification: [
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
        opens: "08:00",
        closes: "18:00",
      },
      {
        "@type": "OpeningHoursSpecification",
        dayOfWeek: "Saturday",
        opens: "08:00",
        closes: "13:00",
      },
    ],
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Autoports freight services",
      itemListElement: services.map((service, index) => ({
        "@type": "Offer",
        position: index + 1,
        itemOffered: { "@id": serviceId(siteUrl, service.slug) },
      })),
    },
    potentialAction: createQuoteAction(siteUrl),
  };
}

function website(siteUrl: string | URL): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": websiteId(siteUrl),
    url: rootUrl(siteUrl),
    name: company.name,
    description: "Autoports Freight Terminals website for freight, cargo handling, warehousing, and logistics service requests.",
    inLanguage: "en",
    publisher: { "@id": organizationId(siteUrl) },
  };
}

export function createQuoteAction(siteUrl: string | URL): JsonLdNode {
  return {
    "@type": "QuoteAction",
    name: "Request a freight quote",
    target: toAbsoluteUrl(siteUrl, "/contact"),
    object: "CFS, breakbulk, warehousing, project logistics, or multimodal transport request",
    result: {
      "@type": "Thing",
      name: "Freight service response",
    },
  };
}

export function createServiceNode(siteUrl: string | URL, service: (typeof services)[number]): JsonLdNode {
  return {
    "@type": "Service",
    "@id": serviceId(siteUrl, service.slug),
    name: service.title,
    serviceType: service.title,
    description: service.short,
    url: toAbsoluteUrl(siteUrl, `/${service.slug}`),
    image: service.hero,
    provider: { "@id": organizationId(siteUrl) },
    areaServed: countries.map((country) => ({ "@type": "Country", name: country })),
    audience: {
      "@type": "BusinessAudience",
      audienceType: audience,
    },
    potentialAction: createQuoteAction(siteUrl),
  };
}

function serviceList(siteUrl: string | URL): JsonLdNode {
  return {
    "@type": "ItemList",
    "@id": `${rootUrl(siteUrl)}#service-list`,
    name: "Autoports Freight Terminals service lines",
    itemListOrder: "https://schema.org/ItemListOrderAscending",
    itemListElement: services.map((service, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: service.title,
      url: toAbsoluteUrl(siteUrl, `/${service.slug}`),
      item: { "@id": serviceId(siteUrl, service.slug) },
    })),
  };
}

function breadcrumbList(siteUrl: string | URL, canonical: string, breadcrumbs: readonly BreadcrumbItem[]): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    "@id": `${canonical}#breadcrumb`,
    itemListElement: breadcrumbs.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: toAbsoluteUrl(siteUrl, item.path),
    })),
  };
}

function normalizePath(pathname: string) {
  const withoutTrailing = pathname.replace(/\/$/, "");
  return withoutTrailing || "/";
}

function titleFromPath(pathname: string, pageTitle: string): string {
  const nav = navItems.find((item) => normalizePath(item.href) === normalizePath(pathname));
  if (nav) return nav.label;

  const service = services.find((item) => normalizePath(`/${item.slug}`) === normalizePath(pathname));
  if (service) return service.title;

  if (pathname.startsWith("/insights/")) return pageTitle.replace(` | ${company.name}`, "");
  return pageTitle.replace(` | ${company.name}`, "");
}

function inferBreadcrumbs(pathname: string, pageTitle: string): BreadcrumbItem[] {
  const path = normalizePath(pathname);
  if (path === "/") return [{ name: "Home", path: "/" }];

  const service = services.find((item) => normalizePath(`/${item.slug}`) === path);
  if (service) {
    return [
      { name: "Home", path: "/" },
      { name: "Services", path: "/services" },
      { name: service.title, path: `/${service.slug}` },
    ];
  }

  if (path.startsWith("/insights/")) {
    return [
      { name: "Home", path: "/" },
      { name: "Insights", path: "/insights" },
      { name: titleFromPath(pathname, pageTitle), path: pathname },
    ];
  }

  return [
    { name: "Home", path: "/" },
    { name: titleFromPath(pathname, pageTitle), path: pathname },
  ];
}

function inferPageType(pathname: string) {
  const path = normalizePath(pathname);
  if (path === "/about") return "AboutPage";
  if (path === "/contact") return "ContactPage";
  if (path === "/services" || path === "/insights") return "CollectionPage";
  return "WebPage";
}

function inferMainEntity(siteUrl: string | URL, pathname: string): JsonLdNode | undefined {
  const path = normalizePath(pathname);
  const service = services.find((item) => normalizePath(`/${item.slug}`) === path);
  if (service) return { "@id": serviceId(siteUrl, service.slug) };
  if (path === "/" || path === "/services") return serviceList(siteUrl);
  if (path === "/contact") return createQuoteAction(siteUrl);
  return undefined;
}

export function createArticleNode(input: {
  siteUrl: string | URL;
  canonical: string;
  title: string;
  description: string;
  publishDate: Date;
  category: string;
  service?: string;
}): JsonLdNode {
  return {
    "@type": "Article",
    "@id": `${input.canonical}#article`,
    headline: input.title,
    description: input.description,
    datePublished: input.publishDate.toISOString(),
    dateModified: input.publishDate.toISOString(),
    articleSection: input.category,
    keywords: [input.category, input.service, "freight logistics", "Mombasa"].filter(Boolean),
    mainEntityOfPage: { "@id": pageId(input.canonical) },
    author: { "@id": organizationId(input.siteUrl) },
    publisher: { "@id": organizationId(input.siteUrl) },
  };
}

export function buildStructuredData(input: StructuredDataInput): JsonLdNode {
  const breadcrumbs = input.breadcrumbs ?? inferBreadcrumbs(input.pathname, input.pageTitle);
  const mainEntity = input.mainEntity ?? inferMainEntity(input.siteUrl, input.pathname);
  const page: JsonLdNode = {
    "@type": input.pageType ?? inferPageType(input.pathname),
    "@id": pageId(input.canonical),
    url: input.canonical,
    name: input.pageTitle,
    headline: input.pageTitle,
    description: input.description,
    inLanguage: "en",
    isPartOf: { "@id": websiteId(input.siteUrl) },
    about: { "@id": organizationId(input.siteUrl) },
    primaryImageOfPage: input.image,
    breadcrumb: { "@id": `${input.canonical}#breadcrumb` },
    accessibilityFeature: ["alternativeText", "readingOrder", "structuralNavigation"],
    accessibilityControl: ["fullKeyboardControl", "fullMouseControl", "fullTouchControl"],
    accessibilityHazard: "none",
    accessibilitySummary:
      "Semantic page regions, descriptive links, image alternatives, visible focus states, and reduced-motion support are provided.",
    potentialAction: createQuoteAction(input.siteUrl),
  };

  if (mainEntity) page.mainEntity = reference(mainEntity);

  const shouldIncludeMainEntity = Boolean(mainEntity && (mainEntity["@type"] || typeof mainEntity["@id"] !== "string"));

  const graph = [
    localBusiness(input.siteUrl),
    website(input.siteUrl),
    ...services.map((service) => createServiceNode(input.siteUrl, service)),
    breadcrumbList(input.siteUrl, input.canonical, breadcrumbs),
    shouldIncludeMainEntity ? mainEntity : undefined,
    page,
    ...(input.extraNodes ?? []),
  ].filter(Boolean);

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}
