import { useState } from "react";
import { Link, Navigate } from "react-router";
import { errorText } from "../../api/client.js";
import { homePage } from "../../components/RequireRole.jsx";
import { buttonStyle, ErrorMessage, Field } from "../../components/ui.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import AuthPage from "./AuthPage.jsx";

export default function LoginPage() {
  const { user, login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Each role goes to its own pages.
  if (user) return <Navigate to={homePage[user.role]} replace />;

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login({ email, password });
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  return (
    <AuthPage title="Log in">
      <form onSubmit={submit} className="space-y-5">
        <Field
          id="email"
          label="Email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <Field
          id="password"
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        <ErrorMessage>{error}</ErrorMessage>
        <button disabled={busy} className={`${buttonStyle} w-full`}>
          {busy ? "Logging in" : "Log in"}
        </button>
      </form>
      <p className="mt-6">
        New here?{" "}
        <Link to="/register" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
          Create an account
        </Link>
      </p>
    </AuthPage>
  );
}
