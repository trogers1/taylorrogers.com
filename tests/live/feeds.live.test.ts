import { createServer, type RequestListener } from 'node:http';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { publications } from '~/site';
import { loadWriting, postsInSection } from '~/writing/feed.server';

// Opt-in (`npm run test:live`): reads Taylor's real Substack feeds and serves
// the real production build. Needs network access; nothing is written anywhere.

describe('live Substack feeds', () => {
  it('every publication parses and has at least one post', async () => {
    const writing = await loadWriting();

    for (const publication of publications) {
      const feed = writing.feeds.find((f) => f.publication === publication.key);
      expect(feed, publication.name).toBeDefined();
      expect(feed?.posts.length, publication.name).toBeGreaterThan(0);
    }
  });
});

describe('production build', () => {
  let origin: string;
  let close: () => void;

  beforeAll(async () => {
    const built: unknown = await import(
      // Built by `npm run build`, which `npm run test:live` runs first.
      // @ts-expect-error -- build output has no type declarations
      '../../.vercel/output/functions/index.func/index.js'
    );
    if (
      typeof built !== 'object' ||
      built === null ||
      !('default' in built) ||
      typeof built.default !== 'function'
    ) {
      throw new Error('The production build does not export an Express app');
    }
    const server = createServer(built.default as RequestListener).listen(0);
    await new Promise<void>((resolve) => server.once('listening', resolve));
    const address = server.address();
    if (typeof address !== 'object' || address === null) {
      throw new Error('Test server is not listening on a TCP port');
    }
    origin = `http://localhost:${address.port}`;
    close = () => server.close();
  });

  afterAll(() => close());

  it('leads the front page with the newest essay', async () => {
    const writing = await loadWriting();
    const [newestEssay] = postsInSection({ writing, section: 'essays' });

    const response = await fetch(`${origin}/`);

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toContain('s-maxage=3600');
    expect(await response.text()).toContain(newestEssay.title);
  });

  it('lists every essay and poem in the archive', async () => {
    const writing = await loadWriting();

    const html = await (await fetch(`${origin}/writing`)).text();

    for (const post of [
      ...postsInSection({ writing, section: 'essays' }),
      ...postsInSection({ writing, section: 'verse' }),
    ]) {
      expect(html).toContain(post.url);
    }
  });

  it('serves the resume and about pages', async () => {
    for (const path of ['/resume', '/about']) {
      expect((await fetch(`${origin}${path}`)).status, path).toBe(200);
    }
  });
});
