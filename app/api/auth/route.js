import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { setSession, fail } from "@/lib/auth";

export async function POST(req) {
  const b = await req.json();
  const email = String(b.email ?? "").trim().toLowerCase(), password = String(b.password ?? "");
  if (!email.includes("@") || password.length < 8 || password.length > 72) return fail("Enter an email and a password of 8 to 72 characters.");
  const users = (await db()).collection("users");
  if (b.mode === "register") {
    try {
      const r = await users.insertOne({ email, hash: await bcrypt.hash(password, 12) });
      await setSession(String(r.insertedId));
    } catch (e) {
      if (e.code === 11000) return fail("That email already has an account.", 409);
      throw e;
    }
  } else {
    const u = await users.findOne({ email });
    if (!u || !(await bcrypt.compare(password, u.hash))) return fail("Email or password is incorrect.", 401);
    await setSession(String(u._id));
  }
  return Response.json({ ok: true });
}
export async function DELETE() {
  (await cookies()).delete("session");
  return Response.json({ ok: true });
}
