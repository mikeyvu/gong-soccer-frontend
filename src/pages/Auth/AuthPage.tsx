import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MailCheck } from "lucide-react";
import { AuthScreen, Button, Field, FormMessage } from "@/ui";
import { signUp, verifyEmail, login as loginService, resendVerification } from "@/services/authService";
import { useAuth } from "@/context/AuthContext";
import { homePath } from "@/lib/routes";
import { consumeSessionExpired } from "@/lib/session";

type AuthView = "login" | "signup" | "verify";

// Text-style link button for switching views (44px tap target).
const textLink =
  "inline-flex h-11 items-center font-semibold text-foreground underline-offset-4 hover:underline disabled:opacity-50";

export default function AuthPage() {
  const navigate = useNavigate();
  const { login: authLogin } = useAuth();
  const [view, setView] = useState<AuthView>("login");
  const [pendingEmail, setPendingEmail] = useState("");
  const [error, setError] = useState(() =>
    consumeSessionExpired() ? "Your session has expired. Please log in again." : ""
  );
  const [notice, setNotice] = useState("");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    code: "",
  });

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
    setError("");
  }

  function switchView(next: AuthView) {
    setError("");
    setNotice("");
    setView(next);
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await loginService({ email: form.email, password: form.password });
      const nextAuth = authLogin(response);
      // Complete profile → team setup (no team yet) → dashboard
      navigate(homePath(nextAuth));
    } catch {
      setError("Invalid email or password.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSignup(e: React.FormEvent) {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await signUp({ email: form.email, password: form.password });
      setPendingEmail(form.email);
      setForm((f) => ({ ...f, code: "" }));
      setView("verify");
    } catch {
      setError("Sign up failed. Email may already be registered.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResend() {
    setError("");
    setNotice("");
    setLoading(true);
    try {
      await resendVerification(pendingEmail);
      setNotice("We sent you a new code.");
    } catch {
      setError("Failed to resend code. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await verifyEmail({ email: pendingEmail, verificationCode: form.code });
      setForm((f) => ({ ...f, email: pendingEmail, password: "", confirmPassword: "", code: "" }));
      setView("login");
      setNotice("Email verified. Log in to continue.");
    } catch {
      setError("Verification failed. Check the code and try again.");
    } finally {
      setLoading(false);
    }
  }

  if (view === "signup") {
    return (
      <AuthScreen
        title="Create your account"
        intro="Join your team to register for games and top up your balance."
        footer={
          <>
            Already have an account?{" "}
            <button type="button" onClick={() => switchView("login")} className={textLink}>
              Log in
            </button>
          </>
        }
      >
        <form onSubmit={handleSignup} className="flex flex-1 flex-col gap-4">
          <Field
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@email.com"
            value={form.email}
            onChange={handleChange}
            required
          />
          <Field
            label="Password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Create a password"
            value={form.password}
            onChange={handleChange}
            required
          />
          <Field
            label="Confirm password"
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            placeholder="Type it again"
            value={form.confirmPassword}
            onChange={handleChange}
            required
          />
          {error && <FormMessage>{error}</FormMessage>}
          <Button type="submit" disabled={loading} className="mt-auto w-full">
            {loading ? "Creating account…" : "Create account"}
          </Button>
        </form>
      </AuthScreen>
    );
  }

  if (view === "verify") {
    return (
      <AuthScreen
        title="Check your email"
        intro={
          <>
            We sent a 6-digit code to{" "}
            <span className="font-semibold text-foreground">{pendingEmail || "your email address"}</span>.
          </>
        }
        footer={
          <div className="flex flex-col items-center">
            <span>
              Didn't get it?{" "}
              <button type="button" onClick={handleResend} disabled={loading} className={textLink}>
                Resend code
              </button>
            </span>
            <button type="button" onClick={() => switchView("signup")} className={textLink}>
              Back to sign up
            </button>
          </div>
        }
      >
        <form onSubmit={handleVerify} className="flex flex-1 flex-col gap-4">
          <span className="inline-flex size-14 items-center justify-center rounded-full bg-primary text-pitch [&_svg]:size-7">
            <MailCheck aria-hidden="true" />
          </span>
          <Field
            label="Verification code"
            name="code"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            placeholder="000000"
            maxLength={6}
            value={form.code}
            onChange={(e) =>
              setForm((f) => ({
                ...f,
                code: e.target.value.replace(/\D/g, "").slice(0, 6),
              }))
            }
            required
            className="h-16 text-center font-display text-[32px] font-bold tracking-[0.4em]"
          />
          {error && <FormMessage>{error}</FormMessage>}
          {notice && <FormMessage tone="success">{notice}</FormMessage>}
          <Button type="submit" disabled={loading} className="mt-auto w-full">
            {loading ? "Verifying…" : "Verify email"}
          </Button>
        </form>
      </AuthScreen>
    );
  }

  return (
    <AuthScreen
      title="Welcome back"
      intro="Log in to register for this week's game."
      footer={
        <>
          New to the team?{" "}
          <button type="button" onClick={() => switchView("signup")} className={textLink}>
            Sign up
          </button>
        </>
      }
    >
      <form onSubmit={handleLogin} className="flex flex-1 flex-col gap-4">
        {notice && <FormMessage tone="success">{notice}</FormMessage>}
        <Field
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@email.com"
          value={form.email}
          onChange={handleChange}
          required
        />
        <Field
          label="Password"
          name="password"
          type="password"
          autoComplete="current-password"
          value={form.password}
          onChange={handleChange}
          required
        />
        {/* TODO: no password reset flow on the backend yet */}
        <button type="button" className={`${textLink} self-start text-sm`}>
          Forgot password?
        </button>
        {error && <FormMessage>{error}</FormMessage>}
        <Button type="submit" disabled={loading} className="mt-auto w-full">
          {loading ? "Logging in…" : "Log in"}
        </Button>
      </form>
    </AuthScreen>
  );
}
