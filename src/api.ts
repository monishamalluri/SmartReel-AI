import type { VideoItem, Category } from './types';

// In development, requests go through the Vite proxy (see vite.config.ts),
// so the frontend always talks to its own origin and there is no cross-origin
// "Failed to fetch" error. In production, the built frontend is served by the
// FastAPI backend itself, so the same-origin path also just works.
const API_BASE = import.meta.env.VITE_API_URL || '';

async function handleResponse<T>(response: Response): Promise<T> {
  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const body = await response.json();
      if (body?.detail) detail = body.detail;
    } catch {
      // keep default message
    }
    throw new Error(detail);
  }
  return response.json() as Promise<T>;
}

function isNetworkError(err: unknown): boolean {
  return err instanceof TypeError; // fetch throws TypeError when the server is unreachable
}

export const BACKEND_OFFLINE_MESSAGE =
  'The Python backend is not running. In your VS Code terminal, run: uvicorn backend.main:app --port 8000';

export async function checkBackendHealth(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE}/api/health`, { cache: 'no-store' });
    return response.ok;
  } catch {
    return false;
  }
}

export async function fetchVideos(category?: string | null, search?: string): Promise<VideoItem[]> {
  const params = new URLSearchParams();
  if (category && category !== 'All') params.set('category', category);
  if (search) params.set('search', search);
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/api/videos?${params.toString()}`);
  } catch (err) {
    if (isNetworkError(err)) throw new Error(BACKEND_OFFLINE_MESSAGE);
    throw err;
  }
  return handleResponse<{ videos: VideoItem[] }>(response).then((d) => d.videos);
}

export async function uploadVideos(files: File[]): Promise<{ videos: VideoItem[]; errors: { file: string; detail: string }[] }> {
  const formData = new FormData();
  for (const file of files) formData.append('files', file);
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/api/upload`, { method: 'POST', body: formData });
  } catch (err) {
    if (isNetworkError(err)) throw new Error(BACKEND_OFFLINE_MESSAGE);
    throw err;
  }
  return handleResponse<{ videos: VideoItem[]; errors: { file: string; detail: string }[] }>(response);
}

export async function updateVideoCategory(id: string, category: Category): Promise<VideoItem> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/api/videos/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category }),
    });
  } catch (err) {
    if (isNetworkError(err)) throw new Error(BACKEND_OFFLINE_MESSAGE);
    throw err;
  }
  return handleResponse<VideoItem>(response);
}

export async function deleteVideo(id: string): Promise<void> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}/api/videos/${id}`, { method: 'DELETE' });
  } catch (err) {
    if (isNetworkError(err)) throw new Error(BACKEND_OFFLINE_MESSAGE);
    throw err;
  }
  await handleResponse<{ ok: boolean }>(response);
}

export function absoluteUrl(path: string): string {
  if (path.startsWith('http')) return path;
  return `${API_BASE}${path}`;
}
export async function translateDm(text: string): Promise<string> {
  const response = await fetch(`${API_BASE}/api/dm/translate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  });
  const data = await handleResponse<{ translated: string }>(response);
  return data.translated;
}