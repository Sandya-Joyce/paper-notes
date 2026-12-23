import { useState } from "react";
import { BookOpen, Leaf } from "lucide-react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { getProfile, saveProfile } from "../../data/profile";

function Login() {
  const { session, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isRegistering, setIsRegistering] = useState(false);
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (session) return <Navigate to="/" replace />;

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      if (isRegistering) {
        await register(email, password);
        const profile = getProfile();
        saveProfile({ ...profile, displayName: displayName.trim() || email.split("@")[0] });
      } else {
        await login(email, password);
      }
      navigate(location.state?.from?.pathname || "/", { replace: true });
    } catch (authError) {
      setError(authError.message || "Could not sign in. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-brand-mark"><BookOpen size={23} aria-hidden="true" /></div>
        <span className="small-label">A QUIET PLACE FOR YOUR THOUGHTS</span>
        <h1>{isRegistering ? "Create your space" : "Welcome back"}</h1>
        <p className="auth-intro">
          {isRegistering
            ? "Make a local demo account to keep your PaperNotes space on this device."
            : "Sign in to return to your notes and plans."}
        </p>

        <form className="auth-form" onSubmit={submit}>
          {isRegistering && (
            <label>
              Your name
              <input
                autoComplete="name"
                maxLength={32}
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="How should we greet you?"
              />
            </label>
          )}
          <label>
            Email address
            <input
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete={isRegistering ? "new-password" : "current-password"}
              minLength={isRegistering ? 8 : undefined}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder={isRegistering ? "At least 8 characters" : "Your password"}
            />
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button type="submit" className="auth-submit" disabled={busy}>
            {busy ? "Please wait…" : isRegistering ? "Create local account" : "Sign in"}
          </button>
        </form>

        <button
          type="button"
          className="auth-mode-switch"
          onClick={() => {
            setIsRegistering((value) => !value);
            setError("");
          }}
        >
          {isRegistering ? "Already have a local account? Sign in" : "New to PaperNotes? Create an account"}
        </button>

        <div className="auth-demo-note">
          <Leaf size={15} aria-hidden="true" />
          <span>Demo sign-in is saved only in this browser. There is no cloud sync or password recovery.</span>
        </div>
      </section>
    </main>
  );
}

export default Login;
