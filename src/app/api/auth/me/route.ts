import { getSessionUser } from "@/lib/auth-server";
import { loadUserData } from "@/lib/cloud-data";

export async function GET() {
  try {
    const user = await getSessionUser();
    if (!user) return Response.json({ user: null, data: null });
    const data = await loadUserData(user.id);
    return Response.json({ user, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo leer la sesión.";
    return Response.json({ error: message }, { status: 500 });
  }
}
