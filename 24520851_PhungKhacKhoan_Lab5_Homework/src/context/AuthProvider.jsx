import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";

const AuthContext = createContext(null);

// Firebase tải bằng import() động: trang đầu không phải chờ SDK.
export function AuthProvider({ children }) {
  const sdk = useRef(null);
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let unsubscribe = () => {};
    let cancelled = false;
    Promise.all([import("../lib/firebase.js"), import("firebase/auth")])
      .then(([app, fn]) => {
        if (cancelled) return;
        sdk.current = { ...app, ...fn };
        unsubscribe = fn.onAuthStateChanged(app.auth, (u) => {
          setUser(u ? { uid: u.uid, name: u.displayName ?? u.email ?? "Ẩn danh" } : null);
          setReady(true);
        });
      })
      .catch(() => { if (!cancelled) setError("Chưa cấu hình được Firebase, xem .env.example."); });
    return () => { cancelled = true; unsubscribe(); };
  }, []);

  const value = useMemo(() => ({
    user,
    ready,
    error,
    async signIn() {
      setError(null);
      const { auth, googleProvider, signInWithPopup } = sdk.current;
      try {
        await signInWithPopup(auth, googleProvider);
      } catch (err) {
        if (!["auth/popup-closed-by-user", "auth/cancelled-popup-request"].includes(err.code)) setError(`Đăng nhập thất bại (${err.code}).`);
      }
    },
    signOut: () => sdk.current.signOut(sdk.current.auth),
  }), [user, ready, error]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth phải nằm trong <AuthProvider>.");
  return value;
};

// Header xác thực cho các request ghi. Token do SDK tự làm mới khi sắp hết hạn.
export async function authHeader() {
  const { auth } = await import("../lib/firebase.js");
  if (!auth.currentUser) throw new Error("Cần đăng nhập để thực hiện thao tác này.");
  return { Authorization: `Bearer ${await auth.currentUser.getIdToken()}` };
}
