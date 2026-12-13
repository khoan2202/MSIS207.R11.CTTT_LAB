import mongoose from "mongoose";
import { MAX_MESSAGE, ROOM_IDS } from "../../shared/chatRules.js";

const messageSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true, enum: ROOM_IDS },
    senderUid: { type: String, required: true },
    senderName: { type: String, required: true, trim: true, maxlength: 80 },
    role: { type: String, enum: ["member", "moderator"], default: "member" },
    viaAgent: { type: Boolean, default: false },
    text: { type: String, required: true, trim: true, maxlength: MAX_MESSAGE },
  },
  { timestamps: true },
);
messageSchema.index({ roomId: 1, createdAt: -1 });

export const Message = mongoose.model("Message", messageSchema);

// Dữ liệu gửi ra client: không lộ senderUid.
export const toPublicMessage = (doc) => ({
  _id: doc._id.toString(),
  roomId: doc.roomId,
  senderName: doc.senderName,
  role: doc.role,
  viaAgent: Boolean(doc.viaAgent),
  text: doc.text,
  createdAt: new Date(doc.createdAt).toISOString(),
});
