// @vitest-environment node
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import request from "supertest";
import { createApp } from "../server/app.js";
import { fakeModels, verifyIdToken } from "./fake-models.js";

describe("HW3 — Deploy một dịch vụ", () => {
  it("route React trả index.html; API lạ và file thiếu vẫn là 404", async () => {
    const staticDir = fs.mkdtempSync(path.join(os.tmpdir(), "lab5-"));
    fs.writeFileSync(path.join(staticDir, "index.html"), "<title>app</title>");
    const app = createApp({ models: fakeModels(), verifyIdToken, voterSecret: "s", staticDir });
    expect((await request(app).get("/chat")).text).toContain("<title>app</title>");
    expect((await request(app).get("/api/ghost")).status).toBe(404);
    expect((await request(app).get("/clips/none.mp4")).status).toBe(404);
    fs.rmSync(staticDir, { recursive: true });
  });
  it(".env bị gitignore và .env.example có đủ mọi biến mà code dùng", () => {
    expect(fs.readFileSync(".gitignore", "utf8")).toMatch(/^\.env\r?$/m);
    const example = fs.readFileSync(".env.example", "utf8");
    const files = fs.globSync("{src,server}/**/*.{js,jsx}").map((f) => fs.readFileSync(f, "utf8")).join("\n");
    const used = new Set([...files.matchAll(/(?:env\.|requireEnv\(")([A-Z][A-Z0-9_]+)/g)].map((m) => m[1]));
    expect(used.size).toBeGreaterThan(10);
    for (const name of used) expect(example).toMatch(new RegExp(`^${name}=`, "m"));
  });
});
