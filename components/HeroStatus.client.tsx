"use client";

import { useEffect, useState } from "react";

type Lang = "ru" | "en" | "az";

const OPEN_HOUR = 9;
const CLOSE_HOUR = 19;

const COPY: Record<Lang, { open: string; closed: string; idle: string }> = {
  ru: { open: `Открыто · до ${CLOSE_HOUR}:00`, closed: `Сейчас закрыто · откроемся в 0${OPEN_HOUR}:00`, idle: "Пн–Сб · 09:00–19:00" },
  en: { open: `Open now · until ${CLOSE_HOUR}:00`, closed: `Closed now · opens at 0${OPEN_HOUR}:00`, idle: "Mon–Sat · 09:00–19:00" },
  az: { open: `Açıqdır · ${CLOSE_HOUR}:00-dək`, closed: `Hazırda bağlıdır · 0${OPEN_HOUR}:00-da açılır`, idle: "B.e.–Şənbə · 09:00–19:00" },
};

// Clinic hours are Mon–Sat 09:00–19:00 Baku time, whatever the visitor's timezone.
function isOpenInBaku(now: Date) {
  const parts = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Baku", weekday: "short", hour: "numeric", hourCycle: "h23" }).formatToParts(now);
  const weekday = parts.find(part => part.type === "weekday")?.value;
  const hour = Number(parts.find(part => part.type === "hour")?.value);
  return weekday !== "Sun" && hour >= OPEN_HOUR && hour < CLOSE_HOUR;
}

export default function HeroStatus({ lang, className, dotClassName }: { lang: Lang; className?: string; dotClassName?: string }) {
  const t = COPY[lang];
  const [open, setOpen] = useState<boolean | null>(null);

  useEffect(() => {
    const update = () => setOpen(isOpenInBaku(new Date()));
    update();
    const timer = setInterval(update, 60_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <span className={className} data-open={open === null ? undefined : String(open)}>
      <span className={dotClassName} aria-hidden="true" />
      {open === null ? t.idle : open ? t.open : t.closed}
    </span>
  );
}
