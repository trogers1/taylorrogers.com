import { Fragment } from 'react';
import { data } from 'react-router';
import type { Route } from './+types/writing';
import {
  pageMeta,
  publications,
  sectionLabels,
  site,
  subscribeUrl,
  type Section,
} from '~/site';
import { Elsewhere, PostEntry, SectionHeading } from '~/writing/components';
import {
  loadWriting,
  postsInSection,
  summarize,
  writingCacheHeaders,
  type PostSummary,
  type Writing,
} from '~/writing/feed.server';

export function meta({}: Route.MetaArgs) {
  return pageMeta({
    title: 'Essays and verse',
    description: `Every essay and poem ${site.name} has published, newest first.`,
  });
}

// Only a successful load carries cache headers; see writingCacheHeaders.
export function headers({ loaderHeaders }: Route.HeadersArgs) {
  return loaderHeaders;
}

function summaries({
  writing,
  section,
}: {
  writing: Writing;
  section: Section;
}) {
  return postsInSection({ writing, section }).map((post) =>
    summarize({ post }),
  );
}

export async function loader() {
  const writing = await loadWriting();
  return data(
    {
      essays: summaries({ writing, section: 'essays' }),
      verse: summaries({ writing, section: 'verse' }),
      software: summaries({ writing, section: 'software' }),
    },
    { headers: writingCacheHeaders({ writing }) },
  );
}

function Column({
  section,
  posts,
}: {
  section: Section;
  posts: PostSummary[];
}) {
  const sources = publications.filter((p) => p.section === section);
  return (
    <section>
      <SectionHeading id={section}>
        {sectionLabels[section]} ·{' '}
        <span className="italic">{sources.map((p) => p.name).join(', ')}</span>
      </SectionHeading>
      {posts.length > 0 ? (
        posts.map((post) => <PostEntry key={post.url} post={post} />)
      ) : (
        <p className="py-3 text-ink-soft italic">Nothing published yet.</p>
      )}
      <p className="mt-3 text-sm smallcaps">
        {sources.map((publication, index) => (
          <Fragment key={publication.key}>
            {index > 0 && ' · '}
            <a href={subscribeUrl({ publication })} className="text-accent">
              Subscribe to {publication.name} →
            </a>
          </Fragment>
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
          <Column section="essays" posts={essays} />
        </div>
        <div className="md:pl-7">
          <Column section="verse" posts={verse} />
        </div>
      </div>
      <Elsewhere posts={software} />
    </>
  );
}
