"use client";

import Link from "next/link";
import { useActionState } from "react";
import type { AuthState } from "./actions";

type Props = {
  mode: "sign-in" | "sign-up";
  action: (state: AuthState, formData: FormData) => Promise<AuthState>;
};

export default function AuthForm({ mode, action }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const isSignUp = mode === "sign-up";

  return (
    <div className="auth-card card">
      <h1>{isSignUp ? "Create your account" : "Welcome back"}</h1>
      <p className="muted">
        {isSignUp ? "Start tracking your medicines." : "Sign in to see your medicine schedule."}
      </p>
      <form action={formAction} className="form">
        {isSignUp && (
          <label>
            Name
            <input name="name" type="text" autoComplete="name" required />
          </label>
        )}
        <label>
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
        <label>
          Password
          <input
            name="password"
            type="password"
            autoComplete={isSignUp ? "new-password" : "current-password"}
            minLength={isSignUp ? 8 : undefined}
            required
          />
        </label>
        {state.error && <p className="error" role="alert">{state.error}</p>}
        <button type="submit" className="btn primary" disabled={pending}>
          {pending ? "Please wait…" : isSignUp ? "Sign up" : "Sign in"}
        </button>
      </form>
      <p className="muted small">
        {isSignUp ? (
          <>Already have an account? <Link href="/auth/sign-in">Sign in</Link></>
        ) : (
          <>New here? <Link href="/auth/sign-up">Create an account</Link></>
        )}
      </p>
    </div>
  );
}
