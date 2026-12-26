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

async function parseResponse<T>(response: Response, schema: z.ZodType<T>): Promise<T> {
  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { message?: string | string[] } | null;
    // NestJS گاهی message را به صورت آرایه برمی‌گرداند
    const message = Array.isArray(payload?.message) ? payload.message.join("، ") : payload?.message;
    throw new Error(message ?? `API request failed (${response.status})`);
  }
  return schema.parse(await response.json());
}

export async function apiGet<T>(path: string, schema: z.ZodType<T>, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);
  if (!headers.has("Accept")) headers.set("Accept", "application/json");

  // در مرورگر دادهٔ کاربر (سبد، حساب) نباید از کش خوانده شود.
  // در سرور، کش ۳۰ ثانیه‌ای فقط وقتی اعمال می‌شود که خود درخواست cache مشخص نکرده باشد.
  const caching: RequestInit =
    typeof window !== "undefined"
      ? { cache: init?.cache ?? "no-store" }
      : init?.cache
        ? {}
        : { next: { revalidate: 30 } };

  const response = await fetch(`${apiBaseUrl}${path}`, { ...caching, ...init, credentials: "include", headers });
  return parseResponse(response, schema);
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
  return parseResponse(response, schema);
}

export async function apiUpload<T>(path: string, schema: z.ZodType<T>, formData: FormData): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, {
    method: "POST",
    credentials: "include",
    headers: { Accept: "application/json" },
    body: formData,
  });
  return parseResponse(response, schema);
}