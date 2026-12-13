import { CHAT_EVENT, channelOf, ROOM_IDS } from "../shared/chatRules.js";
import { toPublicMessage } from "./models/Message.js";

// Ex 2.2 — MongoDB insert -> Change Stream -> Pusher. Nhờ đi qua DB, tin do tiến trình khác ghi cũng được phát.
export function startMessageStream({ Message, pusher, logger = console, retryMs = 1000 }) {
  let stream;
  let resumeToken;
  let timer;
  let stopped = false;
  let queue = Promise.resolve();

  const pipeline = [{ $match: { operationType: "insert", "fullDocument.roomId": { $in: ROOM_IDS } } }];

  async function broadcast(change) {
    const message = toPublicMessage(change.fullDocument);
    try {
      await pusher.trigger(channelOf(message.roomId), CHAT_EVENT, message);
    } catch (err) {
      // Tin đã nằm trong DB; client sẽ thấy khi tải lại lịch sử.
      logger.error("[pusher] không phát được tin", message._id, err.message);
    }
  }

  function open() {
    stream = Message.watch(pipeline, resumeToken ? { resumeAfter: resumeToken } : {});
    stream.on("change", (change) => {
      resumeToken = change._id;
      queue = queue.then(() => broadcast(change)); // tuần tự => giữ đúng thứ tự tin
    });
    stream.on("error", (err) => {
      if (stopped) return;
      logger.error("[change stream] lỗi, sẽ mở lại:", err.message);
      if (err.code === 286) resumeToken = undefined; // oplog đã cuốn qua token cũ
      stream.close().catch(() => {});
      clearTimeout(timer);
      timer = setTimeout(open, retryMs); // mở lại từ resumeToken => không mất tin trong lúc đứt
    });
  }
  open();

  return async function stop() {
    stopped = true;
    clearTimeout(timer);
    await stream.close();
    await queue;
  };
}
