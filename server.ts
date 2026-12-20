import http from 'node:http';
import fs from 'node:fs';
import fsp from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import leadsHandler from './api/leads.js';
import trackLeadHandler from './api/leads/track.js';
import myLeadsHandler from './api/leads/mine.js';
import adminStatsHandler from './api/admin/stats.js';
import adminBroadcastHandler from './api/admin/broadcast.js';
import adminSessionHandler from './api/admin/auth/session.js';
import adminEmailLogsHandler from './api/admin/email-logs.js';
import adminAuditLogsHandler from './api/admin/audit-logs.js';
import adminUsersHandler from './api/admin/users.js';
import authRegisterHandler from './api/auth/register.js';
import authResendVerificationHandler from './api/auth/resend-verification.js';
import authSessionHandler from './api/auth/session.js';
import authGoogleInitHandler from './api/auth/google-init.js';
import authVerifyGoogleLinkHandler from './api/auth/verify-google-link.js';
import authCompleteProfileHandler from './api/auth/complete-profile.js';
import authPasswordResetHandler from './api/auth/password-reset.js';
import adminLeadsIndexHandler from './api/admin/leads/index.js';
import adminLeadsExportHandler from './api/admin/leads/export.js';
import adminLeadByIdHandler from './api/admin/leads/[id].js';
import adminLeadNotesHandler from './api/admin/leads/[id]/notes.js';
import adminLeadResendEmailHandler from './api/admin/leads/[id]/resend-email.js';
import {
  attachApiHelpers,
  parseQueryParams,
  readRequestBody,
  type ApiRequest,
  type ApiResponse,
} from './lib/http.js';
import { getAllowedOrigins } from './lib/security/csrf.js';
import {
  isHttpsRequest,
  ONBOARDING_COOKIE,
  parseCookies,
  verifyOnboardingToken,
} from './lib/cookies/sessionCookie.js';
import { verifyAdminRequest } from './lib/auth/verifyAdmin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// When compiled to dist-server/server.js, dist/ sits one level up at ../dist
const DIST_DIR = path.resolve(
  fs.existsSync(path.resolve(__dirname, 'dist'))
    ? path.resolve(__dirname, 'dist')
    : path.resolve(__dirname, '../dist'),
);

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.pdf': 'application/pdf',
};

type ApiHandler = (req: ApiRequest, res: ApiResponse) => Promise<unknown> | unknown;

function buildCspHeader(): string {
  const supabaseOrigin = (() => {
    const raw = process.env.SUPABASE_URL?.trim();
    if (!raw) return '';
    try {
      return new URL(raw).origin;
    } catch {
      return '';
    }
  })();

  const connectSrc = [
    "'self'",
    'https://identitytoolkit.googleapis.com',
    'https://securetoken.googleapis.com',
    'https://www.googleapis.com',
    'https://challenges.cloudflare.com',
    supabaseOrigin,
  ]
    .filter(Boolean)
    .join(' ');

  const scriptSrc = [
    "'self'",
    'https://apis.google.com',
    'https://www.gstatic.com',
    'https://challenges.cloudflare.com',
  ].join(' ');

  const frameSrc = [
    "'self'",
    'https://accounts.google.com',
    'https://*.firebaseapp.com',
    'https://challenges.cloudflare.com',
  ].join(' ');

  return [
    "default-src 'self'",
    `script-src ${scriptSrc}`,
    "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
    "font-src 'self' data: https://fonts.gstatic.com",
    "img-src 'self' data: blob: https:",
    "media-src 'self' blob:",
    `connect-src ${connectSrc}`,
    `frame-src ${frameSrc}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ');
}

function applySecurityHeaders(
  req: http.IncomingMessage,
  res: http.ServerResponse,
  pathname: string,
): void {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  res.setHeader('Content-Security-Policy', buildCspHeader());

  if (isHttpsRequest(req as ApiRequest)) {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
  }

  if (pathname === '/admin' || pathname.startsWith('/admin/') || pathname.startsWith('/api/')) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }
}

function applyStrictApiCors(req: http.IncomingMessage, res: http.ServerResponse): boolean {
  res.setHeader('Vary', 'Origin');
  const originHeader = req.headers.origin;
  if (!originHeader) {
    return true;
  }
  let normalizedOrigin: string;
  try {
    normalizedOrigin = new URL(originHeader).origin.toLowerCase();
  } catch {
    res.statusCode = 403;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'Invalid Origin header.' }));
    return false;
  }

  const allowed = getAllowedOrigins(req as ApiRequest);
  if (!allowed.has(normalizedOrigin)) {
    res.statusCode = 403;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.end(JSON.stringify({ error: 'Origin not permitted by CORS policy.' }));
    return false;
  }

  res.setHeader('Access-Control-Allow-Origin', originHeader);
  res.setHeader('Access-Control-Allow-Credentials', 'true');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PATCH, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if ((req.method || 'GET').toUpperCase() === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return false;
  }

  return true;
}

function resolveApiRoute(pathname: string): {
  handler: ApiHandler;
  params?: Record<string, string>;
} | null {
  switch (pathname) {
    case '/api/leads':
      return { handler: leadsHandler };
    case '/api/leads/track':
      return { handler: trackLeadHandler };
    case '/api/leads/mine':
      return { handler: myLeadsHandler };
    case '/api/auth/register':
      return { handler: authRegisterHandler };
    case '/api/auth/resend-verification':
      return { handler: authResendVerificationHandler };
    case '/api/auth/session':
      return { handler: authSessionHandler };
    case '/api/auth/google-init':
      return { handler: authGoogleInitHandler };
    case '/api/auth/verify-google-link':
      return { handler: authVerifyGoogleLinkHandler };
    case '/api/auth/complete-profile':
      return { handler: authCompleteProfileHandler };
    case '/api/auth/password-reset':
      return { handler: authPasswordResetHandler };
    case '/api/admin/stats':
      return { handler: adminStatsHandler };
    case '/api/admin/broadcast':
      return { handler: adminBroadcastHandler };
    case '/api/admin/auth/session':
      return { handler: adminSessionHandler };
    case '/api/admin/email-logs':
      return { handler: adminEmailLogsHandler };
    case '/api/admin/audit-logs':
      return { handler: adminAuditLogsHandler };
    case '/api/admin/users':
      return { handler: adminUsersHandler };
    case '/api/admin/leads':
      return { handler: adminLeadsIndexHandler };
    case '/api/admin/leads/export':
      return { handler: adminLeadsExportHandler };
    default:
      break;
  }

  const notesMatch = /^\/api\/admin\/leads\/([^/]+)\/notes$/.exec(pathname);
  if (notesMatch) {
    return { handler: adminLeadNotesHandler, params: { id: decodeURIComponent(notesMatch[1]) } };
  }

  const resendMatch = /^\/api\/admin\/leads\/([^/]+)\/resend-email$/.exec(pathname);
  if (resendMatch) {
    return {
      handler: adminLeadResendEmailHandler,
      params: { id: decodeURIComponent(resendMatch[1]) },
    };
  }

  const idMatch = /^\/api\/admin\/leads\/([^/]+)$/.exec(pathname);
  if (idMatch) {
    return { handler: adminLeadByIdHandler, params: { id: decodeURIComponent(idMatch[1]) } };
  }

  return null;
}

async function serveFile(
  res: http.ServerResponse,
  filePath: string,
  method: string,
  cacheControl: string,
): Promise<void> {
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const stat = await fsp.stat(filePath);

  res.statusCode = 200;
  res.setHeader('Content-Type', contentType);
  res.setHeader('Content-Length', String(stat.size));
  res.setHeader('Cache-Control', cacheControl);

  if (method === 'HEAD') {
    res.end();
    return;
  }

  await new Promise<void>((resolve, reject) => {
    const stream = fs.createReadStream(filePath);
    stream.on('error', reject);
    stream.on('end', resolve);
    stream.pipe(res);
  });
}

async function handleStaticRequest(
  req: http.IncomingMessage,
  res: http.ServerResponse,
  pathname: string,
): Promise<void> {
  const method = (req.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') {
    res.statusCode = 405;
    res.setHeader('Allow', 'GET, HEAD');
    res.end('Method not allowed.');
    return;
  }

  let decodedPath: string;
  try {
    decodedPath = decodeURIComponent(pathname);
  } catch {
    res.statusCode = 400;
    res.end('Bad request.');
    return;
  }

  // Block dotfiles (e.g. .htaccess, .env)
  const segments = decodedPath.split('/').filter(Boolean);
  if (segments.some((seg) => seg.startsWith('.'))) {
    res.statusCode = 404;
    res.end('Not found.');
    return;
  }

  const relativePath = decodedPath === '/' ? 'index.html' : decodedPath.replace(/^\/+/, '');
  const candidatePath = path.resolve(DIST_DIR, relativePath);

  if (!candidatePath.startsWith(DIST_DIR + path.sep) && candidatePath !== DIST_DIR) {
    res.statusCode = 403;
    res.end('Forbidden.');
    return;
  }

  try {
    const stat = await fsp.stat(candidatePath);
    if (stat.isFile()) {
      const isHashedAsset = decodedPath.startsWith('/assets/');
      const cacheControl = isHashedAsset
        ? 'public, max-age=31536000, immutable'
        : decodedPath.endsWith('.html')
          ? 'no-cache'
          : 'public, max-age=3600';
      await serveFile(res, candidatePath, method, cacheControl);
      return;
    }
  } catch {
    // Fall through to index.html for SPA routes
  }

  // Do not fall back to index.html when requesting missing static assets
  if (path.extname(decodedPath)) {
    res.statusCode = 404;
    res.end('Not found.');
    return;
  }

  const indexPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexPath)) {
    res.statusCode = 500;
    res.end('Frontend build output (dist/index.html) is missing. Run `npm run build` first.');
    return;
  }

  await serveFile(res, indexPath, method, 'no-cache');
}

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
  const pathname = parsedUrl.pathname;

  applySecurityHeaders(req, res, pathname);

  if (pathname.startsWith('/api/')) {
    if (!applyStrictApiCors(req, res)) {
      return;
    }
    const match = resolveApiRoute(pathname);
    if (!match) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.end(JSON.stringify({ error: 'API endpoint not found.' }));
      return;
    }

    let body: unknown;
    try {
      body = await readRequestBody(req);
    } catch (err) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      if (err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE') {
        res.statusCode = 413;
        res.end(JSON.stringify({ error: 'Request payload is too large.' }));
      } else {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: 'Invalid JSON request body.' }));
      }
      return;
    }

    const query = parseQueryParams(parsedUrl.searchParams);
    if (match.params) {
      for (const [k, v] of Object.entries(match.params)) {
        query[k] = v;
      }
    }

    const { apiReq, apiRes } = attachApiHelpers(req, res, query, body);
    try {
      await match.handler(apiReq, apiRes);
      if (!res.writableEnded) {
        res.end();
      }
    } catch (err) {
      console.error(`[API ${pathname}] Unhandled error:`, err);
      if (!res.headersSent) {
        res.statusCode = 500;
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.end(JSON.stringify({ error: 'An unexpected server error occurred.' }));
      } else if (!res.writableEnded) {
        res.end();
      }
    }
    return;
  }

  // Server-side zero-trust guard for /admin/** (excluding /admin/login) and /auth/complete-profile
  if (pathname === '/admin' || (pathname.startsWith('/admin/') && pathname !== '/admin/login')) {
    try {
      const result = await verifyAdminRequest(req as ApiRequest);
      if (!result.ok) {
        res.statusCode = 302;
        res.setHeader('Location', result.status === 403 ? '/403' : '/login?next=%2Fadmin');
        res.end();
        return;
      }
    } catch {
      res.statusCode = 302;
      res.setHeader('Location', '/login?next=%2Fadmin');
      res.end();
      return;
    }
  }

  if (pathname === '/auth/complete-profile') {
    const cookies = parseCookies(req.headers.cookie);
    const onboarding = verifyOnboardingToken(cookies[ONBOARDING_COOKIE]);
    if (!onboarding) {
      res.statusCode = 302;
      res.setHeader('Location', '/login');
      res.end();
      return;
    }
  }

  try {
    await handleStaticRequest(req, res, pathname);
  } catch (err) {
    console.error(`[Static ${pathname}] Error:`, err);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.end('Internal server error.');
    }
  }
});

const PORT = Number.parseInt(process.env.PORT || '3000', 10) || 3000;
const HOST = process.env.HOST || '0.0.0.0';

server.listen(PORT, HOST, () => {
  console.log(`Abracore server listening on http://${HOST}:${PORT}`);
});
