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

function applySecurityHeaders(res: http.ServerResponse, pathname: string): void {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  if (pathname === '/admin' || pathname.startsWith('/admin/') || pathname.startsWith('/api/')) {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  }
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

  applySecurityHeaders(res, pathname);

  if (pathname.startsWith('/api/')) {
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
