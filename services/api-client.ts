export type RequestOptions = {
  method?: string;
  headers?: Record<string, string>;
  body?: any;
};

const defaultHeaders: Record<string, string> = {
  "Content-Type": "application/json",
};

export async function apiFetch<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  // Convert relative paths to absolute URLs for server-side requests
  const url =
    typeof window === "undefined"
      ? `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}${path}`
      : path;

  const res = await fetch(url, {
    method: options.method ?? "GET",
    headers: { ...defaultHeaders, ...(options.headers ?? {}) },
    body: options.body ? JSON.stringify(options.body) : undefined,
    cache: "no-store",
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || "Request failed");
  }
  return res.json();
}
