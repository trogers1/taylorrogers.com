import type { Route } from './+types/writing';
import { pageMeta, publications, subscribeUrl, type Section } from '~/site';
import { Elsewhere, PostEntry, SectionHeading } from '~/writing/components';
import {
  loadWriting,
  postsInSection,
  writingCacheHeaders,
  type Post,
} from '~/writing/feed.server';

export function meta({}: Route.MetaArgs) {
  return pageMeta({
    title: 'Essays and verse',
    description:
      'Every essay and poem Taylor Rogers has published, newest first.',
  });
}

export function headers() {
  return writingCacheHeaders;
}

export async function loader() {
  const writing = await loadWriting();
  return {
    essays: postsInSection({ writing, section: 'essays' }),
    verse: postsInSection({ writing, section: 'verse' }),
    software: postsInSection({ writing, section: 'software' }),
  };
}

function Column({
  id,
  heading,
  section,
  posts,
}: {
  id: string;
  heading: string;
  section: Section;
  posts: Post[];
}) {
  const sources = publications.filter((p) => p.section === section);
  return (
    <section>
      <SectionHeading id={id}>
        {heading} ·{' '}
        <span className="italic">{sources.map((p) => p.name).join(', ')}</span>
      </SectionHeading>
      {posts.length > 0 ? (
        posts.map((post) => <PostEntry key={post.url} post={post} />)
      ) : (
        <p className="py-3 text-ink-soft italic">Nothing published yet.</p>
      )}
      <p className="mt-3 text-sm smallcaps">
        {sources.map((publication) => (
          <a
            key={publication.key}
            href={subscribeUrl({ publication })}
            className="text-accent"
          >
            Subscribe to {publication.name} →
          </a>
        ))}
      </p>
    </section>
  );
}

export default function Archive({ loaderData }: Route.ComponentProps) {
  const { essays, verse, software } = loaderData;
  return (
    <>
      <header className="pt-8 text-center">
        <p className="text-sm smallcaps text-ink-muted">The archive</p>
        <h1 className="mt-1 text-4xl font-medium">Essays and verse</h1>
        <p className="mt-2 text-ink-soft italic">
          Everything published, newest first. Each piece opens on Substack.
        </p>
      </header>
      <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-0">
        <div className="md:border-r md:border-rule md:pr-7">
          <Column
            id="essays"
            heading="Essays"
            section="essays"
            posts={essays}
          />
        </div>
        <div className="md:pl-7">
          <Column id="verse" heading="Verse" section="verse" posts={verse} />
        </div>
      </div>
      <Elsewhere posts={software} />
    </>
  );
}
