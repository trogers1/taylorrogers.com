# Welcome to the code for TaylorRogers.com!

This is the repository that supports [Taylor's website](https://www.taylorrogers.com).
It was bootstrapped with [React-Router's](https://reactrouter.com/start/framework/installation#installation)
vercel [template](https://github.com/remix-run/react-router-templates/blob/main/README.md) (at react-router v7.1.1).

## Getting Started

### Installation

Install the dependencies:

```bash
npm install
```

### Development

Start the development server with HMR:

```bash
npm run dev
```

Your application will be available at `http://localhost:5173`.

## Building for Production

Create a production build:

```bash
npm run build
```

## Testing

- `npm test`: fast unit tests (feed parsing, against captured feeds in `tests/fixtures`).
- `npm run test:build`: builds the site and runs its pages with Substack answered from the fixtures. Run before pushing.
- `npm run test:live`: builds the site and checks it against the real Substack feeds (needs network).

## Deployment

Just use the Vercel auto-deployment with Vite configuration 😉.

## Styling

This template comes with [Tailwind CSS](https://tailwindcss.com/) already configured for a simple default starting experience. You can use whatever CSS framework you prefer.

## Todo

- [ ] Create /about
- [ ] Add redirects
- [ ] Add e2e redirect testing
  - [ ] add CI pipeline
  - [ ] Test that themes work and are maintained across refresh/nav
- [ ] Add external links
- [ ] Add animations
