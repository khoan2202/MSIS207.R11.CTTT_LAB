import { useEffect } from "react";
import { registerAgentTool } from "../agent/modelContext.js";
import { useAppDispatch } from "../context/AppProvider.jsx";

// Live Defense D — tool "nguy hiểm": sửa số liệu telemetry (chỉ trong bộ nhớ trang). Bắt buộc xin phép trước khi chạy.
export function useTelemetryMutationTool() {
  const dispatch = useAppDispatch();
  useEffect(
    () =>
      registerAgentTool({
        name: "mutateReelTelemetry",
        description: "Sửa fps của một clip trong bộ nhớ trang (demo). Luôn cần người dùng xác nhận.",
        inputSchema: {
          type: "object",
          properties: { reelId: { type: "string", pattern: "^[0-9a-f]{24}$" }, fps: { type: "number", minimum: 1, maximum: 240 } },
          required: ["reelId", "fps"],
          additionalProperties: false,
        },
        readOnlyHint: false,
        execute: async ({ reelId, fps }, client) => {
          if (!/^[0-9a-f]{24}$/.test(reelId) || !(fps >= 1 && fps <= 240)) throw new Error("reelId hoặc fps không hợp lệ.");
          const ok = await client.requestUserInteraction({ reason: "Trợ lý AI muốn SỬA số liệu telemetry", details: { Clip: reelId, "fps mới": fps } });
          if (!ok) throw new Error("Người dùng đã từ chối thao tác.");
          dispatch({ type: "SET_FPS", payload: { id: reelId, fps } });
          return { status: "updated", reelId, fps };
        },
      }),
    [dispatch],
  );
}
