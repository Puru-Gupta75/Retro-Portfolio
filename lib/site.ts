/**
 * Canonical site origin, used for metadata (canonical URLs, Open Graph,
 * sitemap). Set SITE_URL when a custom domain is added; until then the
 * Vercel-provided domain is used.
 */
export const SITE_URL = (process.env.SITE_URL || 'https://portfolio-puru-gupta.vercel.app').replace(/\/+$/, '');

export const SITE_NAME = 'Puru Gupta';

// Deliberately no job title: the positioning line is the owner's decision (D-3).
export const SITE_DESCRIPTION =
  'Portfolio of Puru Gupta: selected projects with case studies, experience, skills and contact details.';
