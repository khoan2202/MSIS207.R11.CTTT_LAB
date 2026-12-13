import { REELS } from "../shared/evidence.js";
import { connectDb, disconnectDb, requireEnv } from "./db.js";
import { initModels, models } from "./models/index.js";

await connectDb(requireEnv("MONGODB_URI"));
await initModels();
const result = await models.EvidenceReel.bulkWrite(
  REELS.map(({ _id, endorsements, ...fields }) => ({
    updateOne: { filter: { _id }, update: { $set: fields, $setOnInsert: { endorsements } }, upsert: true },
  })),
);
console.log(`Reels: ${result.upsertedCount} mới, ${result.modifiedCount} cập nhật.`);
await disconnectDb();
