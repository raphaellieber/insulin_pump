"use client";
import { useActionState } from "react";
import { login } from "../actions";

export function LoginForm({ section }: { section?: string }) {
  const [error, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="panel grid gap-4">
      {section && <input type="hidden" name="section" value={section} />}
      <label className="field"><span>שם משתמש</span><input name="username" dir="ltr" autoComplete="username" autoCapitalize="none" required /></label>
      <label className="field"><span>סיסמה</span><input name="password" type="password" dir="ltr" autoComplete="current-password" required /></label>
      {error && <p role="alert" className="text-alert">{error}</p>}
      <button className="btn btn-main" disabled={pending}>{pending ? "נכנסים…" : "כניסה"}</button>
    </form>
  );
}
