import { clearSessionCookie, destroySession, SESSION_COOKIE } from "@/lib/auth-server";
import { cookies } from "next/headers";

export async function POST() {
  try {
    const jar = await cookies();
    const token = jar.get(SESSION_COOKIE)?.value;
    await destroySession(token);
    await clearSessionCookie();
    return Response.json({ ok: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo cerrar sesión.";
    return Response.json({ error: message }, { status: 500 });
  }
}
