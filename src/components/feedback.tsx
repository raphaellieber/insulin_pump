"use client";
import { useActionState, useState } from "react";
import { usePathname } from "next/navigation";
import { sendFeedback } from "@/app/feedback-action";
import { MAX_LENGTH } from "@/lib/feedback";
import { Icon } from "./icon";

/** Comments about the site from pilot users, at the end of every page. */
export function Feedback() {
  const path = usePathname();
  const [round, setRound] = useState(0);
  return (
    <aside aria-label="הערות על האתר" className="no-print wrap feedback-box">
      <FeedbackForm key={`${path} ${round}`} path={path} open={round > 0} again={() => setRound(round + 1)} />
    </aside>
  );
}

function FeedbackForm({ path, open, again }: { path: string; open: boolean; again: () => void }) {
  const [result, send, pending] = useActionState(sendFeedback.bind(null, path), null);
  const [text, setText] = useState("");
  return (
    <details open={open} className="group mx-auto max-w-2xl rounded-2xl border border-sun bg-sun-pale">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-4 py-3 font-medium [&::-webkit-details-marker]:hidden">
        <Icon name="message" /> יש לכם הערה על העמוד הזה?
        <span aria-hidden="true" className="text-2xl leading-none transition-transform group-open:rotate-45">+</span>
      </summary>
      <div className="grid gap-3 px-4 pb-4">
        {result?.sent ? (
          <>
            <p role="status" className="flex items-center gap-2 font-medium text-brand-deep"><Icon name="check"/>תודה! קיבלנו את ההערה.</p>
            <button type="button" className="btn btn-quiet justify-self-start" onClick={again}>הערה נוספת</button>
          </>
        ) : (
          <form action={send} className="grid gap-3">
            <label className="field">
              <span>מה כדאי לשנות, להוסיף או להסביר טוב יותר?</span>
              <textarea name="text" rows={4} maxLength={MAX_LENGTH} required value={text} onChange={(e) => setText(e.target.value)} />
            </label>
            <p className="text-sm text-soft">ההערות מגיעות למי שבונים את האתר, לא למרפאה. בבקשה אל תכתבו כאן פרטים אישיים, מידע רפואי או שאלות לצוות המרפאה.</p>
            {result && <p role="alert" className="text-alert">{result.error}</p>}
            <button className="btn btn-main justify-self-start" disabled={pending}>{pending ? "שולחים…" : "שליחה"}</button>
          </form>
        )}
      </div>
    </details>
  );
}
