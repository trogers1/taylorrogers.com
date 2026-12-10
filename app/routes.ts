import {
  type RouteConfig,
  index,
  layout,
  route,
} from '@react-router/dev/routes';
import { paths } from './site';

export default [
  layout('./layout.tsx', [
    index('routes/home.tsx'),
    route(paths.writing, 'routes/writing.tsx'),
    route(paths.resume, 'routes/resume.tsx'),
    route(paths.about, 'routes/about.tsx'),
  ]),
] satisfies RouteConfig;
