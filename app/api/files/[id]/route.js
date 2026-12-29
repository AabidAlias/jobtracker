import { Readable } from "node:stream";
import { db, bucket, oid } from "@/lib/db";
import { userId, fail } from "@/lib/auth";

async function owned(params) {
  const uid = await userId(), _id = oid((await params).id);
  if (!uid || !_id) return {};
  const b = await bucket();
  const [file] = await b.find({ _id, "metadata.uid": uid }).toArray();
  return { uid, b, file };
}
export async function GET(req, { params }) {
  const { b, file } = await owned(params);
  if (!file) return fail("File not found.", 404);
  const pdf = file.metadata.ext === "pdf";
  const inline = pdf && !new URL(req.url).searchParams.has("download");
  return new Response(Readable.toWeb(b.openDownloadStream(file._id)), { headers: {
    "Content-Type": pdf ? "application/pdf" : "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "Content-Disposition": `${inline ? "inline" : "attachment"}; filename*=UTF-8''${encodeURIComponent(file.filename)}`,
    "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store" } });
}
export async function DELETE(_req, { params }) {
  const { uid, b, file } = await owned(params);
  if (!file) return fail("File not found.", 404);
  const id = String(file._id);
  if (await (await db()).collection("apps").findOne({ uid, $or: [{ resumeId: id }, { jdFileId: id }] }))
    return fail("This file is linked to an application, so it was kept.", 409);
  await b.delete(file._id);
  return Response.json({ ok: true });
}
