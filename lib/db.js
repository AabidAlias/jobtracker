import { MongoClient, GridFSBucket, ObjectId } from "mongodb";

export async function db() {
  globalThis.mongo ??= new MongoClient(process.env.MONGODB_URI).connect().then(async (c) => {
    const database = c.db();
    await Promise.all([
      database.collection("users").createIndex({ email: 1 }, { unique: true }),
      database.collection("apps").createIndex({ uid: 1, date: -1 }),
      database.collection("apps").createIndex({ uid: 1, _id: 1 }),
      database.collection("apps").createIndex({ uid: 1, resumeId: 1 }),
      database.collection("apps").createIndex({ uid: 1, jdFileId: 1 }),
      database.collection("files.files").createIndex({ "metadata.uid": 1 })
    ]);
    return c;
  }).catch((e) => { globalThis.mongo = null; throw e; });
  return (await globalThis.mongo).db();
}
export const bucket = async () => new GridFSBucket(await db(), { bucketName: "files" });
export const oid = (s) => (ObjectId.isValid(s) ? new ObjectId(s) : null);
