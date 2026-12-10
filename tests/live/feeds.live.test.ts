import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { publications } from '~/site';
import { findFeed, loadWriting, postsInSection } from '~/writing/feed.server';
import { startBuiltServer } from '../support/builtServer';

// Opt-in (`npm run test:live`): reads Taylor's real Substack feeds and serves
// the real production build. Needs network access; nothing is written anywhere.
// This is the only check against the real feeds; tests/build substitutes them.

describe('live Substack feeds', () => {
  it('every publication parses and has at least one post', async () => {
    const writing = await loadWriting();

    for (const publication of publications) {
      expect(
        findFeed({ writing, publication: publication.key }).posts.length,
        publication.name,
      ).toBeGreaterThan(0);
    }
  });
});

describe('production build', () => {
  let server: Awaited<ReturnType<typeof startBuiltServer>> | undefined;
  const origin = () => {
    if (!server) throw new Error('The built server did not start');
    return server.origin;
  };

  beforeAll(async () => {
    server = await startBuiltServer();
  });

  afterAll(async () => {
    await server?.close();
  });

  it('leads the front page with the newest essay', async () => {
    const writing = await loadWriting();
    const [newestEssay] = findFeed({
      writing,
      publication: 'performativelyhuman',
    }).posts;

    const response = await fetch(`${origin()}/`);

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toContain('s-maxage=3600');
    expect(await response.text()).toContain(newestEssay.url);
  });

  it('lists every essay and poem in the archive', async () => {
    const writing = await loadWriting();

    const html = await (await fetch(`${origin()}/writing`)).text();

    for (const post of [
      ...postsInSection({ writing, section: 'essays' }),
      ...postsInSection({ writing, section: 'verse' }),
    ]) {
      expect(html).toContain(post.url);
    }
  });

  it('serves the resume and about pages', async () => {
    for (const path of ['/resume', '/about']) {
      expect((await fetch(`${origin()}${path}`)).status, path).toBe(200);
    }
  });
});
