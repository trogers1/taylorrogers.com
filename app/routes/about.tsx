import { Link } from 'react-router';
import type { Route } from './+types/about';
import { headline } from '~/career/career';
import profile from '~/images/profile.jpg';
import { getPublication, pageMeta, site } from '~/site';

const essays = getPublication({ key: 'performativelyhuman' });
const verse = getPublication({ key: 'dogearedpoetry' });

export function meta({}: Route.MetaArgs) {
  return pageMeta({
    title: 'About',
    description: `${site.name} writes essays and verse, and works as a ${headline.title}.`,
  });
}

export default function About() {
  return (
    <article className="mx-auto max-w-3xl pt-8">
      <p className="text-center text-sm smallcaps text-ink-muted">About</p>
      <h1 className="mt-1 text-center text-4xl font-medium">{site.name}</h1>
      <figure className="mx-auto mt-6 w-48">
        <img
          src={profile}
          alt="Taylor Rogers"
          width={192}
          height={192}
          className="aspect-square w-full border border-rule object-cover"
        />
      </figure>
      <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink-soft">
        <p>
          Taylor is a writer of both verse and prose. He writes essays on being
          a human in{' '}
          <a href={essays.url} className="italic">
            {essays.name}
          </a>
          , and reflections on poems in{' '}
          <a href={verse.url} className="italic">
            {verse.name}
          </a>
          . At home, you’ll find him making handmade espresso, baking sourdough
          bread, or spending time with his lovely wife, Savannah. He can also
          sometimes be found in the great outdoors, whenever he can find the
          time.
        </p>
        <p>
          Professionally, Taylor is a {headline.title} with ten years of
          experience, including three as an Engineering Manager and Tech Lead.
          Lately, he builds AI products: he helped take Lightcast’s MCP server
          from proof of concept to a production enterprise product. He’s
          passionate about creative problem-solving, business-focused
          engineering, and fostering a supportive, inclusive environment where
          excellence is the norm. He has also been a professional adventure
          sportsman.
        </p>
      </div>
      <p className="mt-8 text-center smallcaps">
        <Link to="/resume" className="text-accent">
          Work and resume →
        </Link>
      </p>
    </article>
  );
}
