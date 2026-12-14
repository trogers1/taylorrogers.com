import { decodeHTML } from 'entities';
import { XMLParser } from 'fast-xml-parser';
import {
  excludedPostSlugs,
  feedUrl,
  publications,
  type Publication,
  type PublicationKey,
  type Section,
} from '~/site';

export type Post = {
  publication: PublicationKey;
  section: Section;
  title: string;
  subtitle: string;
  url: string;
  slug: string;
  publishedAt: string;
  excerpt: string[];
};

export type Feed = {
  publication: PublicationKey;
  title: string;
  description: string;
  posts: Post[];
};

// What a list of posts needs: everything but the excerpt, which only the
// front page's lead story shows.
export type PostSummary = Omit<Post, 'excerpt'>;

export function summarize({ post }: { post: Post }): PostSummary {
  const { excerpt: _excerpt, ...summary } = post;
  return summary;
}

export type Writing = {
  feeds: Feed[];
  posts: Post[];
  // Publications left off because their feed failed (see ifUnavailable).
  omitted: Publication[];
};

export class FeedError extends Error {
  constructor({
    publication,
    problem,
  }: {
    publication: Publication;
    problem: string;
  }) {
    super(`${publication.name} feed (${feedUrl({ publication })}): ${problem}`);
    this.name = 'FeedError';
  }
}

export const excerptWordTarget = 70;

// A feed that hasn't answered by now fails the page rather than holding the
// request open until the platform times it out.
const feedTimeoutMs = 8000;

// A server instance reuses a feed it fetched this recently. The CDN cache in
// front usually answers first; this covers requests it can't (a new query
// string each time), so they can't make every request a Substack fetch.
export const feedReuseMs = 5 * 60 * 1000;

// Logged when a page goes out without a publication, for log alerts to match.
export const feedAlertTag = '[feed-alert]';

// Classes Substack puts on the paragraphs of its own widgets (the "Subscribe
// now" button and the "Thanks for reading…" box), which aren't the author's prose.
const substackWidgetClasses = ['button-wrapper', 'cta-caption'] as const;

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  parseTagValue: false,
  trimValues: true,
  // decodeHTML in requireText is the one place entities are decoded.
  processEntities: false,
  isArray: (name) => name === 'item',
});

function requireText({
  value,
  field,
  publication,
}: {
  value: unknown;
  field: string;
  publication: Publication;
}): string {
  if (typeof value !== 'string') {
    throw new FeedError({
      publication,
      problem: `expected ${field} to be text, got ${JSON.stringify(value)}`,
    });
  }
  return decodeHTML(value);
}

// Substack subtitles are optional; an empty subtitle comes through as "".
function optionalText({
  value,
  field,
  publication,
}: {
  value: unknown;
  field: string;
  publication: Publication;
}): string {
  if (value === undefined || value === '') {
    return '';
  }
  return requireText({ value, field, publication });
}

function htmlToText({ html }: { html: string }) {
  // A line break separates words (verse uses them); other tags are inline.
  // Footnote markers are dropped: the excerpt doesn't carry the footnotes, and
  // as plain text a marker runs into the word before it ("1990s1").
  const text = html
    .replace(/<a\s[^>]*class="footnote-anchor"[^>]*>[\s\S]*?<\/a>/gi, '')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '');
  return decodeHTML(text).replace(/\s+/g, ' ').trim();
}

// The opening paragraphs of a post, enough to run as a front-page excerpt.
function excerptFrom({ html }: { html: string }) {
  const paragraphs: string[] = [];
  let words = 0;
  for (const match of html.matchAll(/<p(\s[^>]*)?>([\s\S]*?)<\/p>/g)) {
    const attributes = match[1] ?? '';
    if (substackWidgetClasses.some((name) => attributes.includes(name))) {
      continue;
    }
    const text = htmlToText({ html: match[2] });
    if (text === '') {
      continue;
    }
    paragraphs.push(text);
    words += text.split(' ').length;
    if (words >= excerptWordTarget) {
      break;
    }
  }
  return paragraphs;
}

function newestFirst<T extends { publishedAt: string }>({
  posts,
}: {
  posts: T[];
}): T[] {
  return [...posts].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function parsePost({
  item,
  publication,
}: {
  item: unknown;
  publication: Publication;
}): Post {
  if (!isRecord(item)) {
    throw new FeedError({ publication, problem: 'has a malformed <item>' });
  }
  const url = requireText({ value: item.link, field: 'link', publication });
  const prefix = `${publication.url}/p/`;
  if (!url.startsWith(prefix)) {
    throw new FeedError({
      publication,
      problem: `post link "${url}" is not under ${prefix}`,
    });
  }

  const pubDate = requireText({
    value: item.pubDate,
    field: 'pubDate',
    publication,
  });
  const publishedAt = new Date(pubDate);
  if (Number.isNaN(publishedAt.getTime())) {
    throw new FeedError({
      publication,
      problem: `post "${url}" has an invalid pubDate "${pubDate}"`,
    });
  }

  const content = requireText({
    value: item['content:encoded'],
    field: 'content:encoded',
    publication,
  });

  return {
    publication: publication.key,
    section: publication.section,
    title: requireText({ value: item.title, field: 'title', publication }),
    subtitle: optionalText({
      value: item.description,
      field: 'description',
      publication,
    }),
    url,
    slug: url.slice(prefix.length),
    publishedAt: publishedAt.toISOString(),
    excerpt: excerptFrom({ html: content }),
  };
}

export function parseSubstackFeed({
  xml,
  publication,
}: {
  xml: string;
  publication: Publication;
}): Feed {
  let document: unknown;
  try {
    document = parser.parse(xml, true);
  } catch (error) {
    throw new FeedError({
      publication,
      problem: `is not valid XML (${error instanceof Error ? error.message : String(error)})`,
    });
  }

  const rss = isRecord(document) ? document.rss : undefined;
  const channel = isRecord(rss) ? rss.channel : undefined;
  if (!isRecord(channel)) {
    throw new FeedError({ publication, problem: 'has no <rss><channel>' });
  }
  const items: unknown = channel.item ?? [];
  if (!Array.isArray(items)) {
    throw new FeedError({ publication, problem: 'has malformed <item>s' });
  }

  const posts = newestFirst({
    posts: items
      .map((item: unknown) => parsePost({ item, publication }))
      .filter((post) => !excludedPostSlugs.includes(post.slug)),
  });

  return {
    publication: publication.key,
    title: requireText({
      value: channel.title,
      field: 'channel title',
      publication,
    }),
    description: optionalText({
      value: channel.description,
      field: 'channel description',
      publication,
    }),
    posts,
  };
}

async function fetchFeed({
  publication,
}: {
  publication: Publication;
}): Promise<Feed> {
  const url = feedUrl({ publication });
  let response: Response;
  let xml: string;
  try {
    response = await fetch(url, {
      headers: { accept: 'application/rss+xml, application/xml' },
      signal: AbortSignal.timeout(feedTimeoutMs),
    });
    // The timeout covers reading the body too.
    xml = await response.text();
  } catch (error) {
    if (error instanceof DOMException && error.name === 'TimeoutError') {
      throw new FeedError({
        publication,
        problem: `did not respond within ${feedTimeoutMs} ms`,
      });
    }
    throw new FeedError({
      publication,
      problem: `could not be fetched (${error instanceof Error ? error.message : String(error)})`,
    });
  }
  if (!response.ok) {
    throw new FeedError({
      publication,
      problem: `responded ${response.status} ${response.statusText}`,
    });
  }
  return parseSubstackFeed({ xml, publication });
}

const recentFeeds = new Map<
  PublicationKey,
  { feed: Feed; fetchedAt: number }
>();

// Failures aren't kept, so the next request tries the feed again.
async function recentFeed({
  publication,
}: {
  publication: Publication;
}): Promise<Feed> {
  const recent = recentFeeds.get(publication.key);
  if (recent && Date.now() - recent.fetchedAt < feedReuseMs) {
    return recent.feed;
  }
  const feed = await fetchFeed({ publication });
  recentFeeds.set(publication.key, { feed, fetchedAt: Date.now() });
  return feed;
}

// Every configured publication's posts, newest first. A failed feed fails the
// load unless its publication is configured to be omitted instead.
export async function loadWriting(): Promise<Writing> {
  const results = await Promise.allSettled(
    publications.map((publication) => recentFeed({ publication })),
  );
  const feeds: Feed[] = [];
  const omitted: Publication[] = [];
  results.forEach((result, index) => {
    const publication = publications[index];
    if (result.status === 'fulfilled') {
      feeds.push(result.value);
      return;
    }
    if (publication.ifUnavailable === 'fail') {
      throw result.reason;
    }
    console.error(
      `${feedAlertTag} ${publication.name} left off the page:`,
      result.reason,
    );
    omitted.push(publication);
  });
  return {
    feeds,
    posts: newestFirst({ posts: feeds.flatMap((feed) => feed.posts) }),
    omitted,
  };
}

export function findFeed({
  writing,
  publication,
}: {
  writing: Writing;
  publication: PublicationKey;
}): Feed {
  const feed = writing.feeds.find((f) => f.publication === publication);
  if (!feed) {
    throw new Error(`No feed loaded for publication "${publication}"`);
  }
  return feed;
}

export function postsInSection({
  writing,
  section,
}: {
  writing: Writing;
  section: Section;
}): Post[] {
  return writing.posts.filter((post) => post.section === section);
}

// Cache pages built from the feeds at the CDN for an hour, so a new post
// appears within the hour without a rebuild.
// Loaders attach these to successful results only, so a failed load is never
// cached. A page missing a publication is cached briefly, so it recovers soon
// after the feed does.
export function writingCacheHeaders({ writing }: { writing: Writing }) {
  return {
    'Cache-Control':
      writing.omitted.length === 0
        ? 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400'
        : 'public, max-age=0, s-maxage=300',
  };
}
