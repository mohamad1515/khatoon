import { z } from "zod";

/** Public path prefix that the `vercel.json` rewrite `/api/(.*)` routes to the `backend` service. */
const apiPathPrefix = "/api/v1";
/** NestJS dev server used by `pnpm dev`, where the API is not served behind the storefront origin. */
const localApiBaseUrl = `http://localhost:4000${apiPathPrefix}`;

function trimTrailingSlash(value: string): string {
  return value.replace(/\/+$/, "");
}

function resolveApiBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_API_BASE_URL?.trim();
  const publicBaseUrl = configured && configured.length > 0 ? trimTrailingSlash(configured) : apiPathPrefix;
  if (typeof window !== "undefined") return publicBaseUrl;

  // Server-side renders run inside the `frontend` Vercel Function, where the `backend` service
  // binding injects its internal base URL as BACKEND_URL. Bindings resolve at runtime only, so
  // builds and local development fall back to the public or development URL below.
  const boundBackendUrl = process.env.BACKEND_URL?.trim();
  if (boundBackendUrl) return `${trimTrailingSlash(boundBackendUrl)}${apiPathPrefix}`;
  if (configured && configured.length > 0) return publicBaseUrl;
  return process.env.NODE_ENV === "development" ? localApiBaseUrl : apiPathPrefix;
}

export const apiBaseUrl = resolveApiBaseUrl();
export async function apiGet<T>(path: string, schema: z.ZodType<T>, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, { ...init, credentials: "include", headers: { Accept: "application/json", ...init?.headers }, next: { revalidate: 30 } });
  if (!response.ok) throw new Error(`API request failed (${response.status})`);
  return schema.parse(await response.json());
}

export async function apiRequest<T>(path: string, method: "POST" | "PUT" | "PATCH" | "DELETE", schema: z.ZodType<T>, body?: unknown): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(body === undefined ? {} : { "Content-Type": "application/json" }),
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null) as { message?: string } | null;
    throw new Error(payload?.message ?? `API request failed (${response.status})`);
  }
  return schema.parse(await response.json());
}

export async function apiUpload<T>(path: string, schema: z.ZodType<T>, formData: FormData): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method: "POST",
    credentials: "include",
    headers: { Accept: "application/json" },
    body: formData,
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null) as { message?: string } | null;
    throw new Error(payload?.message ?? `API request failed (${response.status})`);
  }
  return schema.parse(await response.json());
}
