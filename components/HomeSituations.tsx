import Link from "next/link";
import { Activity, CircleDashed, Smile, Sun, AlignHorizontalSpaceAround, Baby, ScanSearch, ArrowUpRight, type LucideIcon } from "lucide-react";
import styles from "./home-sections.module.css";

type Lang = "ru" | "en" | "az";

type Situation = { slug: string; icon: LucideIcon; problem: string; solution: string; note: string };

const ICONS = { pain: Activity, missing: CircleDashed, smile: Smile, white: Sun, align: AlignHorizontalSpaceAround, kids: Baby };

const COPY: Record<Lang, { label: string; title: string; accent: string; intro: string; items: Situation[]; cta: { title: string; text: string; link: string } }> = {
  ru: {
    label: "С ЧЕГО НАЧАТЬ",
    title: "ЧТО ВАС",
    accent: "БЕСПОКОИТ?",
    intro: "Выберите свою ситуацию — покажем, как мы её решаем, и подберём врача под вашу задачу.",
    items: [
      { slug: "dental-treatment", icon: ICONS.pain, problem: "Болит или реагирует зуб", solution: "Лечение зубов", note: "Кариес, пульпит, чувствительность — лечим бережно, в том числе под микроскопом." },
      { slug: "Dental-implants", icon: ICONS.missing, problem: "Нет одного или нескольких зубов", solution: "Имплантация", note: "Восстанавливаем зубы, которые выглядят и работают как свои." },
      { slug: "veneers", icon: ICONS.smile, problem: "Хочу красивую улыбку", solution: "Виниры", note: "Форма, цвет и пропорции под черты вашего лица." },
      { slug: "teeth-whitening", icon: ICONS.white, problem: "Зубы потемнели", solution: "Отбеливание", note: "Безопасное осветление на несколько тонов." },
      { slug: "orthodontics", icon: ICONS.align, problem: "Неровные зубы или прикус", solution: "Ортодонтия", note: "Брекеты и элайнеры для взрослых и подростков." },
      { slug: "pediatric-dentistry", icon: ICONS.kids, problem: "Нужен врач для ребёнка", solution: "Детская стоматология", note: "Спокойный приём, на котором ребёнку не страшно." },
    ],
    cta: { title: "Не знаете, что выбрать?", text: "Начните с диагностики: врач осмотрит, сделает снимки и объяснит варианты лечения.", link: "Пройти диагностику" },
  },
  en: {
    label: "WHERE TO START",
    title: "WHAT BRINGS",
    accent: "YOU IN?",
    intro: "Choose your situation — we'll show how we treat it and match you with the right doctor.",
    items: [
      { slug: "dental-treatment", icon: ICONS.pain, problem: "A tooth hurts or is sensitive", solution: "Dental treatment", note: "Caries, pulpitis, sensitivity — treated gently, including under a microscope." },
      { slug: "Dental-implants", icon: ICONS.missing, problem: "One or more teeth are missing", solution: "Implants", note: "Restorations that look and work like your own teeth." },
      { slug: "veneers", icon: ICONS.smile, problem: "I want a beautiful smile", solution: "Veneers", note: "Shape, shade and proportions designed around your face." },
      { slug: "teeth-whitening", icon: ICONS.white, problem: "My teeth have darkened", solution: "Whitening", note: "Safe whitening by several shades." },
      { slug: "orthodontics", icon: ICONS.align, problem: "Crooked teeth or bite", solution: "Orthodontics", note: "Braces and aligners for adults and teens." },
      { slug: "pediatric-dentistry", icon: ICONS.kids, problem: "A dentist for my child", solution: "Pediatric dentistry", note: "A calm visit that children don't fear." },
    ],
    cta: { title: "Not sure what you need?", text: "Start with diagnostics: the doctor examines, takes scans and explains your options.", link: "Book diagnostics" },
  },
  az: {
    label: "HARADAN BAŞLAMALI",
    title: "SİZİ NƏ",
    accent: "NARAHAT EDİR?",
    intro: "Vəziyyətinizi seçin — onu necə həll etdiyimizi göstərək və tapşırığınıza uyğun həkim seçək.",
    items: [
      { slug: "dental-treatment", icon: ICONS.pain, problem: "Diş ağrıyır və ya həssasdır", solution: "Diş müalicəsi", note: "Karies, pulpit, həssaslıq — ehtiyatla, o cümlədən mikroskop altında müalicə edirik." },
      { slug: "Dental-implants", icon: ICONS.missing, problem: "Bir və ya bir neçə diş yoxdur", solution: "İmplantasiya", note: "Öz dişləriniz kimi görünən və işləyən bərpa." },
      { slug: "veneers", icon: ICONS.smile, problem: "Gözəl təbəssüm istəyirəm", solution: "Vinirlər", note: "Forma, rəng və nisbətlər üzünüzə uyğun." },
      { slug: "teeth-whitening", icon: ICONS.white, problem: "Dişlərim tündləşib", solution: "Ağartma", note: "Bir neçə ton təhlükəsiz ağartma." },
      { slug: "orthodontics", icon: ICONS.align, problem: "Əyri dişlər və ya dişləmə", solution: "Ortodontiya", note: "Böyüklər və yeniyetmələr üçün breketlər və eleynerlər." },
      { slug: "pediatric-dentistry", icon: ICONS.kids, problem: "Uşaq üçün həkim lazımdır", solution: "Uşaq stomatologiyası", note: "Uşağın qorxmadığı sakit qəbul." },
    ],
    cta: { title: "Nə seçəcəyinizi bilmirsiniz?", text: "Diaqnostikadan başlayın: həkim müayinə edəcək, şəkil çəkəcək və müalicə variantlarını izah edəcək.", link: "Diaqnostikadan keçin" },
  },
};

export default function HomeSituations({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  return (
    <section className={styles.section} data-home="situations" aria-labelledby="home-situations-title">
      <div className={styles.container}>
        <header className={styles.heading} data-home="section-header">
          <div>
            <p className={styles.label}>{t.label}</p>
            <h2 id="home-situations-title">[&nbsp;{t.title} <span>{t.accent}</span>&nbsp;]</h2>
          </div>
          <p className={styles.intro}>{t.intro}</p>
        </header>

        <div className={styles.situations}>
          {t.items.map(({ slug, icon: Icon, problem, solution, note }, index) => (
            <Link key={slug} href={`/${lang}/services/${slug}`} prefetch={false} className={styles.situation}>
              <span className={styles.situationTop}>
                <span className={styles.situationIcon}><Icon size={20} strokeWidth={1.6} aria-hidden="true" /></span>
                <span className={styles.situationIndex}>{String(index + 1).padStart(2, "0")}</span>
              </span>
              <h3>{problem}</h3>
              <p>{note}</p>
              <span className={styles.situationLink}>
                <span>{solution}</span>
                <ArrowUpRight size={18} aria-hidden="true" />
              </span>
            </Link>
          ))}

          <Link href={`/${lang}/services/diagnostics`} prefetch={false} className={`${styles.situation} ${styles.situationCta}`}>
            <span className={styles.situationTop}>
              <span className={styles.situationIcon}><ScanSearch size={20} strokeWidth={1.6} aria-hidden="true" /></span>
            </span>
            <h3>{t.cta.title}</h3>
            <p>{t.cta.text}</p>
            <span className={styles.situationLink}>
              <span>{t.cta.link}</span>
              <ArrowUpRight size={18} aria-hidden="true" />
            </span>
          </Link>
        </div>
      </div>
    </section>
  );
}
