import type { CSSProperties } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, CalendarDays, MapPin, Phone } from "lucide-react";
import Reveal from "@/components/Reveal";
import type { Lang } from "@/lib/directus";
import { doctorName, getDoctorProfiles } from "@/lib/directus/doctor";
import { directusImage, directusSrcSet } from "@/lib/directusImage";
import s from "./doctor.module.css";

const origin = "https://besmile.az";
const PHONE = "+994704210204";

const copy = {
  ru: {
    home: "Главная", team: "Врачи", back: "Все врачи", specialist: "Специалист", about: "О враче",
    book: "Записаться к врачу", call: "Позвонить", accepting: "Принимает пациентов", city: "Баку",
    address: "Баку, ул. Хана Шушинского, 24", years: "лет практики", areas: "направлений", clinic: "клиника в центре Баку",
    focus: "Направления работы", visitLabel: "Первый визит", visitTitle: "Как проходит приём",
    steps: [
      ["Консультация", "Знакомство, осмотр и честный разговор о ваших целях и ожиданиях."],
      ["Цифровая диагностика", "Снимки и сканирование — точная картина без догадок и лишних процедур."],
      ["План и лечение", "Понятный план со сроками и стоимостью, затем — лечение и сопровождение."],
    ],
    ctaLabel: "Запись онлайн", ctaTitle: (n: string) => `${n} ждёт вас на консультации`,
    ctaText: "Оставьте заявку — администратор подберёт удобное время и ответит на вопросы.",
    directions: "Как добраться", colleagues: "Команда BeSmile", colleaguesTitle: "Другие врачи клиники", profile: "Профиль",
  },
  en: {
    home: "Home", team: "Doctors", back: "All doctors", specialist: "Specialist", about: "About the doctor",
    book: "Book this doctor", call: "Call us", accepting: "Accepting patients", city: "Baku",
    address: "24 Khan Shushinski St, Baku", years: "years of practice", areas: "areas of focus", clinic: "clinic in central Baku",
    focus: "Areas of focus", visitLabel: "First visit", visitTitle: "What to expect",
    steps: [
      ["Consultation", "Getting to know you, an examination and an honest talk about your goals."],
      ["Digital diagnostics", "Imaging and scanning — a precise picture, no guesswork or extra procedures."],
      ["Plan & treatment", "A clear plan with timing and cost, followed by treatment and aftercare."],
    ],
    ctaLabel: "Book online", ctaTitle: (n: string) => `${n} is ready to see you`,
    ctaText: "Leave a request — our front desk will find a convenient time and answer your questions.",
    directions: "Get directions", colleagues: "BeSmile team", colleaguesTitle: "Meet the other doctors", profile: "Profile",
  },
  az: {
    home: "Ana səhifə", team: "Həkimlər", back: "Bütün həkimlər", specialist: "Mütəxəssis", about: "Həkim haqqında",
    book: "Həkimə yazılın", call: "Zəng edin", accepting: "Pasiyent qəbul edir", city: "Bakı",
    address: "Bakı, Xan Şuşinski küçəsi 24", years: "il təcrübə", areas: "istiqamət", clinic: "Bakının mərkəzində klinika",
    focus: "Fəaliyyət istiqamətləri", visitLabel: "İlk qəbul", visitTitle: "Qəbul necə keçir",
    steps: [
      ["Konsultasiya", "Tanışlıq, müayinə və məqsədləriniz barədə açıq söhbət."],
      ["Rəqəmsal diaqnostika", "Şəkillər və skanlama — təxminsiz, dəqiq mənzərə."],
      ["Plan və müalicə", "Müddət və qiyməti aydın olan plan, sonra müalicə və müşayiət."],
    ],
    ctaLabel: "Onlayn qeydiyyat", ctaTitle: (n: string) => `${n} sizi konsultasiyada gözləyir`,
    ctaText: "Müraciət edin — administrator uyğun vaxtı seçəcək və suallarınızı cavablandıracaq.",
    directions: "Ünvan və əlaqə", colleagues: "BeSmile komandası", colleaguesTitle: "Klinikanın digər həkimləri", profile: "Profil",
  },
};

const entities: Record<string, string> = {
  nbsp: " ", amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", ndash: "–", mdash: "—", middot: "·",
  laquo: "«", raquo: "»", hellip: "…", rsquo: "’", lsquo: "‘", ldquo: "“", rdquo: "”", bull: "•",
  ccedil: "ç", Ccedil: "Ç", uuml: "ü", Uuml: "Ü", ouml: "ö", Ouml: "Ö", auml: "ä", Auml: "Ä", eacute: "é",
};

function decode(text: string) {
  return text.replace(/&(#x?[0-9a-f]+|\w+);/gi, (match, code: string) => {
    if (code[0] !== "#") return entities[code] ?? match;
    const n = code[1] === "x" || code[1] === "X" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
    return Number.isFinite(n) ? String.fromCodePoint(n) : match;
  });
}

type Block = { kind: "p"; text: string } | { kind: "list"; title?: string; items: string[] };

/** Directus descriptions are pasted from Word: turn them into paragraphs and lists. */
function parseBio(html = ""): Block[] {
  const blocks: Block[] = [];
  const chunks = html
    .replace(/<!--[\s\S]*?-->/g, "")
    .split(/<\/(?:p|li|div|h[1-6])>/i);
  for (const chunk of chunks) {
    const isItem = /<li\b|class="?MsoList/i.test(chunk);
    const lines = decode(chunk.replace(/<br\b[^>]*>/gi, "\n").replace(/<[^>]+>/g, ""))
      .split(/\n+/)
      .map(line => line.replace(/^[\s·•▪\-·]+/, "").replace(/\s+/g, " ").trim())
      .filter(Boolean);
    for (const line of lines) {
      const last = blocks.at(-1);
      if (!isItem) blocks.push({ kind: "p", text: line });
      else if (line.endsWith(":")) blocks.push({ kind: "list", title: line.slice(0, -1), items: [] });
      else if (last?.kind === "list") last.items.push(line);
      else blocks.push({ kind: "list", items: [line] });
    }
  }
  return blocks;
}

function displayName(value: string | undefined, lang: Lang) {
  const name = value?.trim() || "";
  if (name !== name.toLocaleUpperCase(lang)) return name;
  return name.toLocaleLowerCase(lang).replace(/(^|[\s-])\p{L}/gu, letter => letter.toLocaleUpperCase(lang));
}

function sentenceCase(value: string | undefined, lang: Lang) {
  const text = value?.trim() || "";
  if (text !== text.toLocaleUpperCase(lang) && text !== text.replace(/(^|\s)\p{L}/gu, c => c.toLocaleUpperCase(lang))) return text;
  const lower = text.toLocaleLowerCase(lang);
  return lower.charAt(0).toLocaleUpperCase(lang) + lower.slice(1);
}

type Props = { params: Promise<{ lang: Lang; id: string }> };

async function profile({ params }: Props) {
  const { lang, id } = await params;
  const doctors = await getDoctorProfiles();
  const doctor = doctors.find(row => String(row.id) === id);
  const tr = doctor?.translations?.find(row => row.language === lang);
  if (!doctor || !tr || !doctorName(tr) || !(lang in copy)) notFound();
  const name = [displayName(tr.firstname, lang), displayName(tr.lastname, lang)].filter(Boolean).join(" ");
  const blocks = parseBio(tr.description);
  const paragraphs = blocks.flatMap(block => (block.kind === "p" ? [block.text] : []));
  const url = `${origin}/${lang}/doctors/${id}`;
  const image = directusImage(doctor.image, 960);
  return { lang, doctors, doctor, tr, name, blocks, paragraphs, url, image };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { lang, doctor, tr, name, paragraphs, url, image } = await profile(props);
  const profession = sentenceCase(tr.profession, lang);
  const title = [name, profession, `BeSmile · ${copy[lang].city}`].filter(Boolean).join(" — ");
  const description = [name, profession, paragraphs[0] || `BeSmile Dental Clinic · ${copy[lang].city}`]
    .filter(Boolean).join(". ").slice(0, 180);
  const languages: Record<string, string> = {};
  for (const translation of doctor.translations) {
    if (translation.language in copy && doctorName(translation))
      languages[translation.language] = `${origin}/${translation.language}/doctors/${doctor.id}`;
  }
  if (languages.az) languages["x-default"] = languages.az;
  const images = [image || `${origin}/og-image.jpg`];
  return {
    title: { absolute: title }, description, alternates: { canonical: url, languages },
    openGraph: { type: "profile", title, description, url, images, locale: { az: "az_AZ", ru: "ru_RU", en: "en_US" }[lang] },
    twitter: { card: "summary_large_image", title, description, images },
  };
}

const delay = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
const sectionTitle = s.sectionTitle;
const label = "text-[11px] uppercase tracking-[0.3em] text-black/60";

export default async function DoctorPage(props: Props) {
  const { lang, doctors, doctor, tr, name, blocks, paragraphs, url, image } = await profile(props);
  const t = copy[lang];
  const firstName = displayName(tr.firstname, lang);
  const lastName = displayName(tr.lastname, lang);
  const profession = sentenceCase(tr.profession, lang);
  const pad = (n: number) => String(n).padStart(2, "0");

  const focus = blocks.flatMap(block => (block.kind === "list" ? block.items : []));
  const years = paragraphs.join(" ").match(/(?<![\d–-])(\d{1,2})\s*(?:лет|il\b|illik|years?\b)/i)?.[1];
  const stats = [
    years && { value: years, label: t.years },
    focus.length > 0 && { value: String(focus.length), label: t.areas },
    { value: "BeSmile", label: t.clinic },
  ].filter(Boolean) as { value: string; label: string }[];

  const colleagues = doctors.flatMap(row => {
    if (row.id === doctor.id) return [];
    const translation = row.translations?.find(entry => entry.language === lang);
    if (!translation || !doctorName(translation)) return [];
    return [{ ...row, translation }];
  });

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "ProfilePage", "@id": url + "#webpage", url, inLanguage: lang, mainEntity: { "@id": url + "#person" },
        breadcrumb: {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: t.home, item: `${origin}/${lang}` },
            { "@type": "ListItem", position: 2, name: t.team, item: `${origin}/${lang}/doctors` },
            { "@type": "ListItem", position: 3, name, item: url },
          ],
        },
      },
      {
        "@type": "Person", "@id": url + "#person", name, url, image: image || undefined,
        jobTitle: profession || undefined, description: paragraphs.join(" ") || undefined,
        knowsAbout: focus.length ? focus : undefined,
        worksFor: { "@type": "Dentist", "@id": origin + "#dentist", name: "BeSmile Dental Clinic", url: origin, telephone: PHONE },
      },
    ],
  };

  return (
    <article className={s.page}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, "\\u003c") }} />

      <header className={s.hero}>
        <div className={s.shell}>
          <nav aria-label={t.team} className={s.breadcrumb}>
            <Link href={`/${lang}/doctors`}><ArrowLeft size={16} aria-hidden="true" />{t.back}</Link>
          </nav>
          <div className={s.heroGrid}>
            <div className={`${s.identity} ${s.rise}`}>
              {profession && <p className={s.profession}>{profession}</p>}
              <h1>{name}</h1>
              <dl className={s.facts}>
                {stats.map(stat => (
                  <div key={stat.label}>
                    <dt>{stat.label}</dt>
                    <dd>{stat.value}</dd>
                  </div>
                ))}
              </dl>
              <div className={s.actions}>
                <Link href={`/${lang}/book-online`} className={s.book}>
                  {t.book}<ArrowUpRight size={18} aria-hidden="true" />
                </Link>
                <a href={`tel:${PHONE}`} className={s.call}>
                  <Phone size={16} aria-hidden="true" />{t.call}
                </a>
              </div>
            </div>
            <figure className={`${s.portrait} ${s.rise}`} style={delay(90)}>
              {image ? (
                // Directus provides responsive renditions of the original portrait.
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={image}
                  srcSet={directusSrcSet(doctor.image, [480, 720, 960])}
                  sizes="(min-width: 1440px) 520px, (min-width: 768px) 43vw, 92vw"
                  alt={[name, profession].filter(Boolean).join(" — ")}
                  fetchPriority="high"
                />
              ) : (
                <span aria-hidden="true">{firstName[0]}{lastName[0]}</span>
              )}
            </figure>
          </div>
        </div>
      </header>

      {blocks.length > 0 && (
        <section id="biography" className={`${s.shell} ${s.biography}`} aria-labelledby="doctor-about">
          <h2 id="doctor-about" className={s.sectionTitle}>{t.about}</h2>
          <div className={s.bioText}>
            {blocks.map((block, i) =>
              block.kind === "p" ? (
                <p key={i}>{block.text}</p>
              ) : (
                <div key={i} className={s.specialties}>
                  {block.title && <h3>{block.title}</h3>}
                  <ul>
                    {block.items.map((item, n) => <li key={n}>{item}</li>)}
                  </ul>
                </div>
              )
            )}
          </div>
        </section>
      )}

      <section className={`${s.shell} ${s.visit} pb-20 lg:pb-28`}>
        <h2 className={`mt-3 ${sectionTitle}`}>{t.visitTitle}</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {t.steps.map(([title, text], i) => (
            <Reveal key={title} as="li" delay={i * 100} className="rounded-[28px] border border-black/8 bg-white p-7">
              <span className="text-sm tabular-nums text-black/35">{pad(i + 1)}</span>
              <h3 className="mt-8 text-[19px] font-medium">{title}</h3>
              <p className="mt-2 text-[15px] leading-[1.7] text-black/56">{text}</p>
            </Reveal>
          ))}
        </ol>
      </section>

      <section className={`${s.shell} pb-20 lg:pb-28`}>
        <Reveal className={`${s.invite} grid gap-8 rounded-[28px] p-7 sm:p-10 lg:grid-cols-[1.4fr_1fr] lg:items-center`}>
          <div>
            <p className={label}>{t.ctaLabel}</p>
            <h2 className={`mt-3 ${sectionTitle}`}>{t.ctaTitle(firstName)}</h2>
            <p className="mt-4 max-w-[520px] text-[16px] leading-[1.7] text-black/56">{t.ctaText}</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={`/${lang}/book-online`} className="inline-flex items-center gap-2 rounded-full bg-[#111111] px-6 py-3.5 text-[14px] font-medium !text-white transition-transform duration-300 hover:-translate-y-0.5">
                <CalendarDays size={16} aria-hidden="true" />{t.book}
              </Link>
              <a href={`tel:${PHONE}`} className="inline-flex items-center gap-2 rounded-full border border-black/15 px-6 py-3.5 text-[14px] font-medium transition-colors hover:bg-[#f8f6f1]">
                <Phone size={15} aria-hidden="true" />+994 70 421 02 04
              </a>
            </div>
          </div>
          <div className="rounded-[22px] bg-[#f8f6f1] p-6">
            <p className="flex items-start gap-3 text-[15px] text-black/72">
              <MapPin size={18} className="mt-0.5 shrink-0 text-black/45" aria-hidden="true" />{t.address}
            </p>
            <Link href={`/${lang}/contact`} className="mt-5 inline-flex items-center gap-2 border-b border-black/25 pb-1 text-sm font-medium transition-colors hover:border-black">
              {t.directions}<ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>
        </Reveal>
      </section>

      {colleagues.length > 0 && (
        <section className={`${s.shell} pb-24 lg:pb-32`}>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className={label}>{t.colleagues}</p>
              <h2 className={`mt-3 ${sectionTitle}`}>{t.colleaguesTitle}</h2>
            </div>
            <Link href={`/${lang}/doctors`} className="inline-flex items-center gap-2 rounded-full border border-black/15 px-5 py-3 text-sm font-medium transition-colors hover:bg-white">
              <ArrowLeft size={15} aria-hidden="true" />{t.back}
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {colleagues.map(({ id, image: photo, translation }, i) => {
              const colleagueName = [displayName(translation.firstname, lang), displayName(translation.lastname, lang)].filter(Boolean).join(" ");
              return (
                <Reveal key={id} delay={i * 100}>
                  <Link href={`/${lang}/doctors/${id}`} className="group block">
                    <div className="aspect-[4/5] overflow-hidden rounded-[28px] bg-[#ece7dd]">
                      {photo && (
                        <img
                          src={directusImage(photo, 720)}
                          srcSet={directusSrcSet(photo, [480, 720])}
                          sizes="(min-width: 1024px) 30vw, (min-width: 640px) 45vw, 92vw"
                          alt={colleagueName}
                          loading="lazy"
                          className="h-full w-full object-cover object-[center_15%] transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                      )}
                    </div>
                    <p className="mt-4 text-[19px] font-medium">{colleagueName}</p>
                    <p className="mt-1 text-[12px] uppercase tracking-[0.2em] text-black/50">{sentenceCase(translation.profession, lang) || t.profile}</p>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </section>
      )}
    </article>
  );
}
