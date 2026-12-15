import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import styles from "./home-sections.module.css";

type Lang = "ru" | "en" | "az";

const copy = {
  ru: {
    title: "Первый визит",
    intro: "Начните с консультации. Подберём врача под вашу задачу.",
    cta: "Записаться на консультацию",
    steps: [
      { title: "Осмотр", text: "Врач осмотрит зубы и объяснит, нужны ли снимки." },
      { title: "План и стоимость", text: "Врач объяснит варианты лечения и назовёт стоимость до начала процедур." },
      { title: "Запись на лечение", text: "Если план вам подходит, подберём удобную дату для начала лечения." },
    ],
  },
  en: {
    title: "Your first visit",
    intro: "Start with a consultation. We’ll help you find the right dentist.",
    cta: "Book a consultation",
    steps: [
      { title: "Examination", text: "The dentist will examine your teeth and explain whether any imaging is needed." },
      { title: "Plan and cost", text: "You’ll discuss treatment options and their costs before any procedure." },
      { title: "Book your treatment", text: "If the plan works for you, we’ll find a convenient date to start." },
    ],
  },
  az: {
    title: "İlk qəbul",
    intro: "Konsultasiyadan başlayın. Sizə uyğun həkimi seçməyə kömək edəcəyik.",
    cta: "Konsultasiyaya yazılın",
    steps: [
      { title: "Müayinə", text: "Həkim dişlərinizi müayinə edəcək və çəkilişə ehtiyac olub-olmadığını izah edəcək." },
      { title: "Plan və qiymət", text: "Prosedurlardan əvvəl həkimlə müalicə variantlarını və qiymətləri müzakirə edəcəksiniz." },
      { title: "Müalicəyə yazılma", text: "Plan sizə uyğundursa, müalicəyə başlamaq üçün münasib tarix seçəcəyik." },
    ],
  },
};

export default function HomeFirstVisit({ lang }: { lang: Lang }) {
  const t = copy[lang];

  return (
    <section className={styles.section} data-home="first-visit" aria-labelledby="home-visit-title">
      <div className={styles.container}>
        <div className={styles.visit}>
          <div className={styles.visitIntro}>
            <h2 id="home-visit-title">{t.title}</h2>
          </div>
          <ol className={styles.steps} role="list" data-home="visit-route">
            {t.steps.map((step, index) => (
              <li key={step.title} className={styles.step}>
                <span className={styles.visitNumber} aria-hidden="true">{String(index + 1).padStart(2, "0")}</span>
                <div><h3>{step.title}</h3><p>{step.text}</p></div>
              </li>
            ))}
          </ol>
          <div className={styles.visitFooter}>
            <p className={styles.visitText}>{t.intro}</p>
            <Link href={`/${lang}/book-online`} prefetch={false} className={styles.lightButton}>
              {t.cta}<ArrowUpRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
