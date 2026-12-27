"use client";
import { useActionState, useEffect } from "react";
import { authenticate } from "./actions";

export function Credentials({ token = null }: { token?: string | null }) {
  const [error, action, busy] = useActionState(authenticate.bind(null, token), null);
  useEffect(() => {
    try {
      sessionStorage.removeItem("open-questionnaire");
    } catch {}
  }, []);
  return (
    <form action={action} className="panel grid gap-4">
      <label className="field">
        <span>שם המשתמש שקיבלתם מהמרפאה</span>
        <input name="username" autoComplete="username" dir="ltr" autoCapitalize="none" required maxLength={64} />
      </label>
      <label className="field">
        <span>{token ? "סיסמה חדשה (לפחות 12 תווים)" : "סיסמה"}</span>
        <input
          type="password"
          dir="ltr"
          name="password"
          required
          maxLength={256}
          minLength={token ? 12 : 1}
          autoComplete={token ? "new-password" : "current-password"}
        />
      </label>
      {token && (
        <label className="field">
          <span>הקלידו שוב את הסיסמה</span>
          <input type="password" name="confirm" dir="ltr" required autoComplete="new-password" />
        </label>
      )}
      {error && (
        <p role="alert" className="text-alert">
          {error}
        </p>
      )}
      <button className="btn btn-main" disabled={busy}>
        {busy ? "רק רגע…" : token ? "שמירת הסיסמה" : "כניסה לחשבון"}
      </button>
    </form>
  );
}
