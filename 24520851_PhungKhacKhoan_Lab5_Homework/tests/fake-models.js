import { REELS } from "../shared/evidence.js";

const query = (rows) => { const q = { sort: () => q, limit: () => q, lean: async () => rows }; return q; };
const isId = (id) => /^[0-9a-f]{24}$/.test(String(id));

// Model giả trong bộ nhớ. Transaction giả: lỗi thì khôi phục lại dữ liệu trước đó.
// Hành vi thật (unique index, transaction đụng nhau) kiểm chứng bằng npm run stress.
export function fakeModels() {
  const reels = new Map(REELS.map((r) => [r._id, { ...r }]));
  let signatures = [];
  const drafts = [];
  const messages = [];
  return {
    drafts,
    reels,
    signatureCount: () => signatures.length,
    EvidenceReel: {
      find: () => query([...reels.values()]),
      findById: (id) => query(reels.get(String(id)) ?? null),
      findByIdAndUpdate: vi.fn(async (id, update) => {
        const doc = reels.get(String(id));
        if (!doc) return null;
        doc.endorsements += update.$inc.endorsements;
        return { ...doc };
      }),
    },
    AppealSignature: {
      find: ({ voterHash }) => query(signatures.filter((s) => s.voterHash === voterHash)),
      create: async ([doc]) => {
        if (!isId(doc.reelId)) throw Object.assign(new Error("cast"), { name: "ValidationError" });
        if (signatures.some((s) => s.reelId === doc.reelId && s.voterHash === doc.voterHash)) throw Object.assign(new Error("E11000"), { code: 11000 });
        signatures.push(doc);
      },
    },
    AppealDraft: {
      find: ({ authorUid }) => query(drafts.filter((d) => d.authorUid === authorUid)),
      create: async (data) => {
        const doc = { _id: String(drafts.length + 1), createdAt: new Date(1e12), ...data };
        drafts.push(doc);
        return doc;
      },
    },
    messages,
    Message: {
      find: ({ roomId }) => query(messages.filter((m) => m.roomId === roomId).reverse()),
      create: async (data) => {
        const doc = { _id: String(messages.length + 1), createdAt: new Date(1e12 + messages.length), ...data };
        messages.push(doc);
        return doc;
      },
    },
    runInTransaction: async (work) => {
      const backup = [...signatures];
      try { return await work("session"); } catch (err) { signatures = backup; throw err; }
    },
  };
}

// Token hợp lệ trong test có dạng "uid:<tên>".
export const verifyIdToken = async (token) => {
  if (!token.startsWith("uid:")) throw new Error("bad token");
  return { uid: token.slice(4), name: token.slice(4) };
};
export const bearer = (uid) => ({ Authorization: `Bearer uid:${uid}` });
