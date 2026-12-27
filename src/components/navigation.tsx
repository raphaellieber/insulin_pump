"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import mark from "@/app/icon.svg";
import { Icon } from "./icon";

const pages = [
  ["/", "דף הבית"],
  ["/learn", "איך זה עובד"],
  ["/pumps", "המשאבות"],
  ["/questionnaire","כניסת מטופלים"],
  ["/compare", "השוואת משאבות"],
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
        {pages.map(([href, label]) => (
          <Link key={href} href={href} onClick={() => setOpen(false)}
            aria-current={path === href || (href==="/pumps" && path.startsWith("/pumps/")) ? "page" : undefined}>{label}</Link>
        ))}
      </div>
      <Link className="staff-link" href="/staff" onClick={() => setOpen(false)}>
        <Icon name="staff" size={18}/>כניסת צוות
      </Link>
    </nav>
  );
}
