const API_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3001/api';

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

export function getApiErrorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.message;
  if (err instanceof TypeError && err.message.includes('fetch')) {
    return 'Cannot reach the API. Start it with: npm run dev:api';
  }
  if (err instanceof Error) return err.message;
  return 'Request failed';
}

function getToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('accessToken');
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_URL}${path}`, { ...options, headers });

  if (!res.ok) {
    const body = await res.json().catch(() => ({ message: res.statusText }));
    const msg = body.message;
    const message = Array.isArray(msg) ? msg.join(', ') : (msg ?? res.statusText);
    throw new ApiError(res.status, message || 'Request failed');
  }

  const contentType = res.headers.get('content-type');
  if (contentType?.includes('application/json')) {
    return res.json();
  }
  return res.text() as unknown as T;
}

export function downloadExport(projectId: string, type: 'pdf' | 'markdown' | 'jira-csv') {
  const token = getToken();
  const url = `${API_URL}/projects/${projectId}/export/${type}`;
  const a = document.createElement('a');
  a.href = url;
  a.download = true as unknown as string;

  fetch(url, { headers: { Authorization: `Bearer ${token}` } })
    .then((res) => res.blob())
    .then((blob) => {
      const ext = type === 'pdf' ? 'pdf' : type === 'markdown' ? 'md' : 'csv';
      const objUrl = URL.createObjectURL(blob);
      a.href = objUrl;
      a.download = `project-${projectId}.${ext}`;
      a.click();
      URL.revokeObjectURL(objUrl);
    });
}

export function setTokens(accessToken: string, refreshToken: string) {
  localStorage.setItem('accessToken', accessToken);
  localStorage.setItem('refreshToken', refreshToken);
}

export function clearTokens() {
  localStorage.removeItem('accessToken');
  localStorage.removeItem('refreshToken');
}

export function isAuthenticated(): boolean {
  return !!getToken();
}
