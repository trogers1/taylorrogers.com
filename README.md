# taylorrogers.com

The code for [Taylor Rogers's website](https://www.taylorrogers.com): a
broadsheet-style front page for Taylor's writing, plus a resume and an about
page.

The site doesn't host the writing itself. It reads Taylor's Substack
publications' RSS feeds when a page is requested and links each piece back to
Substack:

| Publication            | Section  | Where it appears                   |
| ---------------------- | -------- | ---------------------------------- |
| Performatively Human   | Essays   | Leads the front page; `/writing`   |
| Dog-Eared Poetry       | Verse    | Front page sidebar; `/writing`     |
| A Developer Experience | Software | The front page's "Elsewhere" strip |

The publications are configured in [`app/site.ts`](app/site.ts). If Performatively
Human's or Dog-Eared Poetry's feed fails, the page fails with an error. If A
Developer Experience's feed fails, the page leaves it out and logs a line
starting `[feed-alert]`; point a log alert at that tag.

## Stack

- [React Router 8](https://reactrouter.com/) in framework mode, server-rendered
  by an Express app ([`server/app.ts`](server/app.ts))
- Tailwind CSS 4, with the theme in [`app/app.css`](app/app.css)
- Vite 8, TypeScript 7, Vitest
- Node 26 (see [`.nvmrc`](.nvmrc))

## Pages

| Path       | Source                                                                                                   |
| ---------- | -------------------------------------------------------------------------------------------------------- |
| `/`        | [`app/routes/home.tsx`](app/routes/home.tsx)                                                             |
| `/writing` | [`app/routes/writing.tsx`](app/routes/writing.tsx)                                                       |
| `/resume`  | [`app/routes/resume.tsx`](app/routes/resume.tsx), data in [`app/career/career.ts`](app/career/career.ts) |
| `/about`   | [`app/routes/about.tsx`](app/routes/about.tsx)                                                           |

## Development

```bash
npm install
npm run dev
```

The site runs at `http://localhost:3000`.

## Testing

- `npm test`: fast unit tests (feed parsing, against captured feeds in
  `tests/fixtures`).
- `npm run test:build`: builds the site and runs its pages with Substack
  answered from the fixtures. Run before pushing.
- `npm run test:live`: builds the site and checks it against the real Substack
  feeds (needs network access).
- `npm run typecheck` and `npm run prettify`.

## Caching

Pages built from the feeds are cached by Vercel's CDN for an hour
(`s-maxage=3600`, then served stale while revalidating for a day), so a new
post shows up within the hour. A page missing a publication is cached for five
minutes; a failed page isn't cached. Each server instance also reuses a feed it
fetched in the last five minutes.

## Deployment

Vercel, through the Build Output API: `npm run build` builds with React Router,
then [`vercel/prepare.js`](vercel/prepare.js) assembles `.vercel/output` (static
assets plus one Node function running the Express app).
