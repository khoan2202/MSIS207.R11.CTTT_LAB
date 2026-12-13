// @vitest-environment node
import request from "supertest";
import { createApp } from "../server/app.js";
import { EvidenceReel } from "../server/models/EvidenceReel.js";
import { EVIDENCE } from "../shared/evidence.js";
import { fakeReelModel } from "./fake-models.js";

const ID = EVIDENCE[0]._id;
const make = () => {
  const Reel = fakeReelModel();
  const logger = { error: vi.fn() };
  return { Reel, logger, app: createApp({ models: { EvidenceReel: Reel }, logger }) };
};

describe("Ex 1.2 — Reels API", () => {
  it("GET lọc theo người chơi; toán tử Mongo trong query string bị bỏ qua", async () => {
    const { app } = make();
    expect((await request(app).get("/api/v2/reels?player=Himass")).body).toHaveLength(10);
    expect((await request(app).get("/api/v2/reels?player[$ne]=Himass")).body).toHaveLength(20);
  });

  it("PATCH endorse dùng $inc, không đọc-sửa-ghi", async () => {
    const { app, Reel } = make();
    const res = await request(app).patch(`/api/v2/reels/${ID}/endorse`);
    expect(res.body.endorsements).toBe(1);
    expect(Reel.findByIdAndUpdate).toHaveBeenCalledWith(ID, { $inc: { endorsements: 1 } }, { new: true, runValidators: true });
  });

  it("id không tồn tại => 404, id sai định dạng => 400", async () => {
    const { app } = make();
    expect((await request(app).patch("/api/v2/reels/ffffffffffffffffffffffff/endorse")).status).toBe(404);
    expect((await request(app).patch("/api/v2/reels/abc/endorse")).status).toBe(400);
  });

  it("DB reject => Express 5 tự chuyển sang error handler, trả 500 không lộ chi tiết", async () => {
    const { app, Reel, logger } = make();
    Reel.findByIdAndUpdate.mockRejectedValue(new Error("mongodb://user:pass@host sập"));
    const res = await request(app).patch(`/api/v2/reels/${ID}/endorse`);
    expect(res.status).toBe(500);
    expect(JSON.stringify(res.body)).not.toContain("mongodb");
    expect(logger.error).toHaveBeenCalled();
  });

  it("schema: endorsements là số không âm, thiếu telemetry thì từ chối", () => {
    const ok = new EvidenceReel({ ...EVIDENCE[0] });
    expect(ok.validateSync()).toBeUndefined();
    expect(new EvidenceReel({ ...EVIDENCE[0], endorsements: -1 }).validateSync().errors.endorsements).toBeTruthy();
    expect(new EvidenceReel({ title: "x" }).validateSync().errors.verticalRecoilDeg).toBeTruthy();
  });
});
