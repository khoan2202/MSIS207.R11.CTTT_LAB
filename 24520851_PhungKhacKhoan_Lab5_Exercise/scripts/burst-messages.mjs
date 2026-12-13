import mongoose from "mongoose";
import { Message } from "../server/models/Message.js";
import { requireEnv } from "../server/db.js";

// npm run burst -- 50 2000  => ghi thẳng 50 tin vào DB trong 2 giây.
// Không đi qua API nên tin hiện lên web chỉ có thể nhờ Change Stream.
const total = Number(process.argv[2] ?? 50);
const spanMs = Number(process.argv[3] ?? 2000);
await mongoose.connect(requireEnv("MONGODB_URI"));
const started = performance.now();
await Promise.all(Array.from({ length: total }, async (_, i) => {
  await new Promise((r) => { setTimeout(r, (spanMs / total) * i); });
  await Message.create({ roomId: "community-appeal", senderUid: "burst-bot", senderName: "Bot kiểm thử", text: `Tin kiểm thử ${i + 1}/${total}` });
}));
console.log(`Đã ghi ${total} tin trong ${Math.round(performance.now() - started)} ms.`);
await mongoose.disconnect();
