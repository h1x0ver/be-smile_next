import { Microscope, Sofa, Award, HeartHandshake, Sparkles, type LucideIcon } from "lucide-react";
import styles from "./home-sections.module.css";

export type Lang = "en" | "ru" | "az";

export interface WhyUsItem {
  id?: string | number;
  number?: string;
  translations?: Array<{
    language?: string;
    languages_code?: string;
    title?: string;
    description?: string;
  }>;
}

interface Props {
  lang?: Lang;
  items?: WhyUsItem[];
}

const CONTENT: Record<Lang, { label: string; title: string; accent: string; intro: string }> = {
  ru: {
    label: "ПОЧЕМУ BESMILE",
    title: "ПОЧЕМУ",
    accent: "ВЫБИРАЮТ НАС",
    intro: "Точная диагностика, спокойная атмосфера и врачи, которым доверяют свою улыбку.",
  },
  en: {
    label: "WHY BESMILE",
    title: "WHY PATIENTS",
    accent: "CHOOSE US",
    intro: "Precise diagnostics, a calm atmosphere and doctors patients trust with their smile.",
  },
  az: {
    label: "NİYƏ BESMILE",
    title: "NİYƏ",
    accent: "BİZİ SEÇİRLƏR",
    intro: "Dəqiq diaqnostika, sakit atmosfer və təbəssümünüzü etibar edə biləcəyiniz həkimlər.",
  },
};

// Directus returns the reasons in a fixed order: equipment, offices, expertise, individual care.
const ICONS: LucideIcon[] = [Microscope, Sofa, Award, HeartHandshake];

function normalizeLang(lang?: string): Lang {
  if (lang === "ru" || lang === "en" || lang === "az") return lang;
  return "az";
}

// CMS titles are stored in capitals; cards read better in sentence case.
function sentenceCase(text: string) {
  const trimmed = text.trim();
  if (trimmed !== trimmed.toUpperCase()) return trimmed;
  const lower = trimmed.toLocaleLowerCase();
  return lower.charAt(0).toLocaleUpperCase() + lower.slice(1);
}

function getLocalizedItems(items: WhyUsItem[], safeLang: Lang) {
  return items.flatMap((item, index) => {
    const translations = Array.isArray(item.translations) ? item.translations : [];
    const t = translations.find(tr => (tr.language || tr.languages_code) === safeLang) || translations[0];
    if (!t?.title) return [];
    return [{
      id: item.id ?? index,
      number: item.number ?? String(index + 1).padStart(2, "0"),
      title: sentenceCase(t.title),
      description: t.description ?? "",
    }];
  });
}

export default function WhyUsClient({ lang, items = [] }: Props) {
  const safeLang = normalizeLang(lang);
  const t = CONTENT[safeLang];
  const reasons = getLocalizedItems(items, safeLang);
  if (!reasons.length) return null;

  return (
    <section className={styles.section} data-home="why-compact" aria-labelledby="home-why-title">
      <div className={styles.container}>
        <header className={styles.heading} data-home="section-header">
          <div>
            <p className={styles.label}>{t.label}</p>
            <h2 id="home-why-title">[&nbsp;{t.title} <span>{t.accent}</span>&nbsp;]</h2>
          </div>
          <p className={styles.intro}>{t.intro}</p>
        </header>

        <div className={styles.reasons}>
          {reasons.map((reason, index) => {
            const Icon = ICONS[index] ?? Sparkles;
            return (
              <article key={reason.id} className={`${styles.reason} ${index === 0 ? styles.reasonFeatured : ""}`}>
                <div className={styles.reasonTop}>
                  <span className={styles.reasonIcon}><Icon size={20} strokeWidth={1.6} aria-hidden="true" /></span>
                  <span className={styles.reasonIndex}>{reason.number}</span>
                </div>
                <h3>{reason.title}</h3>
                <p>{reason.description}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
