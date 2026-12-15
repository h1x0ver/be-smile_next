"use client";
import { useId, useState, type MouseEvent } from "react";
import { RotateCcw } from "lucide-react";
import ImplantArch from "@/components/ImplantArch";
import archStyles from "@/components/home-services.module.css";
import styles from "./page.module.css";

export const labels = {
  ru: ["Вся конструкция", "Мост", "Опоры"],
  az: ["Bütöv konstruksiya", "Körpü", "Dayaqlar"],
  en: ["Full restoration", "Bridge", "Implants"],
};

const replayLabels = {
  ru: "Повторить",
  az: "Təkrarla",
  en: "Replay",
};

export default function ArchViewer({lang, caption}: {lang: keyof typeof labels; caption: string}) {
  const captionId = useId();
  const [view, setView] = useState(0);
  const [playthrough, setPlaythrough] = useState(0);

  function replay(event: MouseEvent<HTMLButtonElement>) {
    event.currentTarget.closest("figure")?.scrollIntoView({ block: "nearest" });
    setView(0);
    setPlaythrough(previous => previous + 1);
  }

  return <figure className={`${archStyles.stageSurface} ${styles.viewer}`} data-view={["full","bridge","implants"][view]} aria-labelledby={captionId}>
    <ImplantArch key={playthrough} lang={lang} playImmediately={playthrough > 0} />
    <figcaption>
      <div className={styles.captionRow}>
        <span id={captionId}>{caption}</span>
        <button className={styles.replay} type="button" onClick={replay}>
          <RotateCcw size={15} aria-hidden="true" /> {replayLabels[lang]}
        </button>
      </div>
      <div className={styles.controls} role="group" aria-label={caption}>{labels[lang].map((label,i) =>
        <button key={label} type="button" aria-pressed={view === i} onClick={() => setView(i)}>{label}</button>
      )}</div>
    </figcaption>
  </figure>;
}
