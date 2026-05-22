import { env } from './env';

const stripSlash = (s: string) => s.replace(/\/+$/, '').trim();

// FRONTEND_URL may be a single URL or a comma-separated list.
const allowed = env.FRONTEND_URL
  .split(',')
  .map(stripSlash)
  .filter(Boolean);

// Any preview deployment that matches the same Vercel project base
// (e.g. "veda-ai-assignment-rrvs.vercel.app" → also allow
// "veda-ai-assignment-rrvs-xyz123.vercel.app") gets through.
const vercelProjectBases = allowed
  .filter((u) => /\.vercel\.app$/.test(u))
  .map((u) => u.replace(/^https?:\/\//, '').split('.')[0]); // "veda-ai-assignment-rrvs"

export function isOriginAllowed(origin: string | undefined): boolean {
  // Server-to-server / curl / SSR: no Origin header → allow.
  if (!origin) return true;
  const o = stripSlash(origin);

  if (allowed.includes(o)) return true;

  // Localhost during dev — accept any port.
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(o)) return true;

  // Vercel previews tied to one of our allowed Vercel project bases.
  if (/\.vercel\.app$/.test(o)) {
    const host = o.replace(/^https?:\/\//, '');
    return vercelProjectBases.some((base) => host === `${base}.vercel.app` || host.startsWith(`${base}-`));
  }

  return false;
}

// Express CORS uses (origin, callback) signature.
export const corsOrigin = (
  origin: string | undefined,
  cb: (err: Error | null, allow?: boolean) => void,
) => {
  if (isOriginAllowed(origin)) {
    cb(null, true);
  } else {
    cb(new Error(`CORS: origin "${origin}" is not allowed`));
  }
};
