import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const COOKIE_NAME = "local_vcf_admin";
const SECRET = process.env.ADMIN_JWT_SECRET!;

export function signAdminToken() {
  return jwt.sign({ role: "admin" }, SECRET, { expiresIn: "12h" });
}

export function setAdminCookie(token: string) {
  cookies().set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 12,
  });
}

export function clearAdminCookie() {
  cookies().set(COOKIE_NAME, "", { path: "/", maxAge: 0 });
}

export function isAdminRequest(): boolean {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return false;
  try {
    const payload = jwt.verify(token, SECRET) as { role?: string };
    return payload.role === "admin";
  } catch {
    return false;
  }
}
