import type { PropsWithChildren } from 'react';
import { Link } from 'react-router';
import { formatDate, getPublication, paths } from '~/site';
import type { PostSummary } from './feed.server';

export function SectionHeading({
  id,
  children,
}: PropsWithChildren<{ id?: string }>) {
  return (
    <h2
      id={id}
      className="mb-3 scroll-mt-6 border-b border-ink pb-1 text-base smallcaps"
    >
      {children}
    </h2>
  );
}

export function Dateline({ post }: { post: PostSummary }) {
  return (
    <p className="text-sm text-ink-muted">
      {getPublication({ key: post.publication }).name} ·{' '}
      <time dateTime={post.publishedAt}>
        {formatDate({ iso: post.publishedAt })}
      </time>
    </p>
  );
}

// One story in a list: headline, standfirst and dateline.
export function PostEntry({ post }: { post: PostSummary }) {
  return (
    <article className="border-b border-rule py-3 last:border-b-0">
      <h3 className="text-xl leading-snug font-medium">
        <a href={post.url} className="no-underline hover:underline">
          {post.title}
        </a>
      </h3>
      {post.subtitle && (
        <p className="mt-0.5 text-ink-soft italic">{post.subtitle}</p>
      )}
      <div className="mt-1">
        <Dateline post={post} />
      </div>
    </article>
  );
}

export function ResumeLink({ className }: { className?: string }) {
  return (
    <Link to={paths.resume} className={className}>
      Work and resume →
    </Link>
  );
}

// Writing kept off the front of the paper: software essays, plus the way to
// Taylor's work.
export function Elsewhere({ posts }: { posts: PostSummary[] }) {
  return (
    <aside className="mt-10 flex flex-col gap-2 border-t border-ink pt-3 text-sm text-ink-soft sm:flex-row sm:justify-between sm:gap-6">
      {posts.length > 0 && (
        <p>
          <span className="smallcaps">Elsewhere: </span>
          {posts.map((post, index) => (
            <span key={post.url}>
              {index > 0 && '; '}
              <a href={post.url} className="italic">
                {post.title}
              </a>
              , in {getPublication({ key: post.publication }).name}
            </span>
          ))}
        </p>
      )}
      <p className="shrink-0 smallcaps sm:ml-auto">
        <ResumeLink />
      </p>
    </aside>
  );
}
