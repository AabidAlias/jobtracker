import { db } from "@/lib/db";
import { userId, fail } from "@/lib/auth";
import { clean } from "@/lib/clean";
import { attachmentsBelongTo } from "@/lib/app-ownership";

export async function GET() {
  const uid = await userId();
  if (!uid) return fail("Sign in first.", 401);
  return Response.json(await (await db()).collection("apps").find({ uid }).sort({ date: -1 }).toArray());
}
export async function POST(req) {
  const uid = await userId();
  if (!uid) return fail("Sign in first.", 401);
  const a = clean(await req.json());
  if (!a) return fail("Company, job title and status are required.");
  if (!(await attachmentsBelongTo(uid, a))) return fail("Choose resume and JD files from your own files.", 403);
  await (await db()).collection("apps").insertOne({ ...a, uid, history: [{ status: a.status, at: new Date() }] });
  return Response.json({ ok: true });
}
