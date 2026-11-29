import type { AppData } from "./types";

export type AccountUser = {
  id: string;
  email: string;
};

async function readJson<T>(response: Response): Promise<T> {
  const body = (await response.json()) as T & { error?: string };
  if (!response.ok) {
    throw new Error(typeof body.error === "string" ? body.error : "Algo falló.");
  }
  return body;
}

export async function fetchSession(): Promise<{ user: AccountUser | null; data: AppData | null }> {
  const response = await fetch("/api/auth/me", { cache: "no-store" });
  return readJson(response);
}

export async function registerAccount(
  email: string,
  password: string,
  data: AppData,
): Promise<{ user: AccountUser; data: AppData }> {
  const response = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, data }),
  });
  return readJson(response);
}

export async function loginAccount(
  email: string,
  password: string,
): Promise<{ user: AccountUser; data: AppData }> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  return readJson(response);
}

export async function logoutAccount(): Promise<void> {
  const response = await fetch("/api/auth/logout", { method: "POST" });
  await readJson(response);
}

export async function pushCloudData(data: AppData): Promise<void> {
  const response = await fetch("/api/data", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data }),
  });
  await readJson(response);
}
