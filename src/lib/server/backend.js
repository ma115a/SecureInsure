import { env } from '$env/dynamic/private';

// Base URL of the Express backend. All server-side calls go here directly (not via a dev proxy),
// so the app also works in a production build. hooks.server.js attaches auth/client headers.
export const BACKEND_URL = (env.BACKEND_URL || 'https://localhost:8443').replace(/\/$/, '');

export const api = (path) => `${BACKEND_URL}${path}`;
