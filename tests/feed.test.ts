import { readFile } from 'node:fs/promises';
import { describe, expect, it } from 'vitest';
import { getPublication, type PublicationKey } from '~/site';
import {
  excerptWordTarget,
  FeedError,
  parseSubstackFeed,
} from '~/writing/feed.server';

// Fixtures are the real feeds of Taylor's three publications, captured
// 2026-12-10. tests/live/feeds.live.test.ts checks the live feeds still parse,
// which keeps these fixtures honest.
async function parseFixture({ key }: { key: PublicationKey }) {
  const xml = await readFile(
    new URL(`./fixtures/${key}.xml`, import.meta.url),
    'utf8',
  );
  return parseSubstackFeed({ xml, publication: getPublication({ key }) });
}

describe('parseSubstackFeed', () => {
  it('reads an essay with its subtitle, date and opening paragraphs', async () => {
    const feed = await parseFixture({ key: 'performativelyhuman' });

    expect(feed.title).toBe('Performatively Human');
    expect(feed.description).toBe('Thoughts on being a human');
    expect(feed.posts).toHaveLength(1);
    const [post] = feed.posts;
    expect(post).toMatchObject({
      publication: 'performativelyhuman',
      section: 'essays',
      title: 'The Game',
      subtitle: 'A Framework for living as a Human with Other Humans',
      url: 'https://performativelyhuman.substack.com/p/the-game',
      slug: 'the-game',
      publishedAt: '2026-10-31T21:03:24.000Z',
    });
    expect(post.excerpt[0]).toMatch(/^Let’s talk about “success\.”/);
    expect(post.excerpt[1]).toBe(
      'Let’s start with a bit of a thought experiment.',
    );
    expect(post.excerpt.join(' ')).not.toContain('Subscribe for free');
    expect(post.excerpt.join(' ').split(' ').length).toBeGreaterThanOrEqual(
      excerptWordTarget,
    );
  });

  it('leaves out Substack’s "Coming soon" welcome post', async () => {
    const feed = await parseFixture({ key: 'performativelyhuman' });

    expect(feed.posts.map((post) => post.title)).not.toContain('Coming soon');
  });

  it('orders posts newest first and decodes quotes in subtitles', async () => {
    const feed = await parseFixture({ key: 'dogearedpoetry' });

    expect(feed.posts.map((post) => [post.title, post.subtitle])).toEqual([
      [
        'Vignette #2',
        'A reflection and a poem: "Portrait of a Friend" by Marion Strobel',
      ],
      [
        'Vignette #1',
        'A reflection and a poem: "The Men That Don\'t Fit In," by Robert Service',
      ],
    ]);
    expect(feed.posts.every((post) => post.section === 'verse')).toBe(true);
  });

  it('reads the software publication', async () => {
    const feed = await parseFixture({ key: 'adevexperience' });

    expect(feed.posts).toEqual([
      expect.objectContaining({
        section: 'software',
        title: 'Software Is Entering Its Impressionist Period',
        subtitle: "Welcome to Software's Modern Art Era",
        publishedAt: '2026-02-03T14:55:51.000Z',
      }),
    ]);
  });

  describe('hand-built feeds', () => {
    const publication = getPublication({ key: 'performativelyhuman' });
    // Each field is the item's whole XML element, so a case can replace one
    // with something malformed or leave it out ('').
    const item = ({
      title = '<title>A post</title>',
      link = `<link>${publication.url}/p/a-post</link>`,
      pubDate = '<pubDate>Sat, 31 Oct 2026 21:03:24 GMT</pubDate>',
      content = '<content:encoded><![CDATA[<p>Hello.</p>]]></content:encoded>',
    }: {
      title?: string;
      link?: string;
      pubDate?: string;
      content?: string;
    }) => `<item>${title}${link}${pubDate}${content}</item>`;
    const rss = ({ items }: { items: string }) =>
      `<?xml version="1.0"?><rss xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><title>${publication.name}</title>${items}</channel></rss>`;

    it('accepts a well-formed item', () => {
      expect(
        parseSubstackFeed({ xml: rss({ items: item({}) }), publication }).posts,
      ).toHaveLength(1);
    });

    it('keeps words on either side of a line break apart', () => {
      const xml = rss({
        items: item({
          content:
            '<content:encoded><![CDATA[<p>The first line<br>the <em>second</em>.</p>]]></content:encoded>',
        }),
      });

      expect(parseSubstackFeed({ xml, publication }).posts[0].excerpt).toEqual([
        'The first line the second.',
      ]);
    });

    it('leaves footnote markers out of the excerpt', () => {
      const xml = rss({
        items: item({
          content:
            '<content:encoded><![CDATA[<p>Since the 1990s<a class="footnote-anchor" data-component-name="FootnoteAnchorToDOM" id="footnote-anchor-1" href="#footnote-1" target="_self">1</a>, at least.</p>]]></content:encoded>',
        }),
      });

      expect(parseSubstackFeed({ xml, publication }).posts[0].excerpt).toEqual([
        'Since the 1990s, at least.',
      ]);
    });

    it('stops the excerpt once it reaches the target length', () => {
      const paragraph = `<p>${'word '.repeat(30)}</p>`;
      const xml = rss({
        items: item({
          content: `<content:encoded><![CDATA[${paragraph.repeat(5)}]]></content:encoded>`,
        }),
      });

      const [post] = parseSubstackFeed({ xml, publication }).posts;
      expect(post.excerpt).toHaveLength(Math.ceil(excerptWordTarget / 30));
    });

    it.each([
      ['an HTML error page', '<html><body>Rate limited</body></html>'],
      ['a feed without a channel', '<rss></rss>'],
      [
        'a post linking to another site',
        rss({
          items: item({ link: '<link>https://example.com/p/a-post</link>' }),
        }),
      ],
      [
        'a post whose link is not text',
        rss({ items: item({ link: '<link><a>x</a></link>' }) }),
      ],
      [
        'a post with an unreadable date',
        rss({ items: item({ pubDate: '<pubDate>yesterday</pubDate>' }) }),
      ],
      ['a post without a title', rss({ items: item({ title: '' }) })],
      ['a post without content', rss({ items: item({ content: '' }) })],
    ])('throws a FeedError for %s', (_case, xml) => {
      expect(() => parseSubstackFeed({ xml, publication })).toThrow(FeedError);
    });
  });
});
