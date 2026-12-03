import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { useUser } from "../context/Usercontext";
import { toast } from "sonner";
import API from "../../api/api";

const MIN_PASSWORD_LENGTH = 8;

function AuthField({ name, label, type = "text", autoComplete, error, hint }) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const id = `auth-${name}`;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-medium text-shop-muted">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={name}
          type={isPassword && visible ? "text" : type}
          autoComplete={autoComplete}
          autoCapitalize={isPassword || type === "email" ? "none" : undefined}
          spellCheck={isPassword || type === "email" ? false : undefined}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy || undefined}
          className={isPassword ? "denim-password" : undefined}
        />
        {isPassword && (
          <button
            type="button"
            aria-label={`${visible ? "Hide" : "Show"} ${label.toLowerCase()}`}
            onClick={() => setVisible((current) => !current)}
            className="absolute inset-y-1 right-1 flex w-11 cursor-pointer items-center justify-center rounded-sm text-shop-muted hover:text-shop-ink focus-visible:outline-2 focus-visible:outline-shop-primary"
          >
            {visible ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}
          </button>
        )}
      </div>
      {hint && <p id={`${id}-hint`} className="text-xs text-shop-muted">{hint}</p>}
      {error && <p id={`${id}-error`} className="denim-field-error">{error}</p>}
    </div>
  );
}

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { login } = useUser();
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from || "/";
  const passwordAutoComplete = isLogin ? "current-password" : "new-password";

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (isSubmitting) return;

    const form = event.currentTarget;
    const values = new FormData(form);
    const name = values.get("name");
    const email = values.get("email");
    const password = values.get("password");
    const confirmPassword = values.get("confirmPassword");
    const nextErrors = {};

    if (!isLogin && !name.trim()) nextErrors.name = "Enter your full name.";
    if (!email) {
      nextErrors.email = "Enter your email address.";
    } else if (form.elements.namedItem("email").validity.typeMismatch) {
      nextErrors.email = "Enter a valid email address, such as name@example.com.";
    }

    if (!password.trim()) {
      nextErrors.password = "Enter your password.";
    } else if (!isLogin && password.length < MIN_PASSWORD_LENGTH) {
      nextErrors.password = `Use at least ${MIN_PASSWORD_LENGTH} characters.`;
    }

    if (!isLogin) {
      if (!confirmPassword) {
        nextErrors.confirmPassword = "Confirm your password.";
      } else if (password !== confirmPassword) {
        nextErrors.confirmPassword = "Passwords do not match.";
      }
    }

    setErrors(nextErrors);
    setServerError("");
    const firstInvalid = Object.keys(nextErrors)[0];
    if (firstInvalid) {
      form.elements.namedItem(firstInvalid).focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const endpoint = isLogin ? "/users/login" : "/users/register";
      const payload = isLogin ? { email, password } : { name, email, password };
      const { data } = await API.post(endpoint, payload);
      login(data);
      toast.success(isLogin ? "You are signed in." : "Your account is ready.");

      if (from !== "/") {
        navigate(from, { replace: true, state: from.state });
      } else {
        navigate(data.role === "admin" ? "/admin" : "/customer");
      }
    } catch (err) {
      const message = err.response?.data?.message;
      setServerError(typeof message === "string" && message
        ? message
        : "We couldn't complete your request. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (event) => {
    const { name } = event.target;
    setServerError("");
    setErrors((current) => {
      if (!current[name] && !(name === "password" && current.confirmPassword)) return current;
      const updated = { ...current };
      delete updated[name];
      if (name === "password") delete updated.confirmPassword;
      return updated;
    });
  };

  const hasErrors = Object.keys(errors).length > 0;
  const submitLabel = isLogin ? "Log in" : "Create account";

  return (
    <div className="min-h-screen bg-shop-page text-shop-ink flex items-center justify-center p-6 pt-24">
      <div className="w-full max-w-md bg-shop-panel rounded-xl border border-shop-line p-6 shadow-lg sm:p-10">
        <header className="mb-7 border-l-4 border-shop-primary pl-4">
          <h1 className="text-2xl font-black italic tracking-tighter uppercase">
            {isLogin ? "Login to portal" : "Create an account"}
          </h1>
        </header>

        <form
          key={String(isLogin)}
          method="post"
          noValidate
          aria-busy={isSubmitting}
          onSubmit={handleSubmit}
          onChange={handleChange}
          className="denim-form space-y-5"
        >
          <div role="alert" className={serverError || hasErrors
            ? "denim-field-error rounded-md border border-shop-stitch bg-shop-raised px-4 py-3"
            : "sr-only"}
          >
            {serverError || (hasErrors ? "Check the highlighted fields and try again." : "")}
          </div>

          {!isLogin && (
            <AuthField name="name" label="Full name" autoComplete="name" error={errors.name} />
          )}
          <AuthField name="email" label="Email address" type="email" autoComplete="email" error={errors.email} />
          <AuthField
            name="password"
            label="Password"
            type="password"
            autoComplete={passwordAutoComplete}
            error={errors.password}
            hint={isLogin ? undefined : `Use at least ${MIN_PASSWORD_LENGTH} characters.`}
          />
          {!isLogin && (
            <AuthField
              name="confirmPassword"
              label="Confirm password"
              type="password"
              autoComplete="new-password"
              error={errors.confirmPassword}
            />
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-md bg-shop-primary py-4 text-xs font-black uppercase tracking-widest transition-colors hover:bg-shop-panel hover:text-shop-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-shop-primary disabled:cursor-wait disabled:opacity-60"
          >
            {isSubmitting ? (isLogin ? "Logging in..." : "Creating account...") : submitLabel}
          </button>
        </form>

        <div className="mt-6 text-center text-sm text-shop-muted">
          {isLogin ? "New customer?" : "Already have an account?"}{" "}
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => {
              setIsLogin((current) => !current);
              setErrors({});
              setServerError("");
            }}
            className="rounded-sm font-semibold text-shop-ink underline underline-offset-4 hover:text-shop-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-shop-muted"
          >
            {isLogin ? "Create an account" : "Log in"}
          </button>
        </div>
      </div>
    </div>
  );
}
