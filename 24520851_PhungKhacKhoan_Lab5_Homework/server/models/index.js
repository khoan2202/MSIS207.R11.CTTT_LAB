import mongoose from "mongoose";
import { AppealDraft } from "./AppealDraft.js";
import { AppealSignature } from "./AppealSignature.js";
import { EvidenceReel } from "./EvidenceReel.js";
import { Message } from "./Message.js";

export async function runInTransaction(work) {
  const session = await mongoose.startSession();
  try {
    return await session.withTransaction(() => work(session)); // tự thử lại khi hai transaction đụng nhau
  } finally {
    await session.endSession();
  }
}

// Chờ tạo xong collection + index trước khi nhận request: thiếu unique index thì ký trùng sẽ lọt.
export const initModels = () => Promise.all([EvidenceReel.init(), AppealSignature.init(), AppealDraft.init(), Message.init()]);

export const models = { EvidenceReel, AppealSignature, AppealDraft, Message, runInTransaction };
