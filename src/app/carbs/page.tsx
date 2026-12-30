import { Calculator } from "./calculator";
import styles from "./carbs.module.css";
import { preload } from "react-dom";
import featured from "./images/featured.webp";

export const metadata = { title: "מחשבון פחמימות לארוחה" };

const database = "https://data.gov.il/he/datasets/ministry-health/nutrition-database";
const tables = [
  { id: "c3cb0630-0650-46c1-a068-82d575c094b2", title: "מזונות ומתכונים", use: "גרם פחמימות ל־100 גרם מזון", date: "אוקטובר 2022" },
  { id: "755d28c0-75f7-40e1-9c8c-ecdd106f9b2d", title: "משקל ליחידת מידה", use: "המשקל בגרמים של כל יחידה לפי המזון", date: "ינואר 2022" },
  { id: "98fb46fe-e8de-4067-94d2-b0a8ea4269da", title: "יחידות מידה", use: "שמות היחידות, למשל כוס או כף", date: "ינואר 2022" },
];

export default function CarbsPage() {
  preload(featured.src, { as: "image", fetchPriority: "high" });
  return (
    <div className={`wrap ${styles.page}`}>
      <Calculator />
      <section id="sources" className={styles.notes} aria-labelledby="sources-heading">
        <h2 id="sources-heading">מקורות ושיטת החישוב</h2>
        <p>נתוני המזונות ברשימה מגיעים משלוש טבלאות מתוך{" "}
          <a className="link" href={database} target="_blank" rel="noreferrer">מאגר התזונה הלאומי הישראלי של משרד הבריאות</a>.
          {" "}בבחירת מזון מוצגים שמו במאגר והקוד שלו.</p>
        <ul>
          {tables.map(({ id, title, use, date }) => (
            <li key={id}>
              <a className="link" href={`${database}/${id}`} target="_blank" rel="noreferrer">{title}</a>
              {" "}– {use} ({date}).
            </li>
          ))}
        </ul>
        <p>בהוספה לפי תווית, המחשבון משתמש בערך הפחמימות שהזנתם או אישרתם מהאריזה.</p>
        <p>לכל מזון מכפילים את משקל המנה בגרמים בכמות הפחמימות ל־100 גרם ומחלקים ב־100. מחברים את התוצאות לפני העיגול.</p>
        <p>התמונות להמחשה בלבד. גודל המנה והרכב המזון עשויים להשתנות בין מוצרים ומתכונים.</p>
      </section>
    </div>
  );
}
