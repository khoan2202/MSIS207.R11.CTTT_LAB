import mongoose from "mongoose";

// Unique index kép là thứ DUY NHẤT đảm bảo "mỗi người ký một clip một lần" khi có nhiều request song song.
const appealSignatureSchema = new mongoose.Schema(
  {
    reelId: { type: mongoose.Schema.Types.ObjectId, ref: "EvidenceReel", required: true },
    voterHash: { type: String, required: true, match: /^[0-9a-f]{64}$/ },
  },
  { timestamps: true },
);
appealSignatureSchema.index({ reelId: 1, voterHash: 1 }, { unique: true });

export const AppealSignature = mongoose.model("AppealSignature", appealSignatureSchema);
