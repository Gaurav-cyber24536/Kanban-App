"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, LoaderCircle, LogIn, User2Icon, UserPlus } from "lucide-react";
import * as yup from "yup";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { useAuth } from "@/hooks/use-auth";

type AuthMode = "login" | "register";
type AuthErrors = Partial<Record<"fullName" | "email" | "password", string>>;

const loginSchema = yup.object({
  email: yup.string().trim().email("Enter a valid email address.").required("Email is required."),
  password: yup.string().required("Password is required.")
});

const registerSchema = loginSchema.shape({
  fullName: yup
    .string()
    .trim()
    .min(2, "Full name must be at least 2 characters.")
    .max(80, "Full name must be 80 characters or less.")
    .required("Full name is required."),
  password: yup
    .string()
    .min(6, "Password must be at least 6 characters.")
    .matches(/[A-Za-z]/, "Password needs at least one letter.")
    .matches(/[0-9]/, "Password needs at least one number.")
    .required("Password is required.")
});

function getAuthErrorMessage(error: unknown) {
  const message = error instanceof Error ? error.message : "Something went wrong. Please try again.";
  const normalizedMessage = message.toLowerCase();

  if (normalizedMessage.includes("email rate limit exceeded")) {
    return "Supabase has temporarily rate-limited signup emails. Wait a few minutes, then try again, or login if this account was already created.";
  }

  return message;
}

export function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const requestedMode = searchParams.get("mode");
  const initialMode: AuthMode = requestedMode === "login" ? "login" : "register";
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<AuthErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const { user, loading } = useAuth();


  const isRegister = mode === "register";
  const title = useMemo(() => (isRegister ? "Create your account" : "Welcome back"), [isRegister]);

  useEffect(() => {
    if (!loading && user) router.replace("/dashboard");
  }, [loading, router, user]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setErrors({});

    if (!isSupabaseConfigured) {
      setMessage("Supabase is not configured yet. Add your project URL and anon key to .env.local, then restart the dev server.");
      return;
    }

    try {
      const schema = isRegister ? registerSchema : loginSchema;
      await schema.validate(
        {
          fullName,
          email,
          password
        },
        { abortEarly: false }
      );
    } catch (error) {
      if (error instanceof yup.ValidationError) {
        const nextErrors = error.inner.reduce<AuthErrors>((accumulator, issue) => {
          const path = issue.path as keyof AuthErrors | undefined;
          if (path && !accumulator[path]) accumulator[path] = issue.message;
          return accumulator;
        }, {});

        setErrors(nextErrors);
        return;
      }

      setMessage(getAuthErrorMessage(error));
      return;
    }

    setSubmitting(true);

    try {
      if (isRegister) {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName
            }
          }
        });
        if (error) throw error;
        router.replace("/dashboard");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.replace("/dashboard");
      }
    } catch (error) {
      setMessage(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-5 py-12">
      <section className="w-full max-w-md rounded-lg border border-black/10 bg-white p-6 shadow-soft">
        <Link href="/" className="mb-7 inline-flex items-center gap-2 text-sm font-bold text-black/60 hover:text-ink">
          Flowboard App
        </Link>

        <div className="mb-6 grid grid-cols-2 rounded-md border border-black/10 bg-paper p-1">
          <button
            onClick={() => setMode("register")}
            className={`focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-md text-sm font-black ${
              isRegister ? "bg-white shadow-sm" : "text-black/55"
            }`}
            type="button"
          >
            <UserPlus size={17} />
            Register
          </button>
          <button
            onClick={() => setMode("login")}
            className={`focus-ring inline-flex h-11 items-center justify-center gap-2 rounded-md text-sm font-black ${
              !isRegister ? "bg-white shadow-sm" : "text-black/55"
            }`}
            type="button"
          >
            <LogIn size={17} />
            Login
          </button>
        </div>

        <h1 className="text-3xl font-black text-ink">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-black/60">
          {isRegister
            ? "New users register first. Your profile is created automatically in Supabase."
            : "Existing users can login and continue managing their boards."}
        </p>

        {!isSupabaseConfigured ? (
          <p className="mt-4 rounded-md bg-lemon/20 px-3 py-2 text-sm font-semibold text-ink">
            Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local, then restart npm run dev.
          </p>
        ) : null}

        <form className="mt-6 space-y-4" onSubmit={submit}>
          {isRegister ? (
            <label className="block">
              <span className="text-sm font-bold">Full name</span>
              <input
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                className={`focus-ring mt-2 h-12 w-full rounded-md border px-4 ${
                  errors.fullName ? "border-clay bg-clay/5" : "border-black/10"
                }`}
                placeholder="Ada Lovelace"
                aria-invalid={Boolean(errors.fullName)}
              />
              {errors.fullName ? <span className="mt-2 block text-sm font-semibold text-clay">{errors.fullName}</span> : null}
            </label>
          ) : null}
          <label className="block">
            <span className="text-sm font-bold">Email</span>
            <input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={`focus-ring mt-2 h-12 w-full rounded-md border px-4 ${
                errors.email ? "border-clay bg-clay/5" : "border-black/10"
              }`}
              placeholder="you@example.com"
              type="email"
              aria-invalid={Boolean(errors.email)}
            />
            {errors.email ? <span className="mt-2 block text-sm font-semibold text-clay">{errors.email}</span> : null}
          </label>
          <label className="block">
            <span className="text-sm font-bold">Password</span>
            <input
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={`focus-ring mt-2 h-12 w-full rounded-md border px-4 ${
                errors.password ? "border-clay bg-clay/5" : "border-black/10"
              }`}
              placeholder={isRegister ? "At least 6 characters with a number" : "Your password"}
              type="password"
              aria-invalid={Boolean(errors.password)}
            />
            {errors.password ? <span className="mt-2 block text-sm font-semibold text-clay">{errors.password}</span> : null}
          </label>

          {message ? <p className="rounded-md bg-clay/10 px-3 py-2 text-sm font-semibold text-clay">{message}</p> : null}

          
          { !isRegister ? (
            <button className="focus-ring inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-ink px-5 font-bold text-paper hover:bg-black"><User2Icon size={18}/> Admin login </button>
          ):null}

          <button
            disabled={submitting || !isSupabaseConfigured}
            className="focus-ring inline-flex h-12 w-full items-center justify-center gap-2 rounded-md bg-ink px-5 font-bold text-paper hover:bg-black"
          >
            {submitting ? <LoaderCircle className="animate-spin" size={18} /> : <ArrowRight size={18} />}
            {isRegister ? "Register and go to dashboard" : "Login and go to dashboard"}
          </button>
        </form>
      </section>
    </main>
  );
}
