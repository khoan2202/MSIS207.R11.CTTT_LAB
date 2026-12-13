import { LogIn, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthProvider.jsx";

export default function AuthButton() {
  const { user, ready, error, signIn, signOut } = useAuth();
  return (
    <div className="auth-box">
      {error && <span role="alert" className="error-text">{error}</span>}
      {user && <span className="muted">{user.name}</span>}
      {user
        ? <button type="button" className="secondary" onClick={signOut}><LogOut size={18} aria-hidden="true" /> Đăng xuất</button>
        : <button type="button" disabled={!ready} onClick={signIn}><LogIn size={18} aria-hidden="true" /> Đăng nhập Google</button>}
    </div>
  );
}
