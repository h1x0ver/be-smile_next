import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import ArchViewer from "./ArchViewer";
import archStyles from "@/components/home-services.module.css";
import { buildPageMetadata, normalizeLang } from "@/lib/seo";
import { copy } from "./copy";
import styles from "./page.module.css";

type Props = { params: Promise<{lang: string}> };

export async function generateMetadata({params}: Props) {
  const lang = normalizeLang((await params).lang);
  const t = copy[lang];
  return buildPageMetadata({lang, path: "services/all-on-6", title: `All-on-6 · ${t.title} | BeSmile`, description: t.intro});
}

export default async function AllOnSix({params}: Props) {
  const lang = normalizeLang((await params).lang);
  const t = copy[lang];
  const booking = (
    <Link className={`${archStyles.action} ${styles.cta}`} href={`/${lang}/book-online`}>
      {t.book} <ArrowUpRight size={15} aria-hidden="true" />
    </Link>
  );
  return <article className={styles.page}>
    <nav className={styles.crumb}><Link href={`/${lang}/services`}>{t.services}</Link> / All-on-6</nav>
    <header className={styles.hero}>
      <div><h1>All-on-6<span>{t.title}</span></h1><p>{t.intro}</p>{booking}</div>
      <ArchViewer lang={lang} caption={t.caption}/>
    </header>
    <nav className={styles.index} aria-label={t.title}>{[["indications",t.fit],["treatment",t.stages],["questions",t.questions]].map(([id,title]) => <a href={`#${id}`} key={id}>{title} <span aria-hidden="true">↓</span></a>)}</nav>
    <section id="indications" className={styles.band}><h2>{t.fit}</h2><div className={styles.entries}>{t.indications.map(([title, body]) => <div key={title}><h3>{title}</h3><p>{body}</p></div>)}</div></section>
    <section id="treatment" className={styles.route}><h2>{t.stages}</h2><ol>{t.steps.map(([title, body],i) => <li key={title}><small aria-hidden="true">0{i+1}</small><h3>{title}</h3><p>{body}</p></li>)}</ol></section>
    <section id="questions" className={styles.band}><h2>{t.questions}</h2><div className={styles.entries}>{t.answers.map(([title, body]) => <div key={title}><h3>{title}</h3><p>{body}</p></div>)}</div></section>
    <footer className={styles.end}><div><h2>{t.end}</h2><p>{t.next}</p></div>{booking}</footer>
  </article>;
}

