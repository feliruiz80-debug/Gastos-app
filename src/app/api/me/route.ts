import { requireIdentity } from "../../../../cursor/identity";
import { loadViewerData } from "@/lib/cloud-data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const identity = await requireIdentity(request);
    if (identity instanceof Response) {
      return Response.json(
        { user: null, data: null },
        { status: 200, headers: { "cache-control": "private, no-store" } },
      );
    }

    const data = await loadViewerData(identity.sub, identity.stage);
    return Response.json(
      {
        user: {
          id: identity.sub,
          email: identity.email,
          name: identity.name,
        },
        data,
      },
      { headers: { "cache-control": "private, no-store" } },
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo leer la sesión.";
    return Response.json({ error: message }, { status: 500 });
  }
}
