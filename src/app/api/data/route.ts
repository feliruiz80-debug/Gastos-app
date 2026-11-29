import { getSessionUser } from "@/lib/auth-server";
import { loadUserData, saveUserData } from "@/lib/cloud-data";
import { sanitizeData } from "@/lib/backup";
import { emptyData } from "@/lib/defaults";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return Response.json({ error: "Tenés que iniciar sesión." }, { status: 401 });
    const data = (await loadUserData(user.id)) ?? emptyData();
    return Response.json({ data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudieron leer los datos.";
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const user = await getSessionUser();
    if (!user) return Response.json({ error: "Tenés que iniciar sesión." }, { status: 401 });

    const body = (await request.json()) as { data?: unknown };
    const data = sanitizeData(body.data);
    if (!data) return Response.json({ error: "Los datos no son válidos." }, { status: 400 });

    await saveUserData(user.id, data);
    return Response.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudieron guardar los datos.";
    return Response.json({ error: message }, { status: 500 });
  }
}
