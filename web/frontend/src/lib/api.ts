import { isTauri } from './tauri';

/**
 * Resolve the API base URL.
 *
 * In the browser the Nginx reverse-proxy handles `/api` → backend, so a
 * relative path works.  Inside the Tauri desktop shell there is no proxy, so
 * we need the full backend URL.  Users can override via VITE_API_URL.
 */
function resolveApiUrl(): string {
  // Explicit env override always wins
  const envUrl = import.meta.env.VITE_API_URL;
  if (envUrl) return envUrl;

  // Inside Tauri, default to a configurable server URL stored in localStorage
  // (set from a future "Settings" page), falling back to localhost.
  if (isTauri) {
    return localStorage.getItem('serverUrl') || 'http://localhost:3000';
  }

  // Browser — go through the Nginx proxy
  return '/api';
}

export const API_URL = resolveApiUrl();

export async function fetchWithAuth(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('token');
  
  const headers = new Headers(options.headers || {});
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 401 || response.status === 403) {
    // If token invalid or expired, remove it to force login.
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  }

  return response;
}
