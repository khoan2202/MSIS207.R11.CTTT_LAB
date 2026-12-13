import { useEffect } from "react";
import { z } from "zod";
import { appealSchema, reelIdSchema } from "../../shared/appeal.js";
import { describeAppeal, fetchTelemetry, fetchTimeline, prepareAppeal, saveDraft } from "./copilotService.js";
import { registerAgentTool } from "./modelContext.js";

const querySchema = z.strictObject({ reelId: reelIdSchema });
const toInputSchema = (schema) => { const { $schema, ...json } = z.toJSONSchema(schema); return json; };
const parseId = (input) => {
  const parsed = querySchema.safeParse(input);
  if (!parsed.success) throw new Error(parsed.error.issues[0].message);
  return parsed.data.reelId;
};

// HW2 — 3 tool. onDraft phải ổn định (dispatch hoặc useCallback) để không đăng ký lại.
export function useCopilotTools(onDraft) {
  useEffect(() => {
    const removers = [
      registerAgentTool({
        name: "queryEvidenceTelemetry",
        description: "Đọc độ ổn định fps, góc giật dọc và độ lệch tiếng của một clip. Dữ liệu mô phỏng.",
        inputSchema: toInputSchema(querySchema),
        readOnlyHint: true,
        execute: async (input) => fetchTelemetry(parseId(input)),
      }),
      registerAgentTool({
        name: "compareBanTimeline",
        description: "So thời điểm quay clip (mô phỏng) với các mốc xử phạt đã công bố trên báo, có link nguồn. Không kết luận đúng sai.",
        inputSchema: toInputSchema(querySchema),
        readOnlyHint: true,
        execute: async (input) => fetchTimeline(parseId(input)),
      }),
      registerAgentTool({
        name: "draftCommunityAppeal",
        description: "Lưu bản nháp kháng nghị vào tài khoản người dùng. Ghi dữ liệu, luôn cần người dùng xác nhận.",
        inputSchema: toInputSchema(appealSchema),
        readOnlyHint: false,
        execute: async (input, client) => {
          const { appeal, flags } = prepareAppeal(input);
          const approved = await client.requestUserInteraction({ reason: "Trợ lý AI muốn lưu nháp kháng nghị thay bạn", details: describeAppeal(appeal, flags) });
          // Trả kết quả thay vì ném lỗi: Chrome giấu nội dung lỗi, agent sẽ không biết là người dùng từ chối.
          if (!approved) return { status: "denied", message: "Người dùng đã từ chối. Không có gì được lưu." };
          const draft = await saveDraft(appeal, { viaAgent: true });
          onDraft(draft);
          return { status: "staged", draftId: draft._id, flags: draft.flags };
        },
      }),
    ];
    return () => removers.forEach((remove) => remove());
  }, [onDraft]);
}
