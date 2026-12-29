import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

function key() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) throw new Error("Set JWT_SECRET (32+ characters)");
  return new TextEncoder().encode(s);
}
export async function setSession(uid) {
  const token = await new SignJWT({ uid }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("30d").sign(key());
  (await cookies()).set("session", token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 30 * 24 * 60 * 60 });
}
export async function userId() {
  try {
    const t = (await cookies()).get("session")?.value;
    return (await jwtVerify(t, key())).payload.uid;
  } catch { return null; }
}
export const fail = (error, status = 400) => Response.json({ error }, { status });
