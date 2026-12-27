import Link from "next/link";
import Image from "next/image";
import mark from "./icon.svg";
import "./globals.css";
import "./surfaces.css";
import "./instrument.css";
import "./live.css";
import "./devices.css";
import type { Metadata, Viewport } from "next";
import { Feedback } from "@/components/feedback";
import { Navigation } from "@/components/navigation";
import { Icon } from "@/components/icon";


export const metadata: Metadata = {
  title: { default: "בוחרים משאבת אינסולין", template: "%s | בוחרים משאבת אינסולין" },
  description: "מידע, השוואה ושאלון שיעזרו לכם לבחור משאבת אינסולין יחד עם צוות המרפאה.",
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#073f44" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="he" dir="rtl">
      <body className="flex min-h-dvh flex-col font-sans">
        <a href="#main" className="btn btn-main fixed start-2 top-2 z-50 -translate-y-24 focus:translate-y-0">דילוג לתוכן</a>
        <p className="notice no-print">
          <Icon name="info" size={17}/>
          <span><strong>אתר הדגמה.</strong> התוכן עדיין לא אושר רפואית, ואין להזין פרטים של מטופלים אמיתיים.</span>
        </p>
        <header className="site-header no-print"><Navigation pilot={process.env.DEMO_DATA !== "off"} /></header>
        <main id="main" className="flex-1">{children}</main>
        <Feedback />
        <footer className="no-print site-foot">
          <div className="wrap">
            <Link href="/" className="wordmark"><Image src={mark} width={36} height={36} alt="" />בוחרים משאבה</Link>
            <nav aria-label="קישורים בתחתית העמוד">
              <Link href="/learn">סרטון היכרות</Link><Link href="/pumps">המשאבות</Link><Link href="/compare">השוואה</Link><Link href="/questionnaire">שאלון התאמה</Link><Link href="/staff">אזור הצוות</Link>
            </nav>
            <p>
            המידע באתר כללי ואינו תחליף לייעוץ רפואי. את המשאבה בוחרים יחד עם צוות המרפאה. במקרה חירום חייגו 101, מד״א.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
