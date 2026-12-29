import { db, oid } from "@/lib/db";
import { userId, fail } from "@/lib/auth";
import { clean } from "@/lib/clean";
import { attachmentsBelongTo } from "@/lib/app-ownership";

export async function PUT(req, { params }) {
  const uid = await userId(), _id = oid((await params).id);
  if (!uid) return fail("Sign in first.", 401);
  const a = clean(await req.json());
  const apps = (await db()).collection("apps");
  const old = _id && (await apps.findOne({ _id, uid }));
  if (!old || !a) return fail("Could not save this application.");
  if (!(await attachmentsBelongTo(uid, a))) return fail("Choose resume and JD files from your own files.", 403);
  const update = { $set: a };
  if (old.status !== a.status) update.$push = { history: { status: a.status, at: new Date() } };
  await apps.updateOne({ _id, uid }, update);
  return Response.json({ ok: true });
}
export async function DELETE(_req, { params }) {
  const uid = await userId(), _id = oid((await params).id);
  if (!uid) return fail("Sign in first.", 401);
  if (_id) await (await db()).collection("apps").deleteOne({ _id, uid });
  return Response.json({ ok: true });
}
