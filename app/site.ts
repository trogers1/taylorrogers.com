// Site-wide configuration: identity, navigation and the Substack publications
// the front page and archive are built from.

export const site = {
  name: 'Taylor Rogers',
  location: 'Oakland, California',
  tagline: 'Essays and verse',
  github: 'https://github.com/trogers1',
  linkedin: 'https://www.linkedin.com/in/taylor-r-rogers',
  email: 'taylor.rea.rogers@gmail.com',
} as const;

export const sections = ['essays', 'verse', 'software'] as const;
export type Section = (typeof sections)[number];

export const sectionLabels = {
  essays: 'Essays',
  verse: 'Verse',
  software: 'Software',
} as const satisfies Record<Section, string>;

export const paths = {
  home: '/',
  writing: '/writing',
  about: '/about',
  resume: '/resume',
} as const;

type PublicationConfig = {
  key: string;
  name: string;
  section: Section;
  url: `https://${string}.substack.com`;
  // What a page does when this feed can't be loaded: fail with an error page,
  // or leave the publication off the page and log a feed alert.
  ifUnavailable: 'fail' | 'omit';
};

export const publications = [
  {
    key: 'performativelyhuman',
    name: 'Performatively Human',
    section: 'essays',
    url: 'https://performativelyhuman.substack.com',
    ifUnavailable: 'fail',
  },
  {
    key: 'dogearedpoetry',
    name: 'Dog-Eared Poetry',
    section: 'verse',
    url: 'https://dogearedpoetry.substack.com',
    ifUnavailable: 'fail',
  },
  {
    key: 'adevexperience',
    name: 'A Developer Experience',
    section: 'software',
    url: 'https://adevexperience.substack.com',
    // Only in the front page's "Elsewhere" strip, which can go without it.
    ifUnavailable: 'omit',
  },
] as const satisfies readonly PublicationConfig[];

export type Publication = (typeof publications)[number];
export type PublicationKey = Publication['key'];

// Substack creates a "Coming soon" welcome post in every new publication.
export const excludedPostSlugs: readonly string[] = ['coming-soon'];

export function getPublication({ key }: { key: PublicationKey }): Publication {
  const publication = publications.find((p) => p.key === key);
  if (!publication) {
    throw new Error(`Unknown publication "${key}"`);
  }
  return publication;
}

export function feedUrl({ publication }: { publication: Publication }) {
  return `${publication.url}/feed`;
}

export function subscribeUrl({ publication }: { publication: Publication }) {
  return `${publication.url}/subscribe`;
}

export const navigation = [
  { label: 'Front page', to: paths.home },
  { label: 'Writing', to: paths.writing },
  { label: 'About', to: paths.about },
  { label: 'Resume', to: paths.resume },
] as const;

// A profile link written the way it reads on a business card:
// "github.com/trogers1".
export function displayUrl({ url }: { url: string }) {
  const { hostname, pathname } = new URL(url);
  return `${hostname.replace(/^www\./, '')}${pathname}`;
}

export function pageMeta({
  title,
  description,
}: {
  title: string | null;
  description: string;
}) {
  return [
    { title: title ? `${title} · ${site.name}` : site.name },
    { name: 'description', content: description },
  ];
}

const apMonths = [
  'Jan.',
  'Feb.',
  'March',
  'April',
  'May',
  'June',
  'July',
  'Aug.',
  'Sept.',
  'Oct.',
  'Nov.',
  'Dec.',
] as const;

// Newspaper (AP) style, in UTC so the server and browser render the same text.
export function formatDate({ iso }: { iso: string }) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Invalid date "${iso}"`);
  }
  return `${apMonths[date.getUTCMonth()]} ${date.getUTCDate()}, ${date.getUTCFullYear()}`;
}
