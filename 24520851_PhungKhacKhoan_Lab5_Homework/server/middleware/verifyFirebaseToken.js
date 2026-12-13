// verifyIdToken truyền từ ngoài vào để test không cần Firebase.
export function createVerifyFirebaseToken(verifyIdToken) {
  return async function verifyFirebaseToken(req, res, next) {
    const token = /^Bearer (\S+)$/.exec(req.headers.authorization ?? "")?.[1];
    if (!token) return res.status(401).json({ error: "Thiếu token đăng nhập." });
    try {
      req.user = await verifyIdToken(token);
    } catch {
      return res.status(401).json({ error: "Token không hợp lệ hoặc đã hết hạn." });
    }
    next(); // ngoài try: lỗi của route phía sau không bị hiểu nhầm thành 401
  };
}
