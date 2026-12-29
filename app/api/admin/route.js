import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { fail } from "@/lib/auth";
import { isAdmin, setAdminSession } from "@/lib/admin-auth";

function sameSecret(left, right) {
  const digest = (value) => createHash("sha256").update(value).digest();
  return timingSafeEqual(digest(left), digest(right));
}

export async function POST(req) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return fail("Admin panel is not configured. Set ADMIN_PASSWORD in the server environment.", 503);
  let body;
  try { body = await req.json(); } catch { return fail("Enter the admin password."); }
  const password = typeof body?.password === "string" ? body.password : "";
  if (!sameSecret(password, expected)) return fail("Incorrect admin password.", 401);
  try { await setAdminSession(); } catch { return fail("Admin sign-in is unavailable. Check the server configuration.", 503); }
  const userCount = await (await db()).collection("users").countDocuments({});
  return Response.json({ userCount });
}

export async function GET() {
  if (!(await isAdmin())) return fail("Admin sign-in required.", 401);
  const userCount = await (await db()).collection("users").countDocuments({});
  return Response.json({ userCount });
}

export async function DELETE() {
  (await cookies()).delete("admin_session");
  return Response.json({ ok: true });
}
