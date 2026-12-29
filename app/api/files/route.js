import { bucket } from "@/lib/db";
import { userId, fail } from "@/lib/auth";

export async function GET() {
  const uid = await userId();
  if (!uid) return fail("Sign in first.", 401);
  return Response.json(await (await bucket()).find({ "metadata.uid": uid }).toArray());
}
export async function POST(req) {
  const uid = await userId();
  if (!uid) return fail("Sign in first.", 401);
  const form = await req.formData(), file = form.get("file");
  if (!file?.arrayBuffer || file.size > 4e6) return fail("Choose a PDF or DOCX under 4 MB.");
  const data = Buffer.from(await file.arrayBuffer()), ext = file.name.split(".").pop().toLowerCase();
  const magic = data.subarray(0, 4).toString("latin1");
  if (!((ext === "pdf" && magic === "%PDF") || (ext === "docx" && magic.startsWith("PK")))) return fail("Only PDF and DOCX files are accepted.");
  const up = (await bucket()).openUploadStream(file.name, { metadata: {
    uid, ext, label: String(form.get("label") || file.name), category: String(form.get("category") || ""),
    kind: form.get("kind") === "jd" ? "jd" : "resume" } });
  await new Promise((ok, no) => up.on("finish", ok).on("error", no).end(data));
  return Response.json({ id: String(up.id) });
}
