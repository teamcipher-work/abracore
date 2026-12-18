import { getIdToken } from './firebase/client';

export class AdminApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export async function adminFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const token = await getIdToken().catch(() => null);
  const headers = new Headers(init?.headers || {});
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }
  if (init?.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, {
    ...init,
    headers,
    credentials: 'include',
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;
    try {
      const payload = (await response.json()) as { error?: string };
      if (payload?.error) message = payload.error;
    } catch {
      // ignore non-JSON errors
    }
    throw new AdminApiError(message, response.status);
  }

  return (await response.json()) as T;
}

export async function adminDownloadCsv(url: string, filename: string): Promise<void> {
  const token = await getIdToken().catch(() => null);
  const headers = new Headers();
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(url, {
    method: 'GET',
    headers,
    credentials: 'include',
  });

  if (!response.ok) {
    let message = `CSV export failed (${response.status})`;
    try {
      const payload = (await response.json()) as { error?: string };
      if (payload?.error) message = payload.error;
    } catch {
      // ignore
    }
    throw new AdminApiError(message, response.status);
  }

  const blob = await response.blob();
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(objectUrl);
}

export async function checkAdminSession(tokenOverride?: string | null): Promise<boolean> {
  try {
    const token = tokenOverride ?? (await getIdToken().catch(() => null));
    const headers = new Headers();
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }
    const response = await fetch('/api/admin/auth/session', {
      method: 'GET',
      headers,
      credentials: 'include',
    });
    return response.ok;
  } catch {
    return false;
  }
}
