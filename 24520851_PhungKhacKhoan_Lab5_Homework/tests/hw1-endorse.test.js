// @vitest-environment node
import request from "supertest";
import { createApp } from "../server/app.js";
import { createVoterHasher } from "../server/endorse.js";
import { AppealSignature } from "../server/models/AppealSignature.js";
import { REELS } from "../shared/evidence.js";
import { bearer, fakeModels, verifyIdToken } from "./fake-models.js";

const ID = REELS[0]._id;
const make = () => {
  const models = fakeModels();
  return { models, app: createApp({ models, verifyIdToken, voterSecret: "s", logger: { error: vi.fn() } }) };
};
const endorse = (app, uid, id = ID) => request(app).patch(`/api/v2/reels/${id}/endorse`).set(uid ? bearer(uid) : {});

describe("HW1 — Endorse idempotent", () => {
  it("lần đầu 200, ký lại 409 và không tăng đếm; người khác vẫn ký được", async () => {
    const { app, models } = make();
    expect((await endorse(app, "a")).body.endorsements).toBe(1);
    expect((await endorse(app, "a")).status).toBe(409);
    expect((await request(app).post(`/api/v2/reels/${ID}/signatures`).set(bearer("a"))).status).toBe(409);
    expect((await endorse(app, "b")).body.endorsements).toBe(2);
    expect(models.signatureCount()).toBe(2);
  });

  it("chưa đăng nhập => 401, không ghi gì", async () => {
    const { app, models } = make();
    expect((await endorse(app, null)).status).toBe(401);
    expect(models.signatureCount()).toBe(0);
  });

  it("clip không tồn tại => 404 và không để lại chữ ký mồ côi; id sai => 400", async () => {
    const { app, models } = make();
    expect((await endorse(app, "a", "f".repeat(24))).status).toBe(404);
    expect(models.signatureCount()).toBe(0);
    expect((await endorse(app, "a", "abc")).status).toBe(400);
  });

  it("GET /me/signatures chỉ trả chữ ký của chính mình", async () => {
    const { app } = make();
    await endorse(app, "a");
    expect((await request(app).get("/api/v2/me/signatures").set(bearer("a"))).body).toEqual([ID]);
    expect((await request(app).get("/api/v2/me/signatures").set(bearer("b"))).body).toEqual([]);
  });

  it("voterHash là HMAC phụ thuộc khóa bí mật; schema có unique index kép", () => {
    expect(createVoterHasher("k1")("u")).toMatch(/^[0-9a-f]{64}$/);
    expect(createVoterHasher("k1")("u")).not.toBe(createVoterHasher("k2")("u"));
    expect(AppealSignature.schema.indexes()).toContainEqual([{ reelId: 1, voterHash: 1 }, expect.objectContaining({ unique: true })]);
  });
});
