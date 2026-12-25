/* Centralized Dual-Entity E-E-A-T Configuration for Breast Calculator
 *
 * Strictly aligned with verified public ORCID & ResearchGate records:
 *   - Organization (#organization): Cryptomeria Apparel Ergonomics Lab (alternateName: Breast Calculator)
 *   - Person (#person): Liushan Tao (Cryptomeria), MA · PhD Candidate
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
    website: `${ORIGIN}/`,
  },
};

const PERSON = {
  id: `${ORIGIN}/about/liushan-tao/#person`,
  name: 'Liushan Tao',
  displayName: 'Liushan Tao (Cryptomeria), MA · PhD Candidate',
  alternateName: 'Cryptomeria',
  jobTitle: 'Founder & PhD Candidate, School of Fashion (Wuhan Textile University)',
  url: `${ORIGIN}/about/liushan-tao/`,
  affiliation: {
    '@type': 'CollegeOrUniversity',
    name: 'Wuhan Textile University',
  },
  alumniOf: {
    '@type': 'CollegeOrUniversity',
    name: 'London College of Fashion, University of the Arts London',
  },
  description:
    'Founder and technical reviewer at Cryptomeria Apparel Ergonomics Lab. MA graduate of London College of Fashion (University of the Arts London) and PhD Candidate at the School of Fashion, Wuhan Textile University, researching sports bra virtual simulation, apparel ergonomics, and personalized breast geometry modeling.',
  knowsAbout: [
    'Apparel Ergonomics',
    'Lingerie Structural Engineering',
    'Sports Bra Virtual Simulation',
    'Garment Pressure Distribution',
    'Geometric Cup-Volume Modeling',
    'International Bra Sizing Systems',
  ],
  externalProfiles: {
    orcid: 'https://orcid.org/0009-0008-5554-4087',
    researchGate: 'https://www.researchgate.net/scientific-contributions/Liushan-Tao-2347558991',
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
    jobTitle: PERSON.jobTitle,
    description: PERSON.description,
    url: PERSON.url,
    affiliation: PERSON.affiliation,
    alumniOf: PERSON.alumniOf,
    knowsAbout: PERSON.knowsAbout,
    worksFor: { '@id': ORGANIZATION.id },
  };
  const sameAs = getValidSameAs(PERSON.externalProfiles);
  if (sameAs.length) person.sameAs = sameAs;
  return person;
}

function buildReviewedByRef() {
  if (AUTHOR_MODE === 'A') {
    const ref = {
      '@type': 'Person',
      '@id': PERSON.id,
      name: PERSON.name,
      alternateName: PERSON.alternateName,
      jobTitle: PERSON.jobTitle,
      url: PERSON.url,
      affiliation: PERSON.affiliation,
      alumniOf: PERSON.alumniOf,
      worksFor: {
        '@type': 'Organization',
        '@id': ORGANIZATION.id,
        name: ORGANIZATION.name,
      },
    };
    const sameAs = getValidSameAs(PERSON.externalProfiles);
    if (sameAs.length) ref.sameAs = sameAs;
    return ref;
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
    return `${prefix} <a href="/about/liushan-tao/">${PERSON.displayName}</a> <span>${ORGANIZATION.name}</span>`;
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
