// @vitest-environment node
import { EventEmitter } from "node:events";
import request from "supertest";
import { createApp } from "../server/app.js";
import { startMessageStream } from "../server/changeStream.js";
import { bearer, fakeModels, verifyIdToken } from "./fake-models.js";

const url = (room) => `/api/v2/rooms/${room}/messages`;
const make = () => {
  const models = fakeModels();
  return { models, app: createApp({ models, verifyIdToken, voterSecret: "s", logger: { error: vi.fn() } }) };
};

describe("HW3 — Chat API", () => {
  it("token thiếu, sai hoặc sai kiểu => 401, DB không bị ghi", async () => {
    const { app, models } = make();
    for (const auth of [undefined, "Bearer xxx", "Basic uid:a", "Bearer "]) {
      const req = request(app).post(url("hen-ho")).send({ text: "x" });
      if (auth) req.set("Authorization", auth);
      expect((await req).status).toBe(401);
    }
    expect(models.messages).toHaveLength(0);
  });

  it("tin phòng nào chỉ nằm ở phòng đó; danh tính lấy từ token, không lộ uid", async () => {
    const { app, models } = make();
    const res = await request(app).post(url("hen-ho")).set(bearer("khiem")).send({ text: "chào", senderName: "Admin", senderUid: "x", role: "moderator" });
    expect(res.body).toMatchObject({ senderName: "khiem", role: "member", roomId: "hen-ho" });
    expect(res.body.senderUid).toBeUndefined();
    expect(models.messages[0].senderUid).toBe("khiem");
    expect((await request(app).get(url("hen-ho"))).body).toHaveLength(1);
    expect((await request(app).get(url("community-appeal"))).body).toHaveLength(0);
    expect((await request(app).get(url("phong-la"))).status).toBe(404);
  });

  it("Change Stream lọc theo phòng, phát đúng kênh và mở lại khi lỗi", async () => {
    vi.useFakeTimers();
    const streams = [];
    const watch = vi.fn(() => { const s = Object.assign(new EventEmitter(), { close: async () => {} }); streams.push(s); return s; });
    const pusher = { trigger: vi.fn(async () => {}) };
    const stop = startMessageStream({ Message: { watch }, pusher, logger: { error: vi.fn() } });
    expect(watch.mock.calls[0][0][0].$match["fullDocument.roomId"].$in).toEqual(["community-appeal", "hen-ho"]);
    streams[0].emit("change", { _id: "t1", fullDocument: { _id: "m1", roomId: "hen-ho", text: "a", senderName: "A", role: "member", createdAt: new Date() } });
    await vi.advanceTimersByTimeAsync(1);
    expect(pusher.trigger).toHaveBeenCalledWith("room-hen-ho", "chat-message", expect.objectContaining({ _id: "m1" }));
    streams[0].emit("error", new Error("đứt"));
    await vi.advanceTimersByTimeAsync(1000);
    expect(watch.mock.calls[1][1]).toEqual({ resumeAfter: "t1" });
    await stop();
    vi.useRealTimers();
  });
});
