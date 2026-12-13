import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import Pusher from "pusher";
import { requireEnv } from "./db.js";

// Xác thực ID token chỉ cần projectId (khóa công khai của Google), không cần file service account.
export function createTokenVerifier() {
  const auth = getAuth(initializeApp({ projectId: requireEnv("FIREBASE_PROJECT_ID") }));
  return (token) => auth.verifyIdToken(token);
}

export function createPusherServer() {
  const local = process.env.PUSHER_LOCAL_PORT;
  return new Pusher({
    appId: requireEnv("PUSHER_APP_ID"),
    key: requireEnv("PUSHER_KEY"),
    secret: requireEnv("PUSHER_SECRET"),
    ...(local ? { host: "127.0.0.1", port: local, useTLS: false } : { cluster: requireEnv("PUSHER_CLUSTER"), useTLS: true }),
  });
}
