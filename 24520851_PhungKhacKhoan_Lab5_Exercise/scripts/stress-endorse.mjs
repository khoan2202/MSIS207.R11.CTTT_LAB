import mongoose from "mongoose";
import { EvidenceReel } from "../server/models/EvidenceReel.js";
import { requireEnv } from "../server/db.js";
import { EVIDENCE } from "../shared/evidence.js";

// npm run stress — bắn N request PATCH đồng thời vào API đang chạy, rồi so với cách đọc-sửa-save().
const N = 200;
const API = process.env.VITE_API_URL ?? "http://localhost:3003";
const id = EVIDENCE[0]._id;
await mongoose.connect(requireEnv("MONGODB_URI"));
const count = async (_id) => (await EvidenceReel.findById(_id).lean()).endorsements;

const before = await count(id);
const started = performance.now();
const statuses = await Promise.all(Array.from({ length: N }, () => fetch(`${API}/api/v2/reels/${id}/endorse`, { method: "PATCH" }).then((r) => r.status)));
const ms = Math.round(performance.now() - started);
const after = await count(id);
console.log(`$inc qua API      : ${N} request, ${statuses.filter((s) => s === 200).length} trả 200, ${before} -> ${after} (tăng ${after - before}) trong ${ms} ms`);

// Đối chứng trên một document nháp: read-modify-write làm mất cập nhật.
const { _id, ...fields } = EVIDENCE[1];
const temp = await EvidenceReel.create({ ...fields, title: "Nháp stress test", endorsements: 0 });
await Promise.all(Array.from({ length: N }, async () => {
  const doc = await EvidenceReel.findById(temp._id);
  doc.endorsements += 1;
  await doc.save();
}));
console.log(`đọc-sửa-save()    : ${N} lượt, 0 -> ${await count(temp._id)} (mất ${N - (await count(temp._id))} lượt)`);
await EvidenceReel.deleteOne({ _id: temp._id });
await mongoose.disconnect();
if (after - before !== N) process.exitCode = 1;
