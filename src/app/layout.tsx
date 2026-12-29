import Link from "next/link";
import Image from "next/image";
import mark from "./icon.svg";
import "./globals.css";
import "./surfaces.css";
import "./instrument.css";
import "./live.css";
import "./devices.css";
import "./patient-journey.css";
import "./practice-lab.css";
import type { Metadata, Viewport } from "next";
import { Feedback } from "@/components/feedback";
import { Navigation } from "@/components/navigation";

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
        <header className="site-header no-print"><Navigation pilot={process.env.DEMO_DATA !== "off"} /></header>
        <main id="main" className="flex-1">{children}</main>
        {process.env.BUILT_TARGET !== "examples" && <Feedback />}
        <footer className="no-print site-foot">
          <div className="wrap">
            <Link href="/" className="wordmark"><Image src={mark} width={36} height={36} alt="" />בוחרים משאבה</Link>
            <nav aria-label="קישורים בתחתית העמוד">
              <Link href="/start">לפני הבחירה</Link><Link href="/lab">תרגול והשוואה</Link><Link href="/visit">דף לפגישה</Link><Link href="/family">משפחה</Link><Link href="/israel">מידע לחברי מכבי</Link><Link href="/learn">סרטון היכרות</Link><Link href="/pumps">המשאבות</Link><Link href="/compare">השוואה</Link><Link href="/questionnaire">שאלון לפגישה</Link><Link href="/staff">אזור הצוות</Link>
            </nav>
            <p>
            המידע באתר כללי ואינו תחליף לייעוץ רפואי. את המשאבה בוחרים יחד עם צוות המרפאה.</p>
          </div>
        </footer>
      </body>
    </html>
  );
}
