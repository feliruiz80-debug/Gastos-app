import type { AppData } from "./types";

export type AccountUser = {
  id: string;
  email: string;
  name: string;
};

async function readJson<T>(response: Response): Promise<T> {
  const body = (await response.json()) as T & { error?: string };
  if (!response.ok) {
    throw new Error(typeof body.error === "string" ? body.error : "Algo falló.");
  }
  return body;
}

export async function fetchSession(): Promise<{ user: AccountUser | null; data: AppData | null }> {
  const response = await fetch("/api/me", { cache: "no-store" });
  return readJson(response);
}

export async function pushCloudData(data: AppData): Promise<void> {
  const response = await fetch("/api/data", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data }),
  });
  await readJson(response);
}
