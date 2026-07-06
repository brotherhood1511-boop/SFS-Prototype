// ============================================================================
// client.js
//
// One shared `request()` function used by every file in src/api/ -- it
// builds the full URL, attaches the JSON content-type header (and an
// Authorization header if a token is passed in), and turns a non-2xx
// response into a thrown Error with the backend's error message, so
// calling code can just `try { await request(...) } catch (err) { ... }`.
// ============================================================================

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000/api';

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  // The backend always responds with JSON (even for errors -- see
  // backend/src/middleware/errorHandler.js), so we can safely parse it
  // before checking response.ok.
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.error || `Request to ${path} failed with status ${response.status}`);
  }

  return data;
}

export default request;
