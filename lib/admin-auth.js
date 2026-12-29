import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

function signingKey() {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) throw new Error("Set JWT_SECRET (32+ characters)");
  return new TextEncoder().encode(secret);
}

export async function setAdminSession() {
  const token = await new SignJWT({ role: "admin" }).setProtectedHeader({ alg: "HS256" }).setExpirationTime("1d").sign(signingKey());
  (await cookies()).set("admin_session", token, {
    httpOnly: true,
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 24 * 60 * 60
  });
}

export async function isAdmin() {
  try {
    const token = (await cookies()).get("admin_session")?.value;
    return (await jwtVerify(token, signingKey())).payload.role === "admin";
  } catch { return false; }
}
