import { data } from 'react-router';
import type { Route } from './+types/home';
import { headline } from '~/career/career';
import {
  getPublication,
  pageMeta,
  sectionLabels,
  site,
  subscribeUrl,
} from '~/site';
import {
  Dateline,
  Elsewhere,
  PostEntry,
  SectionHeading,
} from '~/writing/components';
import {
  findFeed,
  loadWriting,
  postsInSection,
  summarize,
  writingCacheHeaders,
} from '~/writing/feed.server';

const leadPublication = getPublication({ key: 'performativelyhuman' });
const versePublication = getPublication({ key: 'dogearedpoetry' });

export function meta({}: Route.MetaArgs) {
  return pageMeta({
    title: null,
    description: `Essays and verse by ${site.name}: ${leadPublication.name}, ${versePublication.name}, and his work as a ${headline.title}.`,
  });
}

// Only a successful load carries cache headers; see writingCacheHeaders.
export function headers({ loaderHeaders }: Route.HeadersArgs) {
  return loaderHeaders;
}

export async function loader() {
  const writing = await loadWriting();
  const leadFeed = findFeed({ writing, publication: leadPublication.key });
  const [lead, ...moreEssays] = leadFeed.posts;
  if (!lead) {
    throw new Error(
      `${leadPublication.name} has no published essays to lead with`,
    );
  }
  return data(
    {
      lead,
      moreEssays: moreEssays.slice(0, 3).map((post) => summarize({ post })),
      verse: postsInSection({ writing, section: 'verse' })
        .slice(0, 3)
        .map((post) => summarize({ post })),
      software: postsInSection({ writing, section: 'software' }).map((post) =>
        summarize({ post }),
      ),
      leadFeed: { title: leadFeed.title, description: leadFeed.description },
    },
    { headers: writingCacheHeaders({ writing }) },
  );
}

export default function FrontPage({ loaderData }: Route.ComponentProps) {
  const { lead, moreEssays, verse, software, leadFeed } = loaderData;
  return (
    <>
      <div className="grid gap-8 pt-6 md:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] md:gap-0">
        <div className="md:border-r md:border-rule md:pr-7">
          <article>
            <p className="text-sm smallcaps text-accent">
              {leadPublication.name} · Essay
            </p>
            <h1 className="mt-1 text-4xl leading-tight font-medium sm:text-5xl">
              <a href={lead.url} className="no-underline hover:underline">
                {lead.title}
              </a>
            </h1>
            {lead.subtitle && (
              <p className="mt-2 text-xl text-ink-soft italic">
                {lead.subtitle}
              </p>
            )}
            <div className="mt-3">
              <Dateline post={lead} />
            </div>
            {/* A post can be all images or video; then there's no excerpt. */}
            {lead.excerpt.length > 0 && (
              <div className="mt-4 text-[1.0625rem] leading-relaxed text-ink-soft sm:columns-2 sm:gap-6 sm:[column-rule:1px_solid_var(--color-rule)]">
                {lead.excerpt.map((paragraph, index) => (
                  // Paragraphs may break across the columns; kept whole, a
                  // long one jumps to the next column and leaves a gap.
                  <p key={`${index}-${paragraph}`} className="mb-3">
                    {paragraph}
                  </p>
                ))}
              </div>
            )}
            <p className="mt-3 smallcaps">
              <a href={lead.url} className="text-accent">
                Continue reading on Substack →
              </a>
            </p>
          </article>

          {moreEssays.length > 0 && (
            <section className="mt-8">
              <SectionHeading>More essays</SectionHeading>
              {moreEssays.map((post) => (
                <PostEntry key={post.url} post={post} />
              ))}
            </section>
          )}
        </div>

        <div className="md:pl-7">
          <section className="bg-wash p-4">
            <p className="text-sm smallcaps text-ink-muted">The publication</p>
            <h2 className="mt-1 text-2xl font-medium">{leadFeed.title}</h2>
            {leadFeed.description && (
              <p className="mt-1 text-ink-soft italic">
                {/[.!?]$/.test(leadFeed.description)
                  ? leadFeed.description
                  : `${leadFeed.description}.`}
              </p>
            )}
            <a
              href={subscribeUrl({ publication: leadPublication })}
              className="mt-3 inline-block bg-ink px-3 py-1.5 text-sm smallcaps text-paper no-underline hover:bg-accent hover:text-paper"
            >
              Subscribe on Substack
            </a>
          </section>

          {verse.length > 0 && (
            <section className="mt-8">
              <SectionHeading>{sectionLabels.verse}</SectionHeading>
              {verse.map((post) => (
                <PostEntry key={post.url} post={post} />
              ))}
            </section>
          )}
        </div>
      </div>

      <Elsewhere posts={software} />
    </>
  );
}
