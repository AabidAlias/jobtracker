import { bucket, oid } from "@/lib/db";

export async function attachmentsBelongTo(uid, app) {
  const ids = [...new Set([app.resumeId, app.jdFileId].filter(Boolean))];
  if (ids.length === 0) return true;
  const objectIds = ids.map(oid);
  if (objectIds.some((id) => !id)) return false;
  const owned = await (await bucket()).find({
    _id: { $in: objectIds },
    "metadata.uid": uid
  }).project({ _id: 1 }).toArray();
  return owned.length === objectIds.length;
}
