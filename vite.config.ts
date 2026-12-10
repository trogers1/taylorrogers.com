import { reactRouter } from '@react-router/dev/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

export default defineConfig(({ command }) => ({
  environments: {
    ssr: {
      build: {
        rolldownOptions: {
          input: './server/app.ts',
        },
      },
    },
  },
  ssr: {
    noExternal: command === 'build' ? true : undefined,
  },
  plugins: [tailwindcss(), reactRouter()],
  resolve: {
    tsconfigPaths: true,
  },
}));
