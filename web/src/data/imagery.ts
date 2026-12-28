/**
 * Full-bleed imagery.
 *
 * Service slots carry self-hosted photographs (public/photos, sources in
 * ./photo-credits.md) over the generated art, which stays as the fallback
 * ground. Statement panels and page headers use the art alone;
 * `scripts/make-art.mjs` renders it.
 */

export interface Imagery {
  /** Optional. Absent means the generated art is the whole image. */
  photo?: string;
  /** Narrower source for small viewports. */
  photoSmall?: string;
  art: string;
  alt: string;
}

/**
 * Wide, dramatic moments — statement panels and page headers.
 *
 * The motif is chosen for the subject, never for variety. A routed board
 * sits behind "the software and the board it runs on" because that is
 * literally what the panel is about; the journal gets the typographic
 * motif because a journal is setting and measure.
 */
export const imagery = {
  statementDuality: { art: '/art/statement-duality.svg', alt: '' },
  statementTemplate: { art: '/art/statement-template.svg', alt: '' },
  headerWork: { art: '/art/header-work.svg', alt: '' },
  headerServices: { art: '/art/header-services.svg', alt: '' },
  headerAbout: { art: '/art/header-about.svg', alt: '' },
  headerJournal: { art: '/art/header-journal.svg', alt: '' },
  headerContact: { art: '/art/header-contact.svg', alt: '' },
  headerEstimate: { art: '/art/header-estimate.svg', alt: '' },
  headerLegal: { art: '/art/header-legal.svg', alt: '' },
} satisfies Record<string, Imagery>;

/**
 * One per service line, keyed by slug.
 *
 *   development  modules on a column grid — interfaces and their parts
 *   design       baseline grid, type masses, one drawn curve
 *   iot          a routed board, the one place electronics is the subject
 *   automation   a directed graph — steps, branches, arrows
 *   consultancy  axes and a plotted climb
 *   marketing    concentric reach from a point
 *   support      signal traces, read as uptime rather than as circuitry
 */
export const serviceImagery: Record<string, Imagery> = Object.fromEntries(
  ['development', 'design', 'iot', 'automation', 'consultancy', 'marketing', 'support'].map((slug) => [
    slug,
    { art: `/art/service-${slug}.svg`, photo: `/photos/service-${slug}.jpg`, alt: '' },
  ]),
);

export function serviceImage(slug: string): Imagery {
  return serviceImagery[slug] ?? { art: '/art/statement-duality.svg', alt: '' };
}
