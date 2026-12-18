import type { IncomingMessage, ServerResponse } from 'node:http';

export type QueryParams = Record<string, string | string[] | undefined>;

export interface ApiRequest extends IncomingMessage {
  query: QueryParams;
  body?: unknown;
}

export interface ApiResponse extends ServerResponse {
  status: (code: number) => ApiResponse;
  json: (payload: unknown) => void;
  send: (payload: string | Buffer) => void;
}

const MAX_JSON_BODY_BYTES = 1024 * 1024; // 1 MiB

export function parseQueryParams(searchParams: URLSearchParams): QueryParams {
  const query: QueryParams = {};
  for (const [key, value] of searchParams.entries()) {
    const existing = query[key];
    if (existing === undefined) {
      query[key] = value;
    } else if (Array.isArray(existing)) {
      existing.push(value);
    } else {
      query[key] = [existing, value];
    }
  }
  return query;
}

export async function readRequestBody(req: IncomingMessage): Promise<unknown> {
  const method = (req.method || 'GET').toUpperCase();
  if (method === 'GET' || method === 'HEAD') {
    return undefined;
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;

  for await (const chunk of req) {
    const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
    totalBytes += buf.length;
    if (totalBytes > MAX_JSON_BODY_BYTES) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(buf);
  }

  if (chunks.length === 0) {
    return undefined;
  }

  const raw = Buffer.concat(chunks).toString('utf8');
  const contentType = req.headers['content-type'] || '';
  if (contentType.includes('application/json')) {
    return JSON.parse(raw);
  }
  return raw;
}

export function attachApiHelpers(
  req: IncomingMessage,
  res: ServerResponse,
  query: QueryParams,
  body: unknown,
): { apiReq: ApiRequest; apiRes: ApiResponse } {
  const apiReq = req as ApiRequest;
  apiReq.query = query;
  apiReq.body = body;

  const apiRes = res as ApiResponse;
  apiRes.status = (code: number) => {
    res.statusCode = code;
    return apiRes;
  };
  apiRes.json = (payload: unknown) => {
    if (!res.headersSent && !res.hasHeader('Content-Type')) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
    }
    res.end(JSON.stringify(payload));
  };
  apiRes.send = (payload: string | Buffer) => {
    if (!res.headersSent && !res.hasHeader('Content-Type') && typeof payload === 'string') {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    }
    res.end(payload);
  };

  return { apiReq, apiRes };
}

export function parseJsonBody(
  rawBody: unknown,
): { ok: true; data: unknown } | { ok: false; error: string } {
  if (rawBody === undefined || rawBody === null) {
    return { ok: true, data: {} };
  }
  if (typeof rawBody === 'string') {
    if (!rawBody.trim()) {
      return { ok: true, data: {} };
    }
    try {
      return { ok: true, data: JSON.parse(rawBody) };
    } catch {
      return { ok: false, error: 'Invalid JSON request body.' };
    }
  }
  return { ok: true, data: rawBody };
}
