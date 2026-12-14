import { classes, type ClassType } from "@/content/classes";
import { site } from "@/content/site";

export const abs = (path = "/") => new URL(path, site.url).toString();

export function organizationSchema() {
  return {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "EducationalOrganization"],
    "@id": abs("/#business"),
    name: site.legalName,
    alternateName: site.name,
    description:
      "Music production lessons in Salisbury, Wiltshire, from an award-winning producer and writer. 1-2-1 sessions in the studio, online or at home, group weekends and workshops in Ableton Live and Logic Pro.",
    url: abs("/"),
    email: site.email,
    ...(site.phone && { telephone: site.phone }),
    image: abs("/opengraph-image"),
    priceRange: "££",
    address: {
      "@type": "PostalAddress",
      ...(site.address.street && { streetAddress: site.address.street }),
      addressLocality: site.address.locality,
      addressRegion: site.address.region,
      ...(site.address.postcode && { postalCode: site.address.postcode }),
      addressCountry: site.address.country,
    },
    geo: { "@type": "GeoCoordinates", latitude: site.geo.lat, longitude: site.geo.lng },
    areaServed: site.areaServed.map((name) => ({ "@type": "Place", name })),
    sameAs: Object.values(site.socials).filter(Boolean),
    hasOfferCatalog: {
      "@type": "OfferCatalog",
      name: "Music production classes",
      itemListElement: classes.map((c) => ({
        "@type": "Offer",
        url: abs(`/classes/${c.slug}`),
        price: (c.pricePence / 100).toFixed(2),
        priceCurrency: "GBP",
        itemOffered: { "@id": abs(`/classes/${c.slug}#course`) },
      })),
    },
  };
}

export function courseSchema(c: ClassType) {
  const offer = {
    "@type": "Offer",
    category: "Paid",
    price: (c.pricePence / 100).toFixed(2),
    priceCurrency: "GBP",
    url: abs(`/book/${c.slug}`),
    availability: "https://schema.org/InStock",
  };
  return {
    "@context": "https://schema.org",
    "@type": "Course",
    "@id": abs(`/classes/${c.slug}#course`),
    name: `${c.name}: music production in Salisbury`,
    description: c.summary,
    provider: { "@id": abs("/#business") },
    inLanguage: "en-GB",
    offers: offer,
    hasCourseInstance:
      c.kind === "event"
        ? c.instances.map((inst) => ({
            "@type": "CourseInstance",
            ...(inst.title && { name: inst.title }),
            courseMode: "Onsite",
            startDate: inst.sessions[0],
            endDate: inst.sessions[inst.sessions.length - 1],
            location: { "@id": abs("/#business") },
            courseWorkload: `PT${c.durationMinutes * inst.sessions.length}M`,
          }))
        : {
            "@type": "CourseInstance",
            courseMode: c.slug === "online" ? "Online" : "Onsite",
            ...(c.slug !== "online" && { location: { "@id": abs("/#business") } }),
            courseWorkload: `PT${c.durationMinutes}M`,
          },
  };
}

export function faqSchema(items: { q: string; a: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };
}

export function breadcrumbSchema(trail: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      item: abs(t.path),
    })),
  };
}
