"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import mark from "@/app/icon.svg";
import { pilotStaff, viewSwitch } from "@/lib/view-switch";
import { Icon } from "./icon";

const pages = [
  ["/", "דף הבית", "home"],
  ["/learn", "איך זה עובד", "play"],
  ["/pumps", "המשאבות", "pump"],
  ["/compare", "השוואת משאבות", "compare"],
  ["/questionnaire", "כניסת מטופלים", "staff"],
] as const;

const previewPages = [
  [pilotStaff, "מערכות אוטומטיות", "pump"],
  [pilotStaff + "/compare", "השוואה טכנית", "compare"],
  ["/staff", "כניסת צוות", "stethoscope"],
] as const;

export function Navigation({ pilot }: { pilot: boolean }) {
  const path = usePathname();
  const view = viewSwitch(path);
  const preview = pilot && path.startsWith(pilotStaff);
  const staff = pilot && view.staff;
  // Remember the last switch within this tab for pages that share one staff destination.
  const [origin, setOrigin] = useState<{ from: string; to: string; signedIn: string } | null>(null);
  const target = origin && (origin.to === path || origin.signedIn === path) ? origin.from : view.href;

  function switchView() {
    setOpen(false);
    // A staff session redirects the pilot entry to the corresponding protected page.
    const remember = /^\/(?:learn|questionnaire(?:\/done)?|patient\/login|pumps\/[\w-]+\/practice)$/.test(path);
    const signedIn = view.href === pilotStaff ? "/staff" : view.href.replace(pilotStaff, "/staff/knowledge");
    const topic = path.endsWith("/practice") && /^#[a-z]+$/.test(window.location.hash) ? window.location.hash : "";
    setOrigin(remember ? { from: path + topic, to: view.href, signedIn } : null);
  }

  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <nav
      aria-label="תפריט ראשי"
      className="wrap navigation"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          setOpen(false);
          trigger.current?.focus();
        }
      }}
    >
      <Link
        href={staff ? (preview ? pilotStaff : "/staff") : "/"}
        className="wordmark"
        aria-label="בוחרים משאבה"
        onClick={() => setOpen(false)}
      >
        <Image src={mark} width={43} height={43} alt="" />
        בוחרים משאבה
      </Link>
      <button
        ref={trigger}
        className="menu-trigger"
        aria-controls="pages"
        aria-expanded={open}
        aria-label={open ? "סגירת התפריט" : "פתיחת התפריט"}
        onClick={() => setOpen(!open)}
      >
        <Icon name={open ? "close" : "menu"} size={25} />
      </button>
      <div id="pages" className="pages" data-open={open}>
        {(preview ? previewPages : pages).map(([href, label, icon]) => (
          <Link
            key={href}
            href={href}
            onClick={() => setOpen(false)}
            aria-current={
              path === href ||
              (href === "/questionnaire" && /^\/(questionnaire|patient|p)\//.test(path)) ||
              (href === "/pumps" && path.startsWith("/pumps/"))
                ? "page"
                : undefined
            }
          >
            <Icon name={icon} size={21} />
            {label}
            <Icon name="left" size={18} />
          </Link>
        ))}
      </div>
      {pilot ? (
        <div className="view-switch" role="group" aria-label="בחירת תצוגה" data-staff={staff}>
          {([false, true] as const).map((isStaff) => {
            const label = isStaff ? "צוות" : "מטופלים";
            const content = (
              <>
                <Icon name={isStaff ? "stethoscope" : "staff"} size={17} />
                {label}
              </>
            );
            return isStaff === staff ? (
              <span key={label} aria-current="true">
                {content}
              </span>
            ) : (
              <Link key={label} href={target} prefetch={false} aria-label={"מעבר לתצוגת " + label} onNavigate={switchView}>
                {content}
              </Link>
            );
          })}
        </div>
      ) : (
        <Link className="staff-link" href="/staff" onClick={() => setOpen(false)}>
          <Icon name="stethoscope" size={19} />
          כניסת צוות
        </Link>
      )}
    </nav>
  );
}
