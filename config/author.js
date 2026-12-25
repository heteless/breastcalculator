/* Centralized Dual-Entity E-E-A-T Configuration for Breast Calculator
 *
 * AUTHOR_MODE:
 *   "A" = Named Founder & Technical Reviewer (Dr. Liushan Tao (Cryptomeria), PhD)
 *         paired with Organization entity (Cryptomeria Apparel Ergonomics Lab).
 *   "B" = Institutional entity only (Cryptomeria Apparel Ergonomics Lab).
 *
 * IMPORTANT:
 *   Replace TODO_FILL_REAL_URL values with verified live profile URLs only.
 *   getValidSameAs() strictly strips empty values and any TODO placeholder so
 *   unverified strings are NEVER emitted into production HTML or JSON-LD.
 */
'use strict';

const AUTHOR_MODE = 'A';
const ORIGIN = 'https://breastcalculator.com';

const ORGANIZATION = {
  id: `${ORIGIN}/#organization`,
  name: 'Cryptomeria Apparel Ergonomics Lab',
  alternateName: 'Breast Calculator',
  url: `${ORIGIN}/`,
  logoUrl: `${ORIGIN}/favicon.svg`,
  foundingDate: '2024',
  description:
    'Independent apparel ergonomics and lingerie structural engineering research lab publishing privacy-first bra fitting calculators, measurement geometry references, and garment construction guides.',
  contactUrl: `${ORIGIN}/about/`,
  externalProfiles: {
    // Replace with verified organization links when available; TODO values are never emitted.
    website: `${ORIGIN}/`,
  },
};

const PERSON = {
  id: `${ORIGIN}/about/dr-liushan-tao/#person`,
  name: 'Liushan Tao',
  displayName: 'Dr. Liushan Tao (Cryptomeria), PhD',
  alternateName: 'Dr. Cryptomeria',
  honorificPrefix: 'Dr.',
  honorificSuffix: 'PhD',
  jobTitle: 'Founder & PhD in Apparel Ergonomics and Lingerie Structural Engineering',
  credentialName: 'PhD in Apparel Design (Apparel Ergonomics & Lingerie Structural Engineering)',
  url: `${ORIGIN}/about/dr-liushan-tao/`,
  description:
    'Founder and technical reviewer at Cryptomeria Apparel Ergonomics Lab. PhD researcher specializing in breast biomechanics, garment pressure distribution, bra band/cup structural geometry, and sizing system engineering.',
  knowsAbout: [
    'Apparel Ergonomics',
    'Lingerie Structural Engineering',
    'Breast Biomechanics',
    'Garment Pressure Distribution',
    'Geometric Cup-Volume Modeling',
    'International Bra Sizing Systems',
  ],
  externalProfiles: {
    orcid: 'TODO_FILL_REAL_URL',
    googleScholar: 'TODO_FILL_REAL_URL',
    researchGate: 'TODO_FILL_REAL_URL',
    linkedin: 'TODO_FILL_REAL_URL',
  },
};

function getValidSameAs(profiles) {
  if (!profiles || typeof profiles !== 'object') return [];
  return Object.values(profiles).filter(
    (v) =>
      typeof v === 'string' &&
      /^https:\/\/[^\s]+$/i.test(v.trim()) &&
      !/TODO/i.test(v)
  );
}

function buildOrganizationSchema() {
  const org = {
    '@type': 'Organization',
    '@id': ORGANIZATION.id,
    name: ORGANIZATION.name,
    alternateName: ORGANIZATION.alternateName,
    url: ORGANIZATION.url,
    description: ORGANIZATION.description,
    foundingDate: ORGANIZATION.foundingDate,
    logo: {
      '@type': 'ImageObject',
      url: ORGANIZATION.logoUrl,
      width: 512,
      height: 512,
    },
    founder: { '@id': PERSON.id },
  };
  const sameAs = getValidSameAs(ORGANIZATION.externalProfiles).filter((u) => u !== ORGANIZATION.url);
  if (sameAs.length) org.sameAs = sameAs;
  return org;
}

function buildPersonSchema() {
  const person = {
    '@type': 'Person',
    '@id': PERSON.id,
    name: PERSON.name,
    alternateName: PERSON.alternateName,
    honorificPrefix: PERSON.honorificPrefix,
    honorificSuffix: PERSON.honorificSuffix,
    jobTitle: PERSON.jobTitle,
    description: PERSON.description,
    url: PERSON.url,
    hasCredential: {
      '@type': 'EducationalOccupationalCredential',
      credentialCategory: 'degree',
      name: PERSON.credentialName,
    },
    knowsAbout: PERSON.knowsAbout,
    worksFor: { '@id': ORGANIZATION.id },
  };
  const sameAs = getValidSameAs(PERSON.externalProfiles);
  if (sameAs.length) person.sameAs = sameAs;
  return person;
}

function buildReviewedByRef() {
  if (AUTHOR_MODE === 'A') {
    return {
      '@type': 'Person',
      '@id': PERSON.id,
      name: PERSON.name,
      alternateName: PERSON.alternateName,
      jobTitle: PERSON.jobTitle,
      url: PERSON.url,
      worksFor: {
        '@type': 'Organization',
        '@id': ORGANIZATION.id,
        name: ORGANIZATION.name,
      },
    };
  }
  return {
    '@type': 'Organization',
    '@id': ORGANIZATION.id,
    name: ORGANIZATION.name,
    url: ORGANIZATION.url,
  };
}

function buildPublisherRef() {
  return {
    '@type': 'Organization',
    '@id': ORGANIZATION.id,
    name: ORGANIZATION.name,
    alternateName: ORGANIZATION.alternateName,
    url: ORGANIZATION.url,
    logo: {
      '@type': 'ImageObject',
      url: ORGANIZATION.logoUrl,
      width: 512,
      height: 512,
    },
  };
}

function getReviewBylineHtml(prefix = 'Reviewed by') {
  if (AUTHOR_MODE === 'A') {
    return `${prefix} <a href="/about/dr-liushan-tao/">${PERSON.displayName}</a> <span>${ORGANIZATION.name}</span>`;
  }
  return `${prefix} <a href="/about/">${ORGANIZATION.name}</a>`;
}

module.exports = {
  AUTHOR_MODE,
  ORIGIN,
  ORGANIZATION,
  PERSON,
  getValidSameAs,
  buildOrganizationSchema,
  buildPersonSchema,
  buildReviewedByRef,
  buildPublisherRef,
  getReviewBylineHtml,
};
