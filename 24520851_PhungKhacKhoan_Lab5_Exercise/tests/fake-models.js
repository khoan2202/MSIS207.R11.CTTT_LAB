import { EVIDENCE } from "../shared/evidence.js";

export function fakeMessageModel() {
  const rows = [];
  return {
    rows,
    find: ({ roomId }) => {
      const q = { sort: () => q, limit: () => q, lean: async () => rows.filter((m) => m.roomId === roomId).reverse() };
      return q;
    },
    create: async (data) => {
      const doc = { _id: String(rows.length + 1), createdAt: new Date(1e12 + rows.length), ...data };
      rows.push(doc);
      return doc;
    },
  };
}

// Model giả trong bộ nhớ, cùng giao diện với phần Mongoose mà route dùng.
// Phần nguyên tử của $inc kiểm chứng riêng bằng MongoDB thật (scripts/stress-endorse.mjs).
export function fakeReelModel() {
  const docs = new Map(EVIDENCE.map((e) => [e._id, { ...e }]));
  return {
    docs,
    find: (filter) => {
      const rows = [...docs.values()].filter((d) => Object.entries(filter).every(([k, v]) => d[k] === v));
      const q = { sort: () => q, limit: () => q, lean: async () => rows };
      return q;
    },
    findByIdAndUpdate: vi.fn(async (id, update) => {
      if (!/^[0-9a-f]{24}$/.test(id)) throw Object.assign(new Error("cast"), { name: "CastError" });
      const doc = docs.get(id);
      if (!doc) return null;
      for (const [k, v] of Object.entries(update.$inc)) doc[k] += v;
      return { ...doc };
    }),
  };
}
