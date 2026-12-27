import Link from "next/link";

export function Paused({ access = false }: { access?: boolean }) {
  return (
    <section className="wrap grid max-w-xl gap-4">
      <h1>{access ? "הכניסה לשאלון ולתוצאות סגורה זמנית" : "העמוד בעדכון"}</h1>
      <p>{access ? "אפשר לנסות שוב מאוחר יותר או לפנות לצוות המרפאה." : "אפשר לחזור לעמוד הזה מאוחר יותר."}</p>
      <Link className="link" href="/">חזרה לעמוד הבית</Link>
    </section>
  );
}
