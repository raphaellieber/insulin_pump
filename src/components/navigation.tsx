"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import mark from "@/app/icon.svg";
import { Icon } from "./icon";

const pages = [
  ["/", "דף הבית", "home"],
  ["/learn", "איך זה עובד", "play"],
  ["/pumps", "המשאבות", "pump"],
  ["/compare", "השוואת משאבות", "compare"],
  ["/questionnaire", "כניסת מטופלים", "staff"],
] as const;

export function Navigation() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  return (
    <nav aria-label="תפריט ראשי" className="wrap navigation"
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}
      onKeyDown={(e) => {
        if (open && e.key === "Escape") {
          setOpen(false);
          trigger.current?.focus();
        }
      }}>
      <Link href="/" className="wordmark" onClick={() => setOpen(false)}>
        <Image src={mark} width={43} height={43} alt="" />בוחרים משאבה
      </Link>
      <button ref={trigger} className="menu-trigger" aria-controls="pages" aria-expanded={open}
        aria-label={open ? "סגירת התפריט" : "פתיחת התפריט"} onClick={() => setOpen(!open)}>
        <Icon name={open ? "close" : "menu"} size={25} />
      </button>
      <div id="pages" className="pages" data-open={open}>
        {pages.map(([href, label, icon]) => (
          <Link key={href} href={href} onClick={() => setOpen(false)}
            aria-current={path === href || (href === "/questionnaire" && /^\/(questionnaire|patient|p)\//.test(path)) || (href==="/pumps" && path.startsWith("/pumps/")) ? "page" : undefined}>
            <Icon name={icon} size={21} />{label}<Icon name="left" size={18} />
          </Link>
        ))}
      </div>
      <Link className="staff-link" href="/staff" onClick={() => setOpen(false)}>
        <Icon name="stethoscope" size={19}/>כניסת צוות
      </Link>
    </nav>
  );
}
