import { appealSchema, firstIssue, inspectUntrusted, REQUESTED_ACTIONS } from "../../shared/appeal.js";
import { authHeader } from "../context/AuthProvider.jsx";
import { fetchJson } from "../lib/api.js";

// Giao diện cho người và tool cho agent cùng gọi các hàm này => hai bên luôn theo một luật.
export const fetchTelemetry = (reelId, signal) => fetchJson(`/api/v2/reels/${reelId}/telemetry`, { signal });
export const fetchTimeline = (reelId, signal) => fetchJson(`/api/v2/reels/${reelId}/timeline`, { signal });
export const fetchDrafts = async (signal) => fetchJson("/api/v2/appeal-drafts", { headers: await authHeader(), signal });

// Kiểm tra và làm sạch. Ném lỗi có nội dung đọc được nếu không hợp lệ.
export function prepareAppeal(input) {
  const parsed = appealSchema.safeParse(input);
  if (!parsed.success) throw new Error(firstIssue(parsed.error));
  const { text, flags } = inspectUntrusted(parsed.data.summary);
  const clean = appealSchema.safeParse({ ...parsed.data, summary: text });
  if (!clean.success) throw new Error(firstIssue(clean.error));
  return { appeal: clean.data, flags };
}

export async function saveDraft(appeal, { viaAgent = false } = {}) {
  return fetchJson("/api/v2/appeal-drafts", { method: "POST", headers: await authHeader(), body: { ...appeal, viaAgent } });
}

export const describeAppeal = (appeal, flags) => ({
  "Mã clip": appeal.reelId,
  "Yêu cầu": REQUESTED_ACTIONS[appeal.requestedAction],
  "Nội dung": appeal.summary,
  ...(flags.length > 0 && { "Cảnh báo": flags.join("; ") }),
});
