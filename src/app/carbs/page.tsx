import { Calculator } from "./calculator";
import styles from "./carbs.module.css";
import { preload } from "react-dom";
import featured from "./images/featured.webp";

export const metadata = { title: "מחשבון פחמימות לארוחה" };

export default function CarbsPage() {
  preload(featured.src, { as: "image", fetchPriority: "high" });
  return (
    <div className={`wrap ${styles.page}`}>
      <Calculator />
      <section className={styles.notes} aria-label="מקורות ושיטת החישוב">
        <h2>איך מחשבים?</h2>
        <p>לכל מזון מכפילים את משקל הכמות שבחרתם בגרם הפחמימות ל־100 גרם ומחלקים ב־100. מחברים את התוצאות לפני העיגול.</p>
        <p>ערכי הפחמימות ומשקלי המנות לקוחים מתוך{" "}
          <a className="link" href="https://data.gov.il/he/datasets/ministry-health/nutrition-database">מאגר התזונה הלאומי הישראלי של משרד הבריאות</a>
          {" "}(טבלאות 2022). התמונות להמחשה בלבד. גודל המנה והרכב המזון עשויים להשתנות בין מוצרים ומתכונים.</p>
      </section>
    </div>
  );
}
