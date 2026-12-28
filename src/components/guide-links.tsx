"use client";

import { useEffect } from "react";

function reveal(id: string) {
  const target = document.getElementById(id);
  if (!(target instanceof HTMLDetailsElement) || !target.closest(".guide")) return;
  target.open = true;
  target.querySelector("summary")?.focus({ preventScroll: true });
  target.scrollIntoView({ block: "start", behavior: "instant" });
}

export function GuideLinks() {
  useEffect(() => {
    const points = document.querySelector<HTMLDetailsElement>("details.guide-points");
    if (points && window.matchMedia("(min-width:1024px)").matches) points.open = true;

    const onHashChange = () => reveal(location.hash.slice(1));
    onHashChange();
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return (
    <nav aria-label="במדריך הזה" className="flex flex-wrap gap-x-5">
      <a className="action-link" href="#life">
        חיי היום־יום
      </a>
      <a className="action-link" href="#backup" onClick={() => reveal("backup")}>
        תקלה וגיבוי
      </a>
      <a className="action-link" href="#kids" onClick={() => reveal("kids")}>
        ילדים ומשפחה
      </a>
      <a className="action-link" href="#facts" onClick={() => reveal("facts")}>
        נתונים ומקורות
      </a>
    </nav>
  );
}
