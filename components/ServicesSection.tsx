import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import ImplantArch from "./ImplantArch";
import styles from "./home-services.module.css";

const copy = {
  ru: ["Имплантация", "Весь зубной ряд на шести имплантах", "Шесть имплантов служат опорой для несъёмного протеза одной челюсти. На консультации врач оценит, подходит ли вам этот метод.", "Подробнее об All-on-6"],
  az: ["İmplantasiya", "Altı implant üzərində tam diş sırası", "Altı implant bir çənə üçün sabit protezə dayaq olur. Həkim konsultasiya zamanı bu üsulun sizə uyğun olub-olmadığını qiymətləndirəcək.", "All-on-6 haqqında"],
  en: ["Implant dentistry", "A full arch on six implants", "Six implants support a fixed bridge for one jaw. At your consultation, your dentist will assess whether this approach is suitable for you.", "Explore All-on-6"],
};

export default function ServicesSection({ lang }: { lang: keyof typeof copy }) {
  const [label, heading, intro, details] = copy[lang];
  return <section id="all-on-6" className={styles.section} aria-labelledby="implant-title">
    <div className={styles.panel}>
      <div className={styles.copy}>
        <p className={styles.label}>{label}</p>
        <h2 id="implant-title">All-on-6</h2>
        <h3>{heading}</h3>
        <p className={styles.intro}>{intro}</p>
        <Link className={styles.action} href={`/${lang}/services/all-on-6`}>
          {details} <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>
      <figure className={`${styles.stageSurface} ${styles.figure}`}>
        <ImplantArch lang={lang} />
      </figure>
    </div>
  </section>;
}
