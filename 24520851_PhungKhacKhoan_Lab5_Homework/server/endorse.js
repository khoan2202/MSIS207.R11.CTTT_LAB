import { createHmac } from "node:crypto";

// HMAC với khóa bí mật: ai lấy được DB cũng không dò ngược ra uid.
// Không trộn req.ip như slide 30: đổi từ Wi-Fi sang 4G là ký được lần hai.
export const createVoterHasher = (secret) => (uid) => createHmac("sha256", secret).update(uid).digest("hex");

// Trả về { status: "ok", reel } | { status: "duplicate" } | { status: "missing" }
export async function endorseReel({ EvidenceReel, AppealSignature, runInTransaction }, reelId, voterHash) {
  class MissingReel extends Error {}
  try {
    // Ghi chữ ký và tăng đếm cùng thành công hoặc cùng hủy.
    const reel = await runInTransaction(async (session) => {
      await AppealSignature.create([{ reelId, voterHash }], { session });
      const updated = await EvidenceReel.findByIdAndUpdate(
        reelId,
        { $inc: { endorsements: 1 } },
        { new: true, runValidators: true, session },
      );
      if (!updated) throw new MissingReel(); // hủy transaction để không còn chữ ký mồ côi
      return updated;
    });
    return { status: "ok", reel };
  } catch (err) {
    if (err instanceof MissingReel) return { status: "missing" };
    if (err.code === 11000) return { status: "duplicate" };
    throw err;
  }
}
