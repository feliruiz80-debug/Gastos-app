import {
  createSession,
  findUserByEmail,
  isValidEmail,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth-server";
import { loadUserData } from "@/lib/cloud-data";
import { emptyData } from "@/lib/defaults";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = typeof body.email === "string" ? body.email : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!isValidEmail(email) || password.length < 1) {
      return Response.json({ error: "Email o contraseña incorrectos." }, { status: 400 });
    }

    const user = await findUserByEmail(email);
    if (!user || !verifyPassword(password, user.password_hash)) {
      return Response.json({ error: "Email o contraseña incorrectos." }, { status: 401 });
    }

    const data = (await loadUserData(user.id)) ?? emptyData();
    const token = await createSession(user.id);
    await setSessionCookie(token);

    return Response.json({ user: { id: user.id, email: user.email }, data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo iniciar sesión.";
    return Response.json({ error: message }, { status: 500 });
  }
}
