import { sanitizeData } from "./backup";
import { sql } from "./db";
import type { AppData } from "./types";

type DataRow = {
  payload: AppData | string;
  updated_at: string | Date;
};

function asPayload(value: AppData | string): unknown {
  if (typeof value === "string") {
    try {
      return JSON.parse(value) as unknown;
    } catch {
      return null;
    }
  }
  return value;
}

export async function loadUserData(userId: string): Promise<AppData | null> {
  const rows = await sql<DataRow>("select payload, updated_at from user_data where user_id = $1 limit 1", [userId]);
  const row = rows[0];
  if (!row) return null;
  return sanitizeData(asPayload(row.payload));
}

export async function saveUserData(userId: string, data: AppData): Promise<void> {
  await sql(
    `insert into user_data (user_id, payload, updated_at)
     values ($1, $2::jsonb, now())
     on conflict (user_id) do update
     set payload = excluded.payload, updated_at = now()`,
    [userId, JSON.stringify(data)],
  );
}
