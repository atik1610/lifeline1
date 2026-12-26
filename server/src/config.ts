function normalizeOrigins(value: string | undefined): string[] {
  return (value || '')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
    .flatMap((item) => {
      try {
        const candidate = /^[a-z][a-z0-9+.-]*:\/\//i.test(item) ? item : `https://${item}`;
        return [new URL(candidate).origin];
      } catch {
        return [];
      }
    });
}

const configuredOrigins = [
  process.env.CLIENT_ORIGIN,
  process.env.BETTER_AUTH_URL,
  process.env.CLIENT_APP_URL,
].flatMap(normalizeOrigins);

// Vercel provides these hostnames at runtime. Including them keeps Better Auth's
// CSRF/trusted-origin checks working on generated production, preview, and branch URLs.
const vercelOrigins = [
  process.env.VERCEL_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
].flatMap(normalizeOrigins);

export const trustedClientOrigins = [...new Set([
  ...configuredOrigins,
  ...vercelOrigins,
  'http://localhost:3000',
  'http://127.0.0.1:3000',
])];

export const appUrl = (
  process.env.CLIENT_APP_URL ||
  process.env.BETTER_AUTH_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000')
).replace(/\/$/, '');
