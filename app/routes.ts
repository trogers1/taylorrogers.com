import {
  type RouteConfig,
  index,
  layout,
  route,
} from '@react-router/dev/routes';

export default [
  layout('./layout.tsx', [
    index('routes/home.tsx'),
    route('writing', 'routes/writing.tsx'),
    route('resume', 'routes/resume.tsx'),
    route('about', 'routes/about.tsx'),
  ]),
] satisfies RouteConfig;
