import { createServer, type RequestListener, type Server } from 'node:http';

// The production build exports the Express app Vercel runs. Checks that the
// module really does before handing it to node:http.
function requestListenerOrThrow({
  unverifiedModule,
}: {
  unverifiedModule: unknown;
}): RequestListener {
  if (
    typeof unverifiedModule !== 'object' ||
    unverifiedModule === null ||
    !('default' in unverifiedModule) ||
    typeof unverifiedModule.default !== 'function'
  ) {
    throw new Error('The production build does not export an Express app');
  }
  return unverifiedModule.default as RequestListener;
}

// Serves the production build (made by `npm run build`) on a free local port.
export async function startBuiltServer(): Promise<{
  origin: string;
  close: () => Promise<void>;
}> {
  const unverifiedModule: unknown = await import(
    // @ts-expect-error -- build output has no type declarations
    '../../.vercel/output/functions/index.func/index.js'
  );
  const server: Server = createServer(
    requestListenerOrThrow({ unverifiedModule }),
  ).listen(0);
  await new Promise<void>((resolve, reject) => {
    server.once('listening', resolve);
    server.once('error', reject);
  });
  const address = server.address();
  if (typeof address !== 'object' || address === null) {
    throw new Error('Test server is not listening on a TCP port');
  }
  return {
    origin: `http://localhost:${address.port}`,
    close: () =>
      new Promise<void>((resolve, reject) =>
        server.close((error) => (error ? reject(error) : resolve())),
      ),
  };
}
