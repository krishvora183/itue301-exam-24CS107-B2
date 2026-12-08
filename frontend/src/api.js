const base = import.meta.env.VITE_API_URL || 'http://localhost:4000/api/v1';

export async function api(path, { token, body, ...options } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const response = await fetch(`${base}${path}`, {
    ...options, headers, body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.errors?.join(' ') || data.message);
    error.status = response.status;
    throw error;
  }
  return data;
}
