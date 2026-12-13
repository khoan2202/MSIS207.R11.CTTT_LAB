// Cổng xin phép người dùng. Tool ghi dữ liệu phải chờ kết quả true từ đây.
// Yêu cầu tới dồn dập thì xếp hàng, mỗi lần chỉ hiện một hộp thoại.
let queue = [];
const listeners = new Set();
const emit = () => listeners.forEach((fn) => fn());
let nextId = 1;

export const subscribeConsent = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
export const readConsent = () => queue[0] ?? null;

export function requestUserInteraction({ reason, prompt, details = {} }, signal) {
  // Không có giao diện nào để hỏi thì từ chối, không được coi như đã đồng ý.
  if (signal?.aborted || listeners.size === 0) return Promise.resolve(false);
  return new Promise((resolve) => {
    const request = { id: nextId, reason: reason ?? prompt ?? "Xác nhận thao tác", details, resolve };
    nextId += 1;
    queue = [...queue, request];
    signal?.addEventListener("abort", () => settleConsent(request.id, false), { once: true });
    emit();
  });
}

export function settleConsent(id, approved) {
  const request = queue.find((r) => r.id === id);
  if (!request) return;
  queue = queue.filter((r) => r.id !== id);
  request.resolve(approved === true);
  emit();
}
