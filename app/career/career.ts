// Taylor's career history: the single source for the /resume page.
// Keep it in step with the PDF resume. No customer names, revenue or
// pipeline figures, or internal codenames: they aren't public.

export type Role = {
  title: string;
  organization: string;
  organizationNote?: string;
  location: string;
  start: string;
  end: string;
  highlights: readonly string[];
};

export type Education = {
  degrees: readonly string[];
  institution: string;
  years: string;
};

export const headline = {
  title: 'Staff Software Engineer',
  // Resume style (abbreviated state, work arrangement); site.location is the
  // masthead's dateline form of the same city.
  location: 'Oakland, CA · Remote',
  statement: 'Builds AI products that hold up in production',
  summary:
    'Ten years of engineering, including three as an Engineering Manager and Tech Lead.',
} as const;

export const roles = [
  {
    title: 'Staff Software Engineer',
    organization: 'Lightcast',
    location: 'Remote',
    start: 'May 2025',
    end: 'present',
    highlights: [
      "One of two primary engineers who took Lightcast's MCP (Model Context Protocol) server from proof of concept to a production enterprise product that gives AI agents direct access to Lightcast labor market data.",
      'Led an AI-agent-assisted rewrite of the Go proof of concept into TypeScript, designing JSON-schema-first tools, OpenAPI type generation and a generic tool architecture.',
      'Built and ran the infrastructure: Terraform, AWS ECS autoscaling, caching and Postgres.',
      'Designed and shipped identity and access: Auth0 organizations and roles, OAuth, API keys, usage quotas and metering, and an admin dashboard.',
      'Built the quality systems: behavioral and end-to-end tests, evals in CI and 91% test coverage. In production: about 114,000 tool calls in 90 days, 98.9% success for human callers and about 20 ms median overhead.',
      "Wrote 44% of the project's merged feature merge requests, more than anyone else on the team.",
      'MCP powers Lightcast\'s public whitepaper, "When AI Meets Lightcast Data": connecting AI models to it improved 87% of answers and raised answer quality from 57 to 82 out of 100.',
      'In 2025, technical lead on Talent Transform, an enterprise SaaS platform integrating Lightcast data with HRIS systems like Workday: built Company Datastore v2 and a recommendations engine, moved services to Docker on ECS/Fargate and led the migration to GitHub.',
    ],
  },
  {
    title: 'Engineering Manager and Technical Lead',
    organization: 'Lightcast',
    organizationNote: 'formerly Emsi Burning Glass',
    location: 'Remote',
    start: 'May 2022',
    end: 'May 2025',
    highlights: [
      'Managed up to 8 engineers across three teams and products (SkillFit, Ask Lightcast and Talent Transform) as both Engineering Manager and Technical Lead.',
      'Led Ask Lightcast, a new LLM-based product, from nothing to MVP in about a month, and secured a 50x rate-limit increase from OpenAI.',
      "Increased a majority-junior team's velocity by 90%.",
      'Cut CI/CD deployment time by 80%.',
      'Cut new-hire time-to-first-commit on a tech-debt-heavy project from over a week to under a day.',
      'Cut infrastructure costs for a SaaS offering by about 50% after taking ownership of the project.',
      'Designed the event logging patterns and observability architecture used by every full-stack TypeScript team at the company.',
      "Co-wrote the company's engineering career ladder and organized Lightning Talks for the Application Development department.",
    ],
  },
  {
    title: 'Software Engineer',
    organization: 'Trustpilot',
    location: 'Edinburgh, UK',
    start: 'June 2021',
    end: 'Dec. 2021',
    highlights: [
      'Supported and extended over 100 mission-critical AWS microservices.',
      'Introduced testing guidelines and best practices while finding and fixing hundreds of previously unknown bugs.',
      'Introduced Agile and Scrum processes and refocused the team on testing and documentation.',
    ],
  },
  {
    title: 'Software Engineer (React)',
    organization: 'Insights',
    location: 'Dundee, UK',
    start: 'Nov. 2020',
    end: 'May 2021',
    highlights: [
      'Devised cross-team processes to increase collaboration and efficiency.',
      "Designed and built features in React and TypeScript, including the application's frontend permissions architecture.",
    ],
  },
  {
    title: 'Full Stack Software Engineer',
    organization: 'Emsi',
    organizationNote: 'later Lightcast',
    location: 'Moscow, ID',
    start: 'Sept. 2018',
    end: 'Sept. 2020',
    highlights: [
      'Engineered features for a student-centric SaaS product with React, Redux, AWS Lambda and REST APIs.',
    ],
  },
  {
    title: 'Software Developer and Assistant Data Manager',
    organization: 'University of Idaho',
    location: 'Moscow, ID',
    start: 'Sept. 2016',
    end: 'Sept. 2018',
    highlights: [
      'Designed and built a Flask web application, database schema and REST API to automate data management tasks, with minimal oversight.',
      "Wrote Python tools to automate research data management, including improving a prototype algorithm's speed by 85%.",
    ],
  },
] as const satisfies readonly Role[];

export const education = [
  {
    degrees: ['Minor, Computer Science', 'Minor, Natural Resources'],
    institution: 'University of Idaho',
    years: '2016 – 2018',
  },
  {
    degrees: ['BA, History', 'BA, Spanish'],
    institution: 'University of Idaho',
    years: '2010 – 2014',
  },
] as const satisfies readonly Education[];

export type SkillGroup = {
  group: string;
  items: readonly string[];
};

export const skills = [
  {
    group: 'AI',
    items: [
      'MCP (Model Context Protocol)',
      'LLM products',
      'Evals',
      'AI-assisted development',
    ],
  },
  {
    group: 'Languages',
    items: ['TypeScript', 'JavaScript', 'Node.js', 'Python', 'SQL'],
  },
  {
    group: 'Infrastructure',
    items: ['AWS (ECS, Fargate, Lambda)', 'Terraform', 'Docker', 'Postgres'],
  },
  {
    group: 'Practice',
    items: [
      'Software architecture',
      'Testing',
      'Observability',
      'CI/CD',
      'Technical writing',
    ],
  },
  {
    group: 'Leadership',
    items: [
      'Engineering management',
      'Mentoring',
      'Career ladders',
      'Shape Up',
      'Public speaking',
    ],
  },
] as const satisfies readonly SkillGroup[];
