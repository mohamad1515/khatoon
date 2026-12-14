import { z } from "zod";
const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000/api/v1";
export async function apiGet<T>(path: string, schema: z.ZodType<T>, init?: RequestInit): Promise<T> {
  const response = await fetch(`${apiBaseUrl}${path}`, { ...init, headers: { Accept: "application/json", ...init?.headers }, next: { revalidate: 30 } });
  if (!response.ok) throw new Error(`API request failed (${response.status})`);
  return schema.parse(await response.json());
}
