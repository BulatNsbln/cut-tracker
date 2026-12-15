/**
 * Runs the production build on this computer. adapter-node assumes https unless ORIGIN is set,
 * which makes form posts on http://localhost fail its CSRF check, so default ORIGIN to localhost.
 */
const port = process.env.PORT || '3000';
process.env.PORT = port;
if (!process.env.ORIGIN) process.env.ORIGIN = `http://localhost:${port}`;

const entry = new URL('../build/index.js', import.meta.url).href;
await import(entry);
