import type { Route } from './+types/resume';
import { education, headline, roles, skills } from '~/career/career';
import { displayUrl, pageMeta, site } from '~/site';
import { SectionHeading } from '~/writing/components';

export function meta({}: Route.MetaArgs) {
  return pageMeta({
    title: 'Resume',
    description: `${site.name}, ${headline.title}. ${headline.statement}; ${headline.summary}`,
  });
}

const contactLinks = [
  { label: site.email, href: `mailto:${site.email}` },
  { label: displayUrl({ url: site.github }), href: site.github },
  { label: displayUrl({ url: site.linkedin }), href: site.linkedin },
] as const;

export default function Resume() {
  return (
    <>
      <header className="grid gap-6 pt-8 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <div>
          <p className="text-sm smallcaps text-ink-muted">
            {headline.title} · {headline.location}
          </p>
          <h1 className="mt-1 text-4xl leading-tight font-medium">
            {headline.statement}
          </h1>
          <p className="mt-2 text-lg text-ink-soft italic">
            {headline.summary}
          </p>
        </div>
        <address className="not-italic md:border-l md:border-rule md:pl-6">
          <p className="text-sm smallcaps text-ink-muted">Correspondence</p>
          <ul className="mt-1 space-y-0.5">
            {contactLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href}>{link.label}</a>
              </li>
            ))}
          </ul>
        </address>
      </header>

      <section className="mt-10">
        <SectionHeading>Experience</SectionHeading>
        {roles.map((role) => (
          <article
            key={`${role.title}-${role.start}`}
            className="border-b border-rule py-4 last:border-b-0"
          >
            <div className="flex flex-col justify-between gap-x-6 sm:flex-row sm:items-baseline">
              <h3 className="text-xl font-medium">
                {role.title},{' '}
                <span className="font-normal italic">{role.organization}</span>
                {'organizationNote' in role && (
                  <span className="text-base font-normal text-ink-muted">
                    {' '}
                    ({role.organizationNote})
                  </span>
                )}
              </h3>
              <p className="shrink-0 text-sm text-ink-muted">
                {role.start} – {role.end} · {role.location}
              </p>
            </div>
            <ul className="mt-2 list-disc space-y-1 pl-5 leading-relaxed text-ink-soft marker:text-ink-muted">
              {role.highlights.map((highlight) => (
                <li key={highlight}>{highlight}</li>
              ))}
            </ul>
          </article>
        ))}
      </section>

      <div className="mt-10 grid gap-10 md:grid-cols-2">
        <section>
          <SectionHeading>Skills</SectionHeading>
          <dl className="space-y-2">
            {skills.map((skill) => (
              <div key={skill.group}>
                <dt className="text-sm smallcaps text-ink-muted">
                  {skill.group}
                </dt>
                <dd className="text-ink-soft">{skill.items.join(' · ')}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <SectionHeading>Education</SectionHeading>
          {education.map((entry) => (
            <div key={entry.years} className="mb-3">
              <p className="font-medium">{entry.degrees.join(' · ')}</p>
              <p className="text-sm text-ink-muted">
                <span className="italic">{entry.institution}</span>,{' '}
                {entry.years}
              </p>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}
