"use client";

import { useSyncExternalStore } from "react";

const zone = "Asia/Jerusalem";
const date = new Intl.DateTimeFormat("he-IL", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: zone });
const shortDate = new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "numeric", year: "numeric", timeZone: zone });
const time = new Intl.DateTimeFormat("he-IL", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: zone });

function subscribe(update: () => void) {
  const timer = setInterval(update, 1000);
  return () => clearInterval(timer);
}
const minute = () => Math.floor(Date.now() / 60_000);

/** Today's date and the time in Israel. Pages are built in advance, so it is filled in by the browser. */
export function Clock() {
  const now = useSyncExternalStore(subscribe, minute, () => null);
  const at = now === null ? null : new Date(now * 60_000);
  return (
    <div className="site-clock no-print">
      <div className="wrap">
        {at && (
          <time dateTime={at.toISOString()}>
            <span className="long">{date.format(at)}</span>
            <span className="short">{shortDate.format(at)}</span>
            <span>{time.format(at)}</span>
          </time>
        )}
      </div>
    </div>
  );
}
