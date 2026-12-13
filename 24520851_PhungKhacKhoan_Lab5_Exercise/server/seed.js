import { EVIDENCE } from "../shared/evidence.js";
import { connectDb, disconnectDb, requireEnv } from "./db.js";
import { EvidenceReel } from "./models/EvidenceReel.js";

// Chạy lại nhiều lần vẫn an toàn: cập nhật theo _id, endorsements chỉ đặt khi tạo mới nên không mất số đếm.
await connectDb(requireEnv("MONGODB_URI"));
const result = await EvidenceReel.bulkWrite(
  EVIDENCE.map(({ _id, endorsements, ...fields }) => ({
    updateOne: { filter: { _id }, update: { $set: fields, $setOnInsert: { endorsements } }, upsert: true },
  })),
);
console.log(`Reels: ${result.upsertedCount} mới, ${result.modifiedCount} cập nhật.`);
await disconnectDb();
