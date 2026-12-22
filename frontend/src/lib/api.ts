import { z } from "zod";
export const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api/v1";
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
