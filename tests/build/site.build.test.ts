import { readFile } from 'node:fs/promises';
import {
  afterAll,
  afterEach,
  beforeAll,
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import {
  feedUrl,
  getPublication,
  publications,
  type Publication,
  type PublicationKey,
} from '~/site';
import {
  feedAlertTag,
  feedReuseMs,
  parseSubstackFeed,
} from '~/writing/feed.server';
import { startBuiltServer } from '../support/builtServer';

// Runs the production build (`npm run test:build` builds it first) through its
// real request path. Substack is the one thing substituted: the server's
// requests for the three feed URLs are answered from the captured fixtures in
// tests/fixtures, or with a failure a test chooses. That proves how the site
// renders and caches those feeds, not that the real feeds still look like this;
// `npm run test:live` checks that. The clock is the other thing controlled:
// after each test it moves past feedReuseMs, so every test fetches the feeds
// afresh instead of reusing the server's recently fetched copies.

type FeedReply = { status: number; body: string };

const realFetch = globalThis.fetch;
const fixtureXml = new Map<PublicationKey, string>();
let replies = new Map<string, FeedReply>();

function fixture({ publication }: { publication: Publication }) {
  const xml = fixtureXml.get(publication.key);
  if (xml === undefined) {
    throw new Error(`No fixture loaded for ${publication.key}`);
  }
  return xml;
}

function fixtureReplies(): Map<string, FeedReply> {
  return new Map(
    publications.map((publication) => [
      feedUrl({ publication }),
      { status: 200, body: fixture({ publication }) },
    ]),
  );
}

function replyWith({
  publication,
  reply,
}: {
  publication: Publication;
  reply: FeedReply;
}) {
  replies.set(feedUrl({ publication }), reply);
}

function fixturePosts({ publication }: { publication: Publication }) {
  return parseSubstackFeed({ xml: fixture({ publication }), publication })
    .posts;
}

let server: Awaited<ReturnType<typeof startBuiltServer>> | undefined;
const origin = () => {
  if (!server) throw new Error('The built server did not start');
  return server.origin;
};

beforeAll(async () => {
  for (const publication of publications) {
    fixtureXml.set(
      publication.key,
      await readFile(
        new URL(`../fixtures/${publication.key}.xml`, import.meta.url),
        'utf8',
      ),
    );
  }
  globalThis.fetch = async (input, init) => {
    const url =
      input instanceof Request ? input.url : new URL(String(input)).href;
    const reply = replies.get(url);
    if (reply) {
      return new Response(reply.body, { status: reply.status });
    }
    if (new URL(url).hostname.endsWith('.substack.com')) {
      throw new Error(`Unexpected Substack request in a test: ${url}`);
    }
    return realFetch(input, init);
  };
  vi.useFakeTimers({ toFake: ['Date'] });
  server = await startBuiltServer();
});

function passFeedReuseWindow() {
  vi.setSystemTime(Date.now() + feedReuseMs);
}

afterEach(() => {
  replies = fixtureReplies();
  passFeedReuseWindow();
});

afterAll(async () => {
  globalThis.fetch = realFetch;
  vi.useRealTimers();
  await server?.close();
});

describe('with every feed answering', () => {
  beforeAll(() => {
    replies = fixtureReplies();
  });

  it('leads the front page with the newest Performatively Human essay', async () => {
    const [lead] = fixturePosts({
      publication: getPublication({ key: 'performativelyhuman' }),
    });

    const response = await realFetch(`${origin()}/`);

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toContain('s-maxage=3600');
    const html = await response.text();
    expect(html).toContain(lead.url);
    expect(html).toContain('Continue reading on Substack');
  });

  it('lists every essay and poem in the archive', async () => {
    const response = await realFetch(`${origin()}/writing`);

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toContain('s-maxage=3600');
    const html = await response.text();
    const archived = publications.filter(
      (p) => p.section === 'essays' || p.section === 'verse',
    );
    for (const publication of archived) {
      for (const post of fixturePosts({ publication })) {
        expect(html).toContain(post.url);
      }
    }
  });

  it('caches the front page data requests made by in-app navigation', async () => {
    const response = await realFetch(`${origin()}/_.data`);

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toContain('s-maxage=3600');
  });
});

describe('when a feed fails', () => {
  beforeAll(() => {
    replies = fixtureReplies();
  });

  it.each(['/', '/_.data', '/writing', '/writing.data'])(
    '%s fails without being cached',
    async (path) => {
      replyWith({
        publication: getPublication({ key: 'dogearedpoetry' }),
        reply: { status: 503, body: 'Service Unavailable' },
      });

      const response = await realFetch(`${origin()}${path}`);

      expect(response.status).toBe(500);
      expect(response.headers.get('cache-control') ?? '').not.toContain(
        's-maxage',
      );
    },
  );
});

describe('when the newest essay has no text paragraphs', () => {
  beforeAll(() => {
    replies = fixtureReplies();
  });

  it('runs the headline and a link without an excerpt', async () => {
    const publication = getPublication({ key: 'performativelyhuman' });
    replyWith({
      publication,
      reply: {
        status: 200,
        body: `<?xml version="1.0"?><rss xmlns:content="http://purl.org/rss/1.0/modules/content/"><channel><title>${publication.name}</title><item><title>A photo essay</title><link>${publication.url}/p/a-photo-essay</link><pubDate>Sat, 31 Oct 2026 21:03:24 GMT</pubDate><content:encoded><![CDATA[<figure><img src="https://example.com/a.jpg"></figure>]]></content:encoded></item></channel></rss>`,
      },
    });

    const response = await realFetch(`${origin()}/`);

    expect(response.status).toBe(200);
    const html = await response.text();
    expect(html).toContain('A photo essay');
    expect(html).toContain('Continue reading on Substack');
  });
});

describe('when the software feed fails', () => {
  beforeAll(() => {
    replies = fixtureReplies();
  });

  it('leaves it off the front page and logs a feed alert', async () => {
    const publication = getPublication({ key: 'adevexperience' });
    const [softwarePost] = fixturePosts({ publication });
    replyWith({
      publication,
      reply: { status: 503, body: 'Service Unavailable' },
    });
    const consoleError = vi
      .spyOn(console, 'error')
      .mockImplementation(() => undefined);

    try {
      const response = await realFetch(`${origin()}/`);

      expect(response.status).toBe(200);
      expect(response.headers.get('cache-control')).toContain('s-maxage=300');
      const html = await response.text();
      expect(html).not.toContain(softwarePost.url);
      expect(html).not.toContain('Elsewhere:');
      expect(html).toContain('Work and resume');
      expect(consoleError).toHaveBeenCalledWith(
        expect.stringContaining(`${feedAlertTag} ${publication.name}`),
        expect.anything(),
      );
    } finally {
      consoleError.mockRestore();
    }
  });
});

describe('a recently fetched feed', () => {
  beforeAll(() => {
    replies = fixtureReplies();
  });

  it('is reused until feedReuseMs has passed', async () => {
    expect((await realFetch(`${origin()}/`)).status).toBe(200);
    replyWith({
      publication: getPublication({ key: 'dogearedpoetry' }),
      reply: { status: 503, body: 'Service Unavailable' },
    });

    expect((await realFetch(`${origin()}/`)).status).toBe(200);

    passFeedReuseWindow();
    expect((await realFetch(`${origin()}/`)).status).toBe(500);
  });
});
