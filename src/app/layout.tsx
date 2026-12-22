import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "בוחרים משאבת אינסולין", template: "%s | בוחרים משאבת אינסולין" },
  description: "מידע, השוואה ושאלון שיעזרו לכם לבחור משאבת אינסולין יחד עם צוות המרפאה.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#074b46" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#main" className="btn btn-main fixed start-2 top-2 z-50 -translate-y-24 focus:translate-y-0">דילוג לתוכן</a>
        <p className="no-print bg-sun-pale px-4 py-2 text-center text-sm text-sun-ink">
          אתר הדגמה. התוכן עדיין לא אושר רפואית, ואין להזין פרטים של מטופלים אמיתיים.
        </p>
        <header className="no-print border-b border-line bg-surface">
          <nav aria-label="תפריט ראשי" className="wrap flex flex-wrap items-center gap-x-4 gap-y-1 py-3 sm:gap-x-6">
            <Link href="/" className="me-auto py-2 font-semibold sm:text-lg">בוחרים משאבה</Link>
            <Link href="/learn" className="py-2 hover:underline">איך זה עובד</Link>
            <Link href="/compare" className="py-2 hover:underline">השוואה</Link>
            <Link href="/staff" className="py-2 text-soft hover:underline"><span className="sr-only sm:not-sr-only">כניסת </span>צוות</Link>
          </nav>
        </header>
        <main id="main" className="flex-1 py-8 sm:py-12">{children}</main>
        <footer className="no-print border-t border-line py-6 text-sm text-soft">
          <div className="wrap">
            המידע באתר כללי ואינו תחליף לייעוץ רפואי. את המשאבה בוחרים יחד עם צוות המרפאה. במקרה חירום חייגו 101, מד״א.
          </div>
        </footer>
      </body>
    </html>
  );
}
