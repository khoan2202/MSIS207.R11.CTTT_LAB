import { useCallback, useEffect, useState } from "react";
import { onAuthStateChanged, signInWithPopup, signOut } from "firebase/auth";
import { auth, googleProvider } from "../lib/firebase.js";

export function useAuthUser() {
  const [user, setUser] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  const signIn = useCallback(async () => {
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      // Người dùng tự đóng cửa sổ thì không phải lỗi.
      if (!["auth/popup-closed-by-user", "auth/cancelled-popup-request"].includes(err.code)) setError(`Đăng nhập thất bại (${err.code}).`);
    }
  }, []);

  return { user, error, signIn, signOut: useCallback(() => signOut(auth), []) };
}
