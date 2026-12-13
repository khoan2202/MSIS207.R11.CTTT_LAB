export const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3004";

export class HttpError extends Error {
  constructor(status, body) {
    super(body?.error ?? `HTTP ${status}`);
    this.name = "HttpError";
    this.status = status;
    this.body = body;
  }
}

// fetch() không reject khi 4xx/5xx => tự kiểm tra res.ok.
export async function fetchJson(path, { body, headers, ...options } = {}) {
  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: body === undefined ? headers : { "Content-Type": "application/json", ...headers },
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new HttpError(res.status, data);
  return data;
}
