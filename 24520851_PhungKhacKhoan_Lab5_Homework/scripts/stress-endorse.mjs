import mongoose from "mongoose";
import { connectDb, requireEnv } from "../server/db.js";
import { createVoterHasher, endorseReel } from "../server/endorse.js";
import { initModels, models } from "../server/models/index.js";
import { REELS } from "../shared/evidence.js";

// npm run stress — chạy trên MongoDB thật: 50 người khác nhau, mỗi người gửi 4 lần cùng lúc.
await connectDb(requireEnv("MONGODB_URI"));
await initModels();
const { EvidenceReel, AppealSignature } = models;
const hash = createVoterHasher("stress-test");
const { _id, ...fields } = REELS[0];
const reel = await EvidenceReel.create({ ...fields, title: "Nháp stress test" });
const tally = {};
const started = performance.now();
await Promise.all(Array.from({ length: 200 }, async (_, i) => {
  const { status } = await endorseReel(models, reel._id, hash(`user-${i % 50}`));
  tally[status] = (tally[status] ?? 0) + 1;
}));
const [{ endorsements }, signatures] = await Promise.all([EvidenceReel.findById(reel._id).lean(), AppealSignature.countDocuments({ reelId: reel._id })]);
console.log(`200 request từ 50 người trong ${Math.round(performance.now() - started)} ms`);
console.log(`  thành công: ${tally.ok}, trùng (409): ${tally.duplicate}`);
console.log(`  endorsements = ${endorsements}, số chữ ký = ${signatures}`);

const ghost = new mongoose.Types.ObjectId();
const missing = await endorseReel(models, ghost, hash("user-0"));
console.log(`clip không tồn tại: ${missing.status}, chữ ký mồ côi = ${await AppealSignature.countDocuments({ reelId: ghost })}`);

await AppealSignature.deleteMany({ reelId: reel._id });
await EvidenceReel.deleteOne({ _id: reel._id });
await mongoose.disconnect();
if (endorsements !== 50 || signatures !== 50) process.exitCode = 1;
