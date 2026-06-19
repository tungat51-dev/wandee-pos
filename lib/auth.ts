import { cookies } from "next/headers";
import { ADMIN_PASS, ADMIN_USER, SESSION_COOKIE, SESSION_TOKEN } from "./constants";

export { SESSION_COOKIE };

export function checkCredentials(username: string, password: string) {
  return username === ADMIN_USER && password === ADMIN_PASS;
}

export async function setAdminSession() {
  const c = await cookies();
  c.set(SESSION_COOKIE, SESSION_TOKEN, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 8,
  });
}

export async function clearAdminSession() {
  const c = await cookies();
  c.delete(SESSION_COOKIE);
}

export async function isAdminLoggedIn() {
  const c = await cookies();
  return c.get(SESSION_COOKIE)?.value === SESSION_TOKEN;
}
