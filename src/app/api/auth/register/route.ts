import {
  createSession,
  createUser,
  findUserByEmail,
  isValidEmail,
  setSessionCookie,
} from "@/lib/auth-server";
import { saveUserData } from "@/lib/cloud-data";
import { sanitizeData } from "@/lib/backup";
import { emptyData } from "@/lib/defaults";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string; data?: unknown };
    const email = typeof body.email === "string" ? body.email : "";
    const password = typeof body.password === "string" ? body.password : "";

    if (!isValidEmail(email)) {
      return Response.json({ error: "Poné un email válido." }, { status: 400 });
    }
    if (password.length < 6) {
      return Response.json({ error: "La contraseña tiene que tener al menos 6 caracteres." }, { status: 400 });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return Response.json({ error: "Ese email ya tiene cuenta. Probá iniciar sesión." }, { status: 409 });
    }

    const user = await createUser(email, password);
    const seed = sanitizeData(body.data) ?? emptyData();
    await saveUserData(user.id, seed);

    const token = await createSession(user.id);
    await setSessionCookie(token);

    return Response.json({ user: { id: user.id, email: user.email }, data: seed });
  } catch (error) {
    const message = error instanceof Error ? error.message : "No se pudo crear la cuenta.";
    return Response.json({ error: message }, { status: 500 });
  }
}
