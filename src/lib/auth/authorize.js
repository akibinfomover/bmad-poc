import { authenticateBuyerCredentials } from "../../features/auth/service.js";

export async function authorizeBuyerCredentials(credentials) {
  const identifier = credentials?.identifier?.trim();
  const password = credentials?.password?.trim();
  if (!identifier || !password) {
    return {
      ok: false,
      code: "BAD_REQUEST",
      message: "identifier and password are required.",
    };
  }

  const auth = await authenticateBuyerCredentials({ identifier, password });
  if (!auth.ok || !auth.data) {
    return auth;
  }

  return {
    ok: true,
    data: {
      id: auth.data.id,
      email: auth.data.email ?? undefined,
      role: auth.data.role ?? "buyer",
    },
  };
}
