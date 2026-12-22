"use client";
import { useActionState, useState } from "react";
import { openLink } from "@/app/questionnaire/actions";
import { BirthDate } from "@/components/birth-date";

export function OpenForm({ token }: { token: string }) {
  const [error, action, pending] = useActionState(openLink, null);
  const [copied, setCopied] = useState(false);

  async function share() {
    const url = window.location.href;
    if (navigator.share) return navigator.share({ title: "קישור מהמרפאה", url }).catch(() => {});
    await navigator.clipboard.writeText(url);
    setCopied(true);
  }

  return (
    <>
      <form action={action} className="panel grid gap-5">
        <input type="hidden" name="token" value={token} />
        <BirthDate />
        {error && <p role="alert" className="text-alert">{error}</p>}
        <button className="btn btn-main" disabled={pending}>{pending ? "בודקים…" : "המשך"}</button>
      </form>
      <div className="grid gap-2">
        <p>מעדיפים להמשיך אחר כך, מהבית? הקישור בתוקף ל־14 יום.</p>
        <button type="button" className="btn btn-quiet justify-self-start" onClick={share}>שליחת הקישור אליי</button>
        <p role="status" className="text-sm text-soft">{copied ? "הקישור הועתק. עכשיו אפשר להדביק אותו בהודעה לעצמכם." : ""}</p>
      </div>
    </>
  );
}
