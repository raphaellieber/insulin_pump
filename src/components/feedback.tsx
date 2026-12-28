"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { sendFeedback } from "@/app/feedback-action";
import { MAX_LENGTH } from "@/lib/feedback";
import { Icon } from "./icon";

export function Feedback() {
  const path = usePathname();
  const [round, setRound] = useState(0);
  const panel = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const root = panel.current!;
    function dismiss(e: PointerEvent) {
      if (root.open && !root.contains(e.target as Node)) root.open = false;
    }
    function escape(e: KeyboardEvent) {
      if (e.key === "Escape" && root.open) {
        root.open = false;
        root.querySelector("summary")?.focus();
      }
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, [path]);

  return (
    <aside aria-label="הערות על האתר" className="no-print feedback-box">
      <details key={path} ref={panel}>
        <summary title="יש לכם הערה על העמוד הזה?">
          <span aria-hidden="true" className="feedback-tab">
            <Icon name="message" size={20} />
            <span>משוב</span>
          </span>
          <span aria-hidden="true" className="feedback-title">
            יש לכם הערה על העמוד הזה?
            <Icon name="close" size={20} />
          </span>
          <span className="sr-only">משוב על העמוד</span>
        </summary>
        <FeedbackForm key={round} path={path} again={() => setRound((n) => n + 1)} />
      </details>
    </aside>
  );
}

function FeedbackForm({ path, again }: { path: string; again: () => void }) {
  const [result, send, pending] = useActionState(sendFeedback.bind(null, path), null);
  const [text, setText] = useState("");
  return (
    <div className="grid gap-3 px-4 pb-4">
      {result?.sent ? (
        <>
          <p role="status" className="flex items-center gap-2 font-medium text-brand-deep">
            <Icon name="check" />
            תודה! קיבלנו את ההערה.
          </p>
          <button type="button" className="btn btn-quiet justify-self-start" onClick={again}>
            הערה נוספת
          </button>
        </>
      ) : (
        <form action={send} className="grid gap-3">
          <label className="field">
            <span>מה כדאי לשנות, להוסיף או להסביר טוב יותר?</span>
            <textarea
              name="text"
              rows={4}
              maxLength={MAX_LENGTH}
              required
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
          </label>
          <p className="text-sm text-soft">
            ההערות מגיעות למי שבונים את האתר, לא למרפאה. בבקשה אל תכתבו כאן פרטים אישיים, מידע רפואי או שאלות לצוות המרפאה.
          </p>
          {result && (
            <p role="alert" className="text-alert">
              {result.error}
            </p>
          )}
          <button className="btn btn-main justify-self-start" disabled={pending}>
            {pending ? "שולחים…" : "שליחה"}
          </button>
        </form>
      )}
    </div>
  );
}
