import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import { supabase } from "~/lib/supabase";

export const meta = () => [
  { title: "Resumind | Auth" },
  { name: "description", content: "Log in or create an account" },
];

export default function Auth() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"login" | "signup">("signup");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmPassword, setConfirmPassword] = useState<string>('');
  const navigate = useNavigate();

  async function handleAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (mode === "signup") {
        if (password !== confirmPassword) {
          setError("Passwords do not match.");
          return;
        }

        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth`,
          },
        });

        if (signUpError) {
          setError(signUpError.message);
          return;
        }

        if (!data.session) {
          setMode("login");
          return;
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (signInError) {
          setError(signInError.message);
          return;
        }
      }

      navigate("/");
    } catch {
      setError("An error occurred during authentication. Please try again.");
    } finally {
      setIsLoading(false);
      setEmail("");
      setPassword("");
      setConfirmPassword("");
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-card-shell">
        <section className="auth-card" aria-labelledby="auth-title">
          <div className="auth-brand">RESUMIND</div>

          <header className="auth-heading">
            <h1 id="auth-title" className="auth-title">
              {mode === "signup" ? "Create your account" : "Welcome back"}
            </h1>
            <p className="auth-subtitle">
              {mode === "signup"
                ? "Start keeping your job search organized."
                : "Log in to continue your job search."}
            </p>
          </header>

          <form onSubmit={handleAuth} className="auth-form">
            <div className="auth-field">
              <label htmlFor="email">Email address</label>
              <input
                className="auth-input"
                type="email"
                id="email"
                name="email"
                placeholder="you@example.com"
                autoComplete="email"
                onChange={(event) => setEmail(event.target.value)}
                value={email}
                required
              />
            </div>

            <div className="auth-field">
              <label htmlFor="password">Password</label>
              <input
                className="auth-input"
                type="password"
                id="password"
                name="password"
                placeholder="At least 6 characters"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                minLength={6}
                onChange={(event) => setPassword(event.target.value)}
                value={password}
                required
              />
            </div>

            {mode === 'signup' && (
              <div className="auth-field">
                <label htmlFor="confirm-password">Confirm Password</label>
                <input
                  className="auth-input"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  type="password"
                  id="confirm-password"
                  name="confirm-password"
                  placeholder="Confirm your password"
                  autoComplete="new-password"
                  minLength={6}
                  required
                  />
              </div>
            )}

            {error && (
              <p className="auth-message auth-error" role="alert">
                {error}
              </p>
            )}

            <button
              className="auth-submit"
              type="submit"
              disabled={isLoading}
            >
              {isLoading
                ? "Please wait..."
                : mode === "signup"
                  ? "Create account"
                  : "Log in"}
            </button>
          </form>

          <p className="auth-switch-row">
            {mode === "signup" ? "Already have an account?" : "New to Resumind?"}
            <button
              type="button"
              className="auth-switch"
              onClick={() => {
                setMode(mode === "signup" ? "login" : "signup");
                setError(null);
              }}
            >
              {mode === "signup" ? "Log in" : "Create an account"}
            </button>
          </p>
        </section>
      </div>
    </main>
  );
}
