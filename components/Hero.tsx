import Image from "next/image";
import Link from "next/link";
import styles from "./hero.module.css";
import SmileScene from "./SmileScene.client";
import ChromeSmile from "./ChromeSmile.client";
import { heroArt } from "./homeDesign";
import { smilePath } from "./hero-smile-path";
import HeroStatus from "./HeroStatus.client";
import { ArrowUpRight, ScanLine, ClipboardCheck, Sparkles } from "lucide-react";

type Lang = "ru" | "en" | "az";

const HERO_CONTENT: Record<
  Lang,
  {
    kicker: string;
    titleLead: string;
    titleAccent: string;
    description: string;
    primaryCta: string;
    servicesCta: string;
    address: string;
    scroll: string;
    cards: { scan: string; plan: string; planNote: string; result: string };
    stats: { value: string; label: string }[];
  }
> = {
  ru: {
    kicker: "Стоматология в Баку",
    titleLead: "Улыбка, которую",
    titleAccent: "не хочется прятать",
    description:
      "Лечение зубов, имплантация, виниры и эстетика улыбки в BeSmile Dental Clinic. Точная 3D-диагностика, понятный план лечения и спокойная атмосфера без спешки.",
    primaryCta: "Записаться на приём",
    servicesCta: "Все услуги",
    address: "Баку, ул. Хана Шушинского, 24",
    scroll: "Листайте",
    cards: { scan: "Цифровая 3D-диагностика", plan: "Индивидуальный план", planNote: "до начала лечения", result: "Естественный результат" },
    stats: [
      { value: "10+", label: "лет опыта" },
      { value: "5000+", label: "счастливых улыбок" },
      { value: "3D", label: "цифровая диагностика" },
    ],
  },
  en: {
    kicker: "Dentist in Baku",
    titleLead: "A smile you",
    titleAccent: "won't want to hide",
    description:
      "Dental treatment, implants, veneers and smile aesthetics at BeSmile Dental Clinic. Precise 3D diagnostics, a clear treatment plan and a calm, unhurried atmosphere.",
    primaryCta: "Book an appointment",
    servicesCta: "Our services",
    address: "Baku, 24 Khan Shushinski St.",
    scroll: "Scroll",
    cards: { scan: "Digital 3D diagnostics", plan: "Personal plan", planNote: "before treatment starts", result: "Natural-looking result" },
    stats: [
      { value: "10+", label: "years of experience" },
      { value: "5000+", label: "happy smiles" },
      { value: "3D", label: "digital diagnostics" },
    ],
  },
  az: {
    kicker: "Bakıda stomatologiya",
    titleLead: "Gizlətmək istəməyəcəyiniz",
    titleAccent: "təbəssüm",
    description:
      "BeSmile Dental Clinic-də diş müalicəsi, implantasiya, vinirlər və təbəssüm estetikası. Dəqiq 3D diaqnostika, aydın müalicə planı və tələsmədən sakit atmosfer.",
    primaryCta: "Qəbula yazılın",
    servicesCta: "Bütün xidmətlər",
    address: "Bakı, Xan Şuşinski küç., 24",
    scroll: "Aşağı",
    cards: { scan: "Rəqəmsal 3D diaqnostika", plan: "Fərdi plan", planNote: "müalicədən əvvəl", result: "Təbii nəticə" },
    stats: [
      { value: "10+", label: "il təcrübə" },
      { value: "5000+", label: "xoş təbəssüm" },
      { value: "3D", label: "rəqəmsal diaqnostika" },
    ],
  },
};

function normalizeLang(lang?: string): Lang {
  if (lang === "ru" || lang === "en" || lang === "az") return lang;
  return "az";
}

function LogoSmile() {
  return (
    <div className={styles.logoArt} aria-hidden="true">
      <Image
        src="/images/hero/besmile-ceramic.webp"
        width={1800}
        height={900}
        alt=""
        unoptimized
        loading="eager"
        fetchPriority="high"
        draggable={false}
      />
      {/* Keep the original mark aligned with the ceramic rendering. */}
      <svg viewBox="-300 -25 600 300" focusable="false">
        <path d={smilePath} transform="scale(12) translate(-58.05 0)" fill="#16698a" />
      </svg>
    </div>
  );
}

export default function Hero({ lang }: { lang?: Lang }) {
  const safeLang = normalizeLang(lang);
  const t = HERO_CONTENT[safeLang];
  const classic = heroArt === "classic";

  return (
    <section className={styles.hero} data-graphite={!classic || undefined} data-home="hero-v3" aria-labelledby="home-hero-title">
      <div className={styles.stage}>
        {classic && <div className={styles.backdrop} aria-hidden="true">
          <span className={styles.glowA} />
          <span className={styles.glowB} />
          <span className={styles.grid} />
        </div>}

        <div className={styles.topbar}>
          <HeroStatus lang={safeLang} className={styles.status} dotClassName={styles.statusDot} />
          <span className={styles.address}>{t.address}</span>
        </div>

        <div className={styles.layout}>
          <div className={styles.copy}>
            <h1 id="home-hero-title" className={styles.title}>
              <span className={styles.kicker}>{t.kicker}</span>
              <span className={styles.display}>
                <span className={styles.line}>{t.titleLead}</span>{" "}
                <span className={`${styles.line} ${styles.accent}`}>{t.titleAccent}</span>
              </span>
            </h1>
            <p className={styles.description}>{t.description}</p>

            <div className={styles.actions}>
              <Link id="home-hero-booking" href={`/${safeLang}/book-online`} prefetch={false} className={styles.primary}>
                <span>{t.primaryCta}</span>
                <ArrowUpRight size={20} aria-hidden="true" />
              </Link>
              <Link href={`/${safeLang}/services`} prefetch={false} className={styles.secondary}>
                <span>{t.servicesCta}</span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </Link>
            </div>

            <dl className={styles.stats}>
              {t.stats.map(item => (
                <div key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {heroArt === "logo" && <LogoSmile />}
          {heroArt === "chrome" && <ChromeSmile />}
          {classic && (
            <div className={styles.visual} aria-hidden="true">
              <div className={styles.smile}><SmileScene /></div>
              <div className={`${styles.chip} ${styles.chipScan}`}>
                <span className={styles.chipIcon}><ScanLine size={16} /></span>
                <span>{t.cards.scan}</span>
              </div>
              <div className={`${styles.chip} ${styles.chipPlan}`}>
                <span className={styles.chipIcon}><ClipboardCheck size={16} /></span>
                <span><strong>{t.cards.plan}</strong><small>{t.cards.planNote}</small></span>
              </div>
              <div className={`${styles.chip} ${styles.chipResult}`}>
                <span className={styles.chipIcon}><Sparkles size={16} /></span>
                <span>{t.cards.result}</span>
              </div>
            </div>
          )}
        </div>

        <span className={styles.scroll} aria-hidden="true"><span />{t.scroll}</span>
      </div>
    </section>
  );
}
