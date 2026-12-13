import { useEffect } from "react";
import { registerAgentTool } from "../agent/modelContext.js";
import { filterEvidence } from "../components/evidenceView.js";
import { PLAYERS } from "../../shared/evidence.js";

// Ex 3.1 — Tool CHỈ ĐỌC: agent tra cứu clip mà không cần cào HTML.
export function useEvidenceMcp(evidenceList) {
  useEffect(
    () =>
      registerAgentTool({
        name: "searchEvidenceClips",
        description: "Tra cứu telemetry FPS và clip handcam theo người chơi. Dữ liệu mô phỏng. Chỉ đọc.",
        inputSchema: {
          type: "object",
          properties: { player: { type: "string", enum: PLAYERS, description: "Tên người chơi" } },
          required: ["player"],
          additionalProperties: false,
        },
        readOnlyHint: true,
        // inputSchema chỉ là gợi ý cho agent => vẫn phải tự kiểm tra đầu vào.
        execute: async ({ player }) => {
          if (!PLAYERS.includes(player)) throw new Error(`player phải là một trong: ${PLAYERS.join(", ")}.`);
          const clips = filterEvidence(evidenceList, { filterTag: player });
          return {
            player,
            total: clips.length,
            simulated: true,
            clips: clips.map(({ _id, title, stage, fps, verticalRecoilDeg, syncOffsetMs }) => ({ _id, title, stage, fps, verticalRecoilDeg, syncOffsetMs })),
          };
        },
      }),
    [evidenceList],
  );
}
