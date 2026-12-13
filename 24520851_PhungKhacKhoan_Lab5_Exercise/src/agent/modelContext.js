import { requestUserInteraction } from "./consent.js";

// Lớp bọc WebMCP.
// - Slide dùng navigator.modelContext + unregisterTool(). Bản đặc tả hiện tại đã chuyển sang
//   document.modelContext, inputSchema, annotations.readOnlyHint và gỡ tool bằng AbortSignal.
// - Lớp này hỗ trợ cả hai, và giữ danh sách tool để bảng "Agent giả lập" gọi được khi trình duyệt chưa có WebMCP.
export function getModelContext() {
  if (typeof document !== "undefined" && "modelContext" in document) return document.modelContext;
  if (typeof navigator !== "undefined" && "modelContext" in navigator) return navigator.modelContext;
  return null;
}

let tools = new Map();
const listeners = new Set();
const update = (change) => { tools = new Map(tools); change(tools); listeners.forEach((fn) => fn()); };
export const subscribeTools = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const readTools = () => tools;

// client truyền cho execute(params, client) đúng như contract trong slide.
const createClient = (signal) => ({ requestUserInteraction: (request) => requestUserInteraction(request, signal) });

// Đăng ký tool, trả về hàm gỡ để dùng thẳng làm cleanup của useEffect.
export function registerAgentTool({ name, description, inputSchema, readOnlyHint = false, untrustedContentHint = false, execute }) {
  const controller = new AbortController();
  const run = (input, options) => execute(input ?? {}, createClient(options?.signal ?? controller.signal));
  const tool = { name, description, inputSchema, readOnlyHint, run };
  update((map) => map.set(name, tool));

  const context = getModelContext();
  if (context) {
    const definition = {
      name,
      description,
      inputSchema,
      parameters: inputSchema, // tên trường trong slide
      readOnlyHint,
      annotations: { readOnlyHint, untrustedContentHint },
      execute: run,
    };
    // Bản mới trả Promise (reject khi signal abort), bản cũ trả undefined.
    Promise.resolve(context.registerTool(definition, { signal: controller.signal })).catch((err) => {
      if (!controller.signal.aborted) console.warn(`WebMCP không nhận tool ${name}:`, err.message);
    });
  }

  return () => {
    controller.abort();
    context?.unregisterTool?.(name);
    // StrictMode mount lại ngay: chỉ xóa nếu tool hiện tại đúng là bản này.
    if (tools.get(name) === tool) update((map) => map.delete(name));
  };
}

// Gọi tool như một agent trong trình duyệt sẽ gọi.
export async function callAgentTool(name, input, signal) {
  const tool = tools.get(name);
  if (!tool) throw new Error(`Không có tool ${name}.`);
  return tool.run(input, { signal });
}
