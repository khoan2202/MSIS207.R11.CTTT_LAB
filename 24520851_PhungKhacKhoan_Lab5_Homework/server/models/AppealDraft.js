import mongoose from "mongoose";
import { REQUESTED_ACTIONS } from "../../shared/appeal.js";

const appealDraftSchema = new mongoose.Schema(
  {
    reelId: { type: mongoose.Schema.Types.ObjectId, ref: "EvidenceReel", required: true },
    requestedAction: { type: String, required: true, enum: Object.keys(REQUESTED_ACTIONS) },
    summary: { type: String, required: true, minlength: 20, maxlength: 600 },
    flags: { type: [String], default: [] },
    viaAgent: { type: Boolean, default: false },
    authorUid: { type: String, required: true, index: true },
  },
  { timestamps: true },
);

export const AppealDraft = mongoose.model("AppealDraft", appealDraftSchema);

export const toPublicDraft = (d) => ({
  _id: d._id.toString(),
  reelId: d.reelId.toString(),
  requestedAction: d.requestedAction,
  summary: d.summary,
  flags: [...d.flags],
  viaAgent: d.viaAgent,
  createdAt: new Date(d.createdAt).toISOString(),
});
