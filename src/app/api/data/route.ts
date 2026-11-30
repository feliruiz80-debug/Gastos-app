import { requireIdentity } from "../../../../cursor/identity";
import { loadViewerData, saveViewerData } from "@/lib/cloud-data";
import { sanitizeData } from "@/lib/backup";
import { emptyData } from "@/lib/defaults";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const identity = await requireIdentity(request);
    if (identity instanceof Response) return identity;

    const data = (await loadViewerData(identity.sub, identity.stage)) ?? emptyData();
    return Response.json({ data }, { headers: { "cache-control": "private, no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudieron leer los datos.";
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const identity = await requireIdentity(request);
    if (identity instanceof Response) return identity;

    const body = (await request.json()) as { data?: unknown };
    const data = sanitizeData(body.data);
    if (!data) return Response.json({ error: "Los datos no son válidos." }, { status: 400 });

    await saveViewerData(identity.sub, identity.stage, data);
    return Response.json({ ok: true }, { headers: { "cache-control": "private, no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudieron guardar los datos.";
    return Response.json({ error: message }, { status: 500 });
  }
}
