import type { Metadata, Viewport } from "next";
import { Feedback } from "@/components/feedback";
import { Navigation } from "@/components/navigation";
import { Icon } from "@/components/icon";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "בוחרים משאבת אינסולין", template: "%s | בוחרים משאבת אינסולין" },
  description: "מידע, השוואה ושאלון שיעזרו לכם לבחור משאבת אינסולין יחד עם צוות המרפאה.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#fffaf1" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#main" className="btn btn-main fixed start-2 top-2 z-50 -translate-y-24 focus:translate-y-0">דילוג לתוכן</a>
        <p className="notice no-print">
          <Icon name="info" size={17}/>
          <span><strong>אתר הדגמה.</strong> התוכן עדיין לא אושר רפואית, ואין להזין פרטים של מטופלים אמיתיים.</span>
        </p>
        <header className="site-header no-print"><Navigation /></header>
        <main id="main" className="flex-1">{children}</main>
        <Feedback />
        <footer className="no-print border-t border-line bg-mint py-7 text-sm text-soft">
          <div className="wrap text-center">
            המידע באתר כללי ואינו תחליף לייעוץ רפואי. את המשאבה בוחרים יחד עם צוות המרפאה. במקרה חירום חייגו 101, מד״א.
          </div>
        </footer>
      </body>
    </html>
  );
}
