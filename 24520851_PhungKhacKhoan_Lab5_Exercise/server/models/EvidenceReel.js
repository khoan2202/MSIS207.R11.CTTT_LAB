import mongoose from "mongoose";

// Ex 1.2 — endorsements là Number (bản cũ khai báo likes: String nên $inc báo lỗi).
const evidenceReelSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    player: { type: String, required: true, trim: true },
    stage: { type: String, required: true, trim: true },
    videoUrl: { type: String, required: true },
    posterUrl: { type: String, required: true },
    fps: { type: Number, required: true, default: 60, min: 1 },
    verticalRecoilDeg: { type: Number, required: true },
    syncOffsetMs: { type: Number, required: true },
    endorsements: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true },
);
evidenceReelSchema.index({ createdAt: -1, endorsements: -1 });

export const EvidenceReel = mongoose.model("EvidenceReel", evidenceReelSchema);
