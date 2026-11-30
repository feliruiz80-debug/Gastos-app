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

export async function loadViewerData(viewerId: string, stage: string): Promise<AppData | null> {
  const rows = await sql<DataRow>(
    "select payload, updated_at from viewer_data where viewer_id = $1 and stage = $2 limit 1",
    [viewerId, stage],
  );
  const row = rows[0];
  if (!row) return null;
  return sanitizeData(asPayload(row.payload));
}

export async function saveViewerData(viewerId: string, stage: string, data: AppData): Promise<void> {
  await sql(
    `insert into viewer_data (viewer_id, stage, payload, updated_at)
     values ($1, $2, $3::jsonb, now())
     on conflict (viewer_id, stage) do update
     set payload = excluded.payload, updated_at = now()`,
    [viewerId, stage, JSON.stringify(data)],
  );
}
