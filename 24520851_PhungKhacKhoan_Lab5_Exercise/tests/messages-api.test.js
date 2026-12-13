// @vitest-environment node
import { EventEmitter } from "node:events";
import request from "supertest";
import { createApp } from "../server/app.js";
import { startMessageStream } from "../server/changeStream.js";
import { fakeMessageModel, fakeReelModel } from "./fake-models.js";

const URL = "/api/v2/rooms/community-appeal/messages";
function make() {
  const Message = fakeMessageModel();
  const verifyIdToken = async (t) => {
    if (t !== "good") throw new Error("bad token");
    return { uid: "u1", name: "Khoan" };
  };
  return { Message, app: createApp({ models: { EvidenceReel: fakeReelModel(), Message }, verifyIdToken, logger: { error: vi.fn() } }) };
}

describe("Ex 2.2 — API có xác thực", () => {
  it("thiếu token hoặc token sai => 401 và KHÔNG ghi DB", async () => {
    const { app, Message } = make();
    expect((await request(app).post(URL).send({ text: "x" })).status).toBe(401);
    expect((await request(app).post(URL).set("Authorization", "Bearer bad").send({ text: "x" })).status).toBe(401);
    expect((await request(app).post(URL).set("Authorization", "Basic good").send({ text: "x" })).status).toBe(401);
    expect(Message.rows).toHaveLength(0);
  });

  it("danh tính lấy từ token, bỏ qua tên và uid giả trong body; phản hồi không lộ uid", async () => {
    const { app, Message } = make();
    const res = await request(app).post(URL).set("Authorization", "Bearer good").send({ text: " chào ", senderName: "Admin", senderUid: "u9", role: "moderator" });
    expect(res.status).toBe(201);
    expect(Message.rows[0]).toMatchObject({ senderName: "Khoan", senderUid: "u1", role: "member" });
    expect(res.body.senderUid).toBeUndefined();
  });

  it("nội dung rỗng => 400, phòng lạ => 400/404, gửi quá 30 tin/phút => 429", async () => {
    const { app } = make();
    const post = (url, text) => request(app).post(url).set("Authorization", "Bearer good").send({ text });
    expect((await post(URL, "   ")).status).toBe(400);
    expect((await post("/api/v2/rooms/ghost/messages", "x")).status).toBe(400);
    expect((await request(app).get("/api/v2/rooms/ghost/messages")).status).toBe(404);
    for (let i = 0; i < 28; i += 1) await post(URL, `t${i}`);
    const limited = await post(URL, "nữa");
    expect(limited.status).toBe(429);
    expect(limited.headers["retry-after"]).toBeTruthy();
  });
});

describe("Ex 2.2 — Change Stream", () => {
  const change = (i) => ({ _id: `token${i}`, fullDocument: { _id: `m${i}`, roomId: "hen-ho", text: `t${i}`, senderName: "A", role: "member", senderUid: "secret", createdAt: new Date(i) } });

  it("phát đúng thứ tự, có _id, không có senderUid; lỗi stream thì mở lại từ resumeToken", async () => {
    vi.useFakeTimers();
    const streams = [];
    const watch = vi.fn(() => { const s = Object.assign(new EventEmitter(), { close: vi.fn(async () => {}) }); streams.push(s); return s; });
    const sent = [];
    const pusher = { trigger: vi.fn(async (ch, ev, m) => { await new Promise((r) => { setTimeout(r, m._id === "m1" ? 50 : 1); }); sent.push([ch, ev, m]); }) };
    const stop = startMessageStream({ Message: { watch }, pusher, logger: { error: vi.fn() } });
    streams[0].emit("change", change(1));
    streams[0].emit("change", change(2));
    await vi.advanceTimersByTimeAsync(100);
    expect(sent.map(([, , m]) => m._id)).toEqual(["m1", "m2"]);
    expect(sent[0].slice(0, 2)).toEqual(["room-hen-ho", "chat-message"]);
    expect(sent[0][2].senderUid).toBeUndefined();
    streams[0].emit("error", new Error("mất kết nối"));
    await vi.advanceTimersByTimeAsync(1000);
    expect(watch).toHaveBeenCalledTimes(2);
    expect(watch.mock.calls[1][1]).toEqual({ resumeAfter: "token2" });
    await stop();
    vi.useRealTimers();
  });
});
