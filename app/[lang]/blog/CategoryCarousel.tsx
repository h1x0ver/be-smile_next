"use client";

import { useEffect, useState, type ReactNode } from "react";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Lang } from "@/lib/directus";
import styles from "./blog.module.css";

const labels = {
  ru: ["Предыдущие рубрики", "Следующие рубрики"],
  az: ["Əvvəlki kateqoriyalar", "Növbəti kateqoriyalar"],
  en: ["Previous categories", "Next categories"],
};

export default function CategoryCarousel({ children, lang, selectedIndex }: {
  children: ReactNode; lang: Lang; selectedIndex: number;
}) {
  const [viewport, api] = useEmblaCarousel({ align: "start", startIndex: Math.max(0, selectedIndex) });
  const [available, setAvailable] = useState([false, false]);
  useEffect(() => {
    if (!api) return;
    const sync = () => setAvailable([api.canScrollPrev(), api.canScrollNext()]);
    sync();
    api.on("select", sync).on("reInit", sync);
    return () => { api.off("select", sync).off("reInit", sync); };
  }, [api]);
  return <>
    <div className={styles.carouselControls}>
      <button type="button" aria-label={labels[lang][0]} disabled={!available[0]} onClick={() => api?.scrollPrev()}><ArrowLeft size={18} /></button>
      <button type="button" aria-label={labels[lang][1]} disabled={!available[1]} onClick={() => api?.scrollNext()}><ArrowRight size={18} /></button>
    </div>
    <div ref={viewport} className={styles.viewport} data-ready={Boolean(api)}>
      <div className={styles.indexLinks}>{children}</div>
    </div>
  </>;
}
