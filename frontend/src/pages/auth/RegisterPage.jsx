import { useState } from "react";
import { Link, Navigate } from "react-router";
import { errorText } from "../../api/client.js";
import { buttonStyle, ErrorMessage, Field } from "../../components/ui.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import AuthPage from "./AuthPage.jsx";

const ROLES = [
  { value: "user", text: "Find food" },
  { value: "restaurant", text: "Add my restaurant" },
];

// Where each role goes first after registering.
const FIRST_PAGE = { user: "/tastes", restaurant: "/restaurant/profile" };

export default function RegisterPage() {
  const { user, register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "user" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={FIRST_PAGE[user.role]} replace />;

  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  async function submit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await register(form);
    } catch (err) {
      setError(errorText(err));
      setBusy(false);
    }
  }

  return (
    <AuthPage title="Create an account">
      <form onSubmit={submit} className="space-y-5">
        <fieldset>
          <legend className="mb-1.5 font-medium">I want to</legend>
          <div className="grid grid-cols-2 gap-2">
            {ROLES.map((role) => (
              <label
                key={role.value}
                className="flex min-h-14 cursor-pointer items-center justify-center rounded-xl border border-ink/40 bg-card px-3 text-center font-medium transition-colors duration-150 has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-ink"
              >
                <input
                  type="radio"
                  name="role"
                  value={role.value}
                  checked={form.role === role.value}
                  onChange={change}
                  className="sr-only"
                />
                {role.text}
              </label>
            ))}
          </div>
        </fieldset>
        <Field id="name" name="name" label="Your name" autoComplete="name" required maxLength="80" value={form.name} onChange={change} />
        <Field id="email" name="email" label="Email" type="email" autoComplete="email" required value={form.email} onChange={change} />
        <Field
          id="password"
          name="password"
          label="Password"
          hint="At least 8 characters"
          type="password"
          autoComplete="new-password"
          required
          minLength="8"
          value={form.password}
          onChange={change}
        />
        <ErrorMessage>{error}</ErrorMessage>
        <button disabled={busy} className={`${buttonStyle} w-full`}>
          {busy ? "Creating account" : "Create account"}
        </button>
      </form>
      <p className="mt-6">
        Already have an account?{" "}
        <Link to="/login" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
          Log in
        </Link>
      </p>
    </AuthPage>
  );
}
