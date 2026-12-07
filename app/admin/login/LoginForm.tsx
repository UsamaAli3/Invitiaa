"use client";

import { useActionState } from "react";
import { login, type LoginState } from "../actions";

const inputCls =
  "block w-full min-h-12 rounded-xl border border-[var(--glass-border)] bg-[var(--field-bg)] px-4 text-[16px] outline-none transition-shadow focus:border-gold focus:shadow-[0_0_0_3px_rgb(194_161_101/0.25)]";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="space-y-5">
      <div>
        <label htmlFor="email" className="mb-1.5 block text-sm text-[var(--text-muted)]">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="username"
          required
          defaultValue={state.email}
          className={inputCls}
        />
      </div>
      <div>
        <label htmlFor="password" className="mb-1.5 block text-sm text-[var(--text-muted)]">
          Password
        </label>
        <input id="password" name="password" type="password" autoComplete="current-password" required className={inputCls} />
      </div>
      {state.error && (
        <p role="alert" className="rounded-lg bg-[#b0573f]/10 px-3 py-2 text-sm text-[#a14a33] dark:text-[#f0a48c]">
          {state.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="btn-gold flex min-h-12 w-full items-center justify-center rounded-full text-base tracking-wide disabled:opacity-70"
      >
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
