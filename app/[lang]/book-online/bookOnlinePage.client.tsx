"use client";

import { type FormEvent, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { addDays, format, isSameDay, startOfDay } from "date-fns";
import { az, enUS, ru } from "date-fns/locale";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Activity, AlignHorizontalSpaceAround, ArrowLeft, ArrowRight, Baby, CalendarPlus, Check, CircleDashed,
  Clock3, Loader2, MapPin, MessageCircle, Phone, ShieldCheck, Smile, Sparkles, Stethoscope, Sun, type LucideIcon,
} from "lucide-react";
import SearchParamWatcher from "@/components/SearchParamWatcher";
import styles from "./book-online.module.css";

type Lang = "ru" | "en" | "az";
type ReasonId = "consult" | "pain" | "implants" | "aesthetics" | "whitening" | "hygiene" | "ortho" | "kids";
type ContactVia = "call" | "whatsapp";

const PHONE = "+994 70 421 02 04";
const PHONE_HREF = "tel:+994704210204";
const WHATSAPP = "https://wa.me/994704210204";
const DAYS_AHEAD = 18;
const LEAD_MINUTES = 60;

const TIME_GROUPS = {
  morning: ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30"],
  afternoon: ["12:00", "12:30", "13:00", "13:30", "14:00", "14:30", "15:00"],
  evening: ["15:30", "16:00", "16:30", "17:00", "17:30", "18:00", "18:30", "19:00", "19:30", "20:00"],
} as const;
const LAST_SLOT = 20 * 60;

const REASON_ICONS: Record<ReasonId, LucideIcon> = {
  consult: Stethoscope, pain: Activity, implants: CircleDashed, aesthetics: Smile,
  whitening: Sun, hygiene: Sparkles, ortho: AlignHorizontalSpaceAround, kids: Baby,
};
const REASON_ORDER: ReasonId[] = ["consult", "pain", "implants", "aesthetics", "whitening", "hygiene", "ortho", "kids"];

const LOCALES = { ru, en: enUS, az };

const CONTENT = {
  ru: {
    h1: "Запись на приём",
    home: "На главную",
    step: "Шаг",
    of: "из",
    labels: ["Причина визита", "Дата и время", "Контакты", "Подтверждение"],
    titles: ["Что вас беспокоит?", "Когда вам удобно?", "Как с вами связаться?", "Проверьте запись"],
    subtitles: [
      "Выберите, с чем нужна помощь, — так мы подберём подходящего врача.",
      "Выберите день и желаемое время. Воскресенье — выходной.",
      "Администратор свяжется с вами, чтобы подтвердить визит.",
      "Всё верно? Отправьте заявку — это займёт секунду.",
    ],
    reasons: {
      consult: "Консультация и осмотр", pain: "Болит зуб", implants: "Имплантация", aesthetics: "Виниры и эстетика",
      whitening: "Отбеливание", hygiene: "Чистка зубов", ortho: "Брекеты и элайнеры", kids: "Приём для ребёнка",
    },
    notePlaceholder: "Описать своими словами",
    groups: { morning: "Утро", afternoon: "День", evening: "Вечер" },
    today: "Сегодня",
    tomorrow: "Завтра",
    pickDayFirst: "Сначала выберите день",
    name: "Ваше имя",
    namePlaceholder: "Например, Айгюн",
    phone: "Телефон",
    contactVia: "Как удобнее связаться?",
    via: { call: "Звонок", whatsapp: "WhatsApp" },
    privacy: "Данные нужны только для связи с вами и не передаются третьим лицам.",
    errors: {
      reason: "Выберите причину визита или опишите её",
      schedule: "Выберите день и время",
      name: "Введите имя",
      phone: "Проверьте номер телефона",
      send: "Не удалось отправить заявку. Попробуйте ещё раз или напишите нам в WhatsApp.",
    },
    review: { reason: "Причина", when: "Дата и время", name: "Имя", phone: "Телефон", via: "Связь" },
    edit: "Изменить",
    back: "Назад",
    next: "Далее",
    submit: "Отправить заявку",
    submitting: "Отправляем…",
    side: {
      kicker: "BESMILE · ЗАПИСЬ ОНЛАЙН",
      title: "Запись за минуту",
      text: "Без ожидания на линии: выберите удобное время, а мы подтвердим визит.",
      call: "Удобнее позвонить?",
      address: "Баку, ул. Хана Шушинского, 24",
    },
    success: {
      title: "Заявка отправлена!",
      text: "Спасибо! Администратор свяжется с вами в ближайшее время, чтобы подтвердить визит.",
      calendar: "Добавить в календарь",
      whatsapp: "Написать в WhatsApp",
      another: "Новая запись",
      home: "На главную",
      event: "Приём в BeSmile Dental Clinic",
    },
    messageVia: "Связь",
  },
  en: {
    h1: "Book an appointment",
    home: "Home",
    step: "Step",
    of: "of",
    labels: ["Reason", "Date & time", "Contacts", "Confirm"],
    titles: ["What brings you in?", "When suits you?", "How can we reach you?", "Review your booking"],
    subtitles: [
      "Tell us what you need help with so we can match you with the right doctor.",
      "Choose your preferred day and time. We are closed on Sundays.",
      "Our team will contact you to confirm the visit.",
      "All correct? Send the request — it takes a second.",
    ],
    reasons: {
      consult: "Consultation & check-up", pain: "Toothache", implants: "Implants", aesthetics: "Veneers & aesthetics",
      whitening: "Whitening", hygiene: "Teeth cleaning", ortho: "Braces & aligners", kids: "Visit for a child",
    },
    notePlaceholder: "Describe in your own words",
    groups: { morning: "Morning", afternoon: "Afternoon", evening: "Evening" },
    today: "Today",
    tomorrow: "Tomorrow",
    pickDayFirst: "Pick a day first",
    name: "Your name",
    namePlaceholder: "e.g. Aygun",
    phone: "Phone",
    contactVia: "How should we contact you?",
    via: { call: "Call", whatsapp: "WhatsApp" },
    privacy: "We only use your details to contact you and never share them.",
    errors: {
      reason: "Choose a reason or describe it",
      schedule: "Choose a day and time",
      name: "Enter your name",
      phone: "Check the phone number",
      send: "We couldn't send your request. Please try again or message us on WhatsApp.",
    },
    review: { reason: "Reason", when: "Date & time", name: "Name", phone: "Phone", via: "Contact" },
    edit: "Edit",
    back: "Back",
    next: "Next",
    submit: "Send request",
    submitting: "Sending…",
    side: {
      kicker: "BESMILE · ONLINE BOOKING",
      title: "Book in a minute",
      text: "No waiting on the line: choose a convenient time and we'll confirm your visit.",
      call: "Prefer to call?",
      address: "Baku, 24 Khan Shushinski St.",
    },
    success: {
      title: "Request sent!",
      text: "Thank you! Our team will contact you shortly to confirm your visit.",
      calendar: "Add to calendar",
      whatsapp: "Message on WhatsApp",
      another: "New booking",
      home: "Home",
      event: "Visit at BeSmile Dental Clinic",
    },
    messageVia: "Contact",
  },
  az: {
    h1: "Qəbula yazılış",
    home: "Ana səhifə",
    step: "Addım",
    of: "/",
    labels: ["Səbəb", "Tarix və vaxt", "Əlaqə", "Təsdiq"],
    titles: ["Sizi nə narahat edir?", "Sizə nə vaxt rahatdır?", "Sizinlə necə əlaqə saxlayaq?", "Qeydiyyatı yoxlayın"],
    subtitles: [
      "Nə ilə bağlı kömək lazım olduğunu seçin — uyğun həkimi seçək.",
      "Sizə uyğun günü və vaxtı seçin. Bazar günü istirahət günüdür.",
      "Administrator qəbulu təsdiqləmək üçün sizinlə əlaqə saxlayacaq.",
      "Hər şey düzdür? Müraciəti göndərin — bir saniyə çəkir.",
    ],
    reasons: {
      consult: "Konsultasiya və müayinə", pain: "Diş ağrıyır", implants: "İmplantasiya", aesthetics: "Vinirlər və estetika",
      whitening: "Ağartma", hygiene: "Dişlərin təmizlənməsi", ortho: "Breketlər və eleynerlər", kids: "Uşaq üçün qəbul",
    },
    notePlaceholder: "Öz sözlərinizlə yazın",
    groups: { morning: "Səhər", afternoon: "Gündüz", evening: "Axşam" },
    today: "Bu gün",
    tomorrow: "Sabah",
    pickDayFirst: "Əvvəlcə gün seçin",
    name: "Adınız",
    namePlaceholder: "Məsələn, Aygün",
    phone: "Telefon",
    contactVia: "Sizinlə necə əlaqə saxlayaq?",
    via: { call: "Zəng", whatsapp: "WhatsApp" },
    privacy: "Məlumatlar yalnız sizinlə əlaqə üçün istifadə olunur və üçüncü şəxslərə verilmir.",
    errors: {
      reason: "Səbəb seçin və ya onu yazın",
      schedule: "Gün və vaxt seçin",
      name: "Adınızı daxil edin",
      phone: "Telefon nömrəsini yoxlayın",
      send: "Müraciət göndərilmədi. Yenidən cəhd edin və ya WhatsApp-a yazın.",
    },
    review: { reason: "Səbəb", when: "Tarix və vaxt", name: "Ad", phone: "Telefon", via: "Əlaqə" },
    edit: "Dəyiş",
    back: "Geri",
    next: "Davam",
    submit: "Müraciəti göndər",
    submitting: "Göndərilir…",
    side: {
      kicker: "BESMILE · ONLAYN YAZILIŞ",
      title: "Bir dəqiqəyə yazılış",
      text: "Xətdə gözləmədən: rahat vaxtı seçin, biz qəbulu təsdiqləyək.",
      call: "Zəng etmək daha rahatdır?",
      address: "Bakı, Xan Şuşinski küç., 24",
    },
    success: {
      title: "Müraciət göndərildi!",
      text: "Təşəkkür edirik! Administrator qəbulu təsdiqləmək üçün tezliklə sizinlə əlaqə saxlayacaq.",
      calendar: "Təqvimə əlavə et",
      whatsapp: "WhatsApp-a yazın",
      another: "Yeni yazılış",
      home: "Ana səhifə",
      event: "BeSmile Dental Clinic-də qəbul",
    },
    messageVia: "Əlaqə",
  },
} as const;

const toMinutes = (slot: string) => Number(slot.slice(0, 2)) * 60 + Number(slot.slice(3));

// Formats Azerbaijani numbers as +994 XX XXX XX XX; other countries stay as typed.
function formatPhone(raw: string) {
  let digits = raw.replace(/\D/g, "");
  if (!raw.trim().startsWith("+") && digits.startsWith("0")) digits = "994" + digits.slice(1);
  if (!digits) return "";
  if (!digits.startsWith("994")) return "+" + digits.slice(0, 15);
  const local = digits.slice(3, 12);
  const parts = [local.slice(0, 2), local.slice(2, 5), local.slice(5, 7), local.slice(7, 9)].filter(Boolean);
  return ["+994", ...parts].join(" ");
}
function phoneIsValid(phone: string) {
  const digits = phone.replace(/\D/g, "");
  return digits.startsWith("994") ? digits.length === 12 : digits.length >= 8;
}

function slotIsOpen(day: Date, slot: string, now: Date) {
  if (!isSameDay(day, now)) return day > now;
  return toMinutes(slot) >= now.getHours() * 60 + now.getMinutes() + LEAD_MINUTES;
}

function upcomingDays(now: Date) {
  const days: Date[] = [];
  let day = startOfDay(now);
  const todayHasSlots = now.getHours() * 60 + now.getMinutes() + LEAD_MINUTES <= LAST_SLOT;
  if (!todayHasSlots) day = addDays(day, 1);
  while (days.length < DAYS_AHEAD) {
    if (day.getDay() !== 0) days.push(day);
    day = addDays(day, 1);
  }
  return days;
}

function calendarLink(title: string, date: Date, time: string, details: string) {
  const start = new Date(date);
  start.setHours(Number(time.slice(0, 2)), Number(time.slice(3)), 0, 0);
  const end = new Date(start.getTime() + 60 * 60 * 1000);
  const stamp = (value: Date) => format(value, "yyyyMMdd'T'HHmmss");
  const params = new URLSearchParams({
    action: "TEMPLATE", text: title, dates: `${stamp(start)}/${stamp(end)}`, ctz: "Asia/Baku",
    details, location: "BeSmile Dental Clinic, 24 Khan Shushinski St, Baku",
  });
  return `https://calendar.google.com/calendar/render?${params}`;
}

type Booking = { reason: ReasonId | null; note: string; date: Date | null; time: string; name: string; phone: string; via: ContactVia };
const EMPTY: Booking = { reason: null, note: "", date: null, time: "", name: "", phone: "", via: "call" };

function BookingWizard({ lang }: { lang: Lang }) {
  const t = CONTENT[lang];
  const locale = LOCALES[lang];
  const reduceMotion = useReducedMotion();
  const [booking, setBooking] = useState<Booking>(EMPTY);
  const [step, setStep] = useState(0);
  const [editingReview, setEditingReview] = useState(false);
  const [direction, setDirection] = useState(1);
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState(false);
  const [sent, setSent] = useState<Booking | null>(null);
  const [now, setNow] = useState<Date | null>(null);
  const panel = useRef<HTMLDivElement>(null);

  // Dates depend on the visitor's clock, so they are computed after hydration.
  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(timer);
  }, []);
  const days = useMemo(() => (now ? upcomingDays(now) : []), [now]);

  // A service page can pass its name in ?message=; the reason step is then already answered.
  const applyMessageParam = useCallback((message: string) => {
    setBooking(prev => ({ ...prev, note: message }));
    setStep(current => (current === 0 ? 1 : current));
  }, []);

  const update = <K extends keyof Booking>(key: K, value: Booking[K]) => setBooking(prev => ({ ...prev, [key]: value }));

  const valid = [
    Boolean(booking.reason || booking.note.trim().length > 2),
    Boolean(booking.date && booking.time && now && slotIsOpen(booking.date, booking.time, now)),
    booking.name.trim().length > 1 && phoneIsValid(booking.phone),
    true,
  ];

  const goTo = (target: number) => {
    if (sending) return;
    setEditingReview(step === 3 && target < 3);
    setDirection(target > step ? 1 : -1);
    setStep(target);
    setTried(false);
    setSendError(false);
    const top = panel.current?.getBoundingClientRect().top ?? 0;
    if (top < 0) panel.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  };

  const reasonText = [booking.reason ? t.reasons[booking.reason] : "", booking.note.trim()].filter(Boolean).join(" — ");
  const whenText = booking.date && booking.time ? `${format(booking.date, "EEEE, d MMMM", { locale })} · ${booking.time}` : "";

  async function submit() {
    if (!booking.date) return;
    setSending(true);
    setSendError(false);
    try {
      const response = await fetch("/api/send-booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: booking.name.trim(),
          phone: booking.phone,
          date: format(booking.date, "yyyy-MM-dd"),
          time: booking.time,
          message: `${reasonText}. ${t.messageVia}: ${t.via[booking.via]}`,
        }),
      });
      if (!response.ok) throw new Error(String(response.status));
      setSent(booking);
      setBooking(EMPTY);
      setStep(0);
      panel.current?.scrollIntoView({ behavior: "auto", block: "start" });
    } catch {
      setSendError(true);
    } finally {
      setSending(false);
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    if (sending) return;
    if (step === 3 && valid.includes(false)) {
      goTo(valid.indexOf(false));
      setTried(true);
      return;
    }
    if (!valid[step]) { setTried(true); return; }
    if (step < 3) goTo(editingReview ? 3 : step + 1);
    else void submit();
  }

  const slide = reduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
      initial: { opacity: 0, x: 28 * direction },
      animate: { opacity: 1, x: 0 },
      exit: { opacity: 0, x: -28 * direction },
    };

  return (
    <section className={styles.page} data-booking>
      <SearchParamWatcher name="message" onValue={applyMessageParam} />
      <div className={styles.shell}>
        <aside className={styles.side}>
          <span className={styles.sideGlow} aria-hidden="true" />
          <p className={styles.sideKicker}>{t.side.kicker}</p>
          <p className={styles.sideTitle}>{t.side.title}</p>
          <p className={styles.sideText}>{t.side.text}</p>
          <ol className={styles.stepper}>
            {t.labels.map((label, index) => {
              const done = sent ? true : index < step;
              const value = [reasonText, whenText, booking.name.trim() && booking.phone ? `${booking.name.trim()} · ${booking.phone}` : "", ""][index];
              const reachable = !sending && !sent && index < step;
              return (
                <li key={label} data-state={sent ? "done" : index === step ? "current" : done ? "done" : "todo"}>
                  <button type="button" disabled={!reachable} onClick={() => goTo(index)}>
                    <span className={styles.stepDot}>{done ? <Check size={14} /> : index + 1}</span>
                    <span className={styles.stepCopy}>
                      <span className={styles.stepLabel}>{label}</span>
                      {done && value && !sent ? <span className={styles.stepValue}>{value}</span> : null}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className={styles.sideContact}>
            <span>{t.side.call}</span>
            <a href={PHONE_HREF}><Phone size={16} aria-hidden="true" />{PHONE}</a>
            <span className={styles.sideAddress}><MapPin size={14} aria-hidden="true" />{t.side.address}</span>
          </div>
        </aside>

        <div className={styles.panel} ref={panel}>
          <div className={styles.panelTop}>
            <Link href={`/${lang}`} className={styles.homeLink}><ArrowLeft size={16} aria-hidden="true" />{t.home}</Link>
            <h1 className={styles.h1}>{t.h1}</h1>
          </div>

          {sent ? (
            <Success lang={lang} booking={sent} onAgain={() => { setSent(null); goTo(0); }} />
          ) : (
            <form onSubmit={onSubmit} noValidate className={styles.form}>
              <div className={styles.progress} aria-hidden="true">
                {t.labels.map((label, index) => <span key={label} data-on={index <= step} />)}
              </div>
              <p className={styles.counter} role="status">{t.step} {step + 1} {t.of} 4 · {t.labels[step]}</p>

              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={step} {...slide} transition={{ duration: .28, ease: [.2, .7, .2, 1] }} className={styles.stepBody}>
                  <h2 className={styles.title}>{t.titles[step]}</h2>
                  <p className={styles.subtitle}>{t.subtitles[step]}</p>

                  {step === 0 && (
                    <>
                      <div className={styles.reasons} role="radiogroup" aria-label={t.titles[0]}>
                        {REASON_ORDER.map(id => {
                          const Icon = REASON_ICONS[id];
                          const active = booking.reason === id;
                          return (
                            <button key={id} type="button" role="radio" aria-checked={active} data-active={active}
                              className={styles.reason} onClick={() => update("reason", active ? null : id)}>
                              <span className={styles.reasonIcon}><Icon size={20} strokeWidth={1.7} aria-hidden="true" /></span>
                              <span>{t.reasons[id]}</span>
                              <span className={styles.reasonCheck} aria-hidden="true"><Check size={13} /></span>
                            </button>
                          );
                        })}
                      </div>
                      <details className={styles.comment} open={booking.note ? true : undefined}>
                        <summary>{t.notePlaceholder}</summary>
                        <textarea aria-label={t.notePlaceholder} className={styles.note} rows={2} value={booking.note} maxLength={400}
                        onChange={event => update("note", event.target.value)} />
                      </details>
                      {tried && !valid[0] && <p className={styles.error} role="alert">{t.errors.reason}</p>}
                    </>
                  )}

                  {step === 1 && (
                    <>
                      <div className={styles.days} role="radiogroup" aria-label={t.labels[1]}>
                        {days.map((day, index) => {
                          const active = booking.date ? isSameDay(day, booking.date) : false;
                          const relative = now && isSameDay(day, now) ? t.today : now && isSameDay(day, addDays(now, 1)) ? t.tomorrow : format(day, "EEE", { locale });
                          const showMonth = index === 0 || day.getDate() === 1;
                          return (
                            <button key={day.toISOString()} type="button" role="radio" aria-checked={active} data-active={active}
                              className={styles.day}
                              onClick={() => setBooking(prev => ({ ...prev, date: day, time: prev.time && now && slotIsOpen(day, prev.time, now) ? prev.time : "" }))}>
                              <span className={styles.dayName}>{relative}</span>
                              <span className={styles.dayNumber}>{format(day, "d")}</span>
                              <span className={styles.dayMonth}>{showMonth || active ? format(day, "LLL", { locale }) : " "}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className={styles.slots} data-disabled={!booking.date}>
                        {!booking.date && <p className={styles.slotsHint}><Clock3 size={15} aria-hidden="true" />{t.pickDayFirst}</p>}
                        {booking.date && (Object.keys(TIME_GROUPS) as (keyof typeof TIME_GROUPS)[]).map(group => {
                          const slots = TIME_GROUPS[group].filter(slot => !booking.date || !now || slotIsOpen(booking.date, slot, now));
                          if (!slots.length) return null;
                          return (
                            <details key={group} className={styles.slotGroup} name="booking-period" open={slots.some(slot => slot === booking.time) || undefined}>
                              <summary>{t.groups[group]}</summary>
                              <div role="radiogroup" aria-label={t.groups[group]}>
                                {slots.map(slot => (
                                  <button key={slot} type="button" role="radio" aria-checked={booking.time === slot}
                                    data-active={booking.time === slot} disabled={!booking.date}
                                    className={styles.slot} onClick={() => update("time", slot)}>{slot}</button>
                                ))}
                              </div>
                            </details>
                          );
                        })}
                      </div>
                      {tried && !valid[1] && <p className={styles.error} role="alert">{t.errors.schedule}</p>}
                    </>
                  )}

                  {step === 2 && (
                    <div className={styles.fields}>
                      <label className={styles.field}>
                        <span>{t.name}</span>
                        <input value={booking.name} onChange={event => update("name", event.target.value)}
                          placeholder={t.namePlaceholder} autoComplete="name" enterKeyHint="next" maxLength={80}
                          aria-invalid={tried && booking.name.trim().length < 2} />
                        {tried && booking.name.trim().length < 2 && <em role="alert">{t.errors.name}</em>}
                      </label>
                      <label className={styles.field}>
                        <span>{t.phone}</span>
                        <input value={booking.phone} type="tel" inputMode="tel" autoComplete="tel" enterKeyHint="next"
                          placeholder="+994 50 123 45 67"
                          onChange={event => update("phone", formatPhone(event.target.value) || event.target.value.replace(/[^+\d ]/g, ""))}
                          aria-invalid={tried && !phoneIsValid(booking.phone)} />
                        {tried && !phoneIsValid(booking.phone) && <em role="alert">{t.errors.phone}</em>}
                      </label>
                      <div className={styles.field}>
                        <span>{t.contactVia}</span>
                        <div className={styles.segmented} role="radiogroup" aria-label={t.contactVia}>
                          {(["call", "whatsapp"] as ContactVia[]).map(via => (
                            <button key={via} type="button" role="radio" aria-checked={booking.via === via} data-active={booking.via === via}
                              onClick={() => update("via", via)}>
                              {via === "call" ? <Phone size={16} aria-hidden="true" /> : <MessageCircle size={16} aria-hidden="true" />}
                              {t.via[via]}
                            </button>
                          ))}
                        </div>
                      </div>
                      <p className={styles.privacy}><ShieldCheck size={15} aria-hidden="true" />{t.privacy}</p>
                    </div>
                  )}

                  {step === 3 && (
                    <>
                      <dl className={styles.summary}>
                        {[
                          { label: t.review.reason, value: reasonText, target: 0 },
                          { label: t.review.when, value: whenText, target: 1 },
                          { label: t.review.name, value: booking.name.trim(), target: 2 },
                          { label: t.review.phone, value: booking.phone, target: 2 },
                          { label: t.review.via, value: t.via[booking.via], target: 2 },
                        ].map(row => (
                          <div key={row.label}>
                            <dt>{row.label}</dt>
                            <dd>{row.value}</dd>
                            <button type="button" disabled={sending} aria-label={`${t.edit} · ${row.label}`} onClick={() => goTo(row.target)}>{t.edit}</button>
                          </div>
                        ))}
                      </dl>
                      {sendError && <p className={styles.error} role="alert">{t.errors.send} <a href={WHATSAPP} target="_blank" rel="noopener noreferrer">WhatsApp ↗</a></p>}
                    </>
                  )}
                </motion.div>
              </AnimatePresence>

              <div className={styles.nav}>
                {step > 0 ? (
                  <button type="button" className={styles.backButton} disabled={sending} onClick={() => goTo(step - 1)} aria-label={t.back}>
                    <ArrowLeft size={18} aria-hidden="true" /><span>{t.back}</span>
                  </button>
                ) : null}
                <button type="submit" className={styles.nextButton} data-ready={valid[step]} disabled={sending}>
                  <span className={styles.nextCopy}>
                    <span>{sending ? t.submitting : step === 3 ? t.submit : t.next}</span>
                  </span>
                  <span className={styles.nextIcon}>
                    {sending ? <Loader2 size={18} className={styles.spin} aria-hidden="true" /> : step === 3 ? <Check size={18} aria-hidden="true" /> : <ArrowRight size={18} aria-hidden="true" />}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

function Success({ lang, booking, onAgain }: { lang: Lang; booking: Booking; onAgain: () => void }) {
  const t = CONTENT[lang];
  const locale = LOCALES[lang];
  const reduceMotion = useReducedMotion();
  if (!booking.date) return null;
  const when = `${format(booking.date, "EEEE, d MMMM", { locale })} · ${booking.time}`;
  return (
    <motion.div className={styles.success} role="status"
      initial={reduceMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .45 }}>
      <motion.span className={styles.successMark}
        initial={reduceMotion ? false : { scale: .4, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", stiffness: 260, damping: 18, delay: .1 }}>
        <Check size={34} strokeWidth={2.4} aria-hidden="true" />
      </motion.span>
      <h2 className={styles.title}>{t.success.title}</h2>
      <p className={styles.subtitle}>{t.success.text}</p>
      <div className={styles.successCard}>
        <span><Clock3 size={16} aria-hidden="true" />{when}</span>
        <span><Phone size={16} aria-hidden="true" />{booking.name.trim()} · {booking.phone}</span>
      </div>
      <div className={styles.successActions}>
        <a className={styles.nextButton} data-ready="true" target="_blank" rel="noopener noreferrer"
          href={calendarLink(t.success.event, booking.date, booking.time, PHONE)}>
          <span className={styles.nextCopy}><span>{t.success.calendar}</span></span>
          <span className={styles.nextIcon}><CalendarPlus size={18} aria-hidden="true" /></span>
        </a>
        <a className={styles.ghostButton} href={WHATSAPP} target="_blank" rel="noopener noreferrer"><MessageCircle size={16} aria-hidden="true" />{t.success.whatsapp}</a>
        <button type="button" className={styles.ghostButton} onClick={onAgain}>{t.success.another}</button>
        <Link className={styles.ghostButton} href={`/${lang}`}>{t.success.home}</Link>
      </div>
    </motion.div>
  );
}

export default function BookOnlinePageClient({ lang }: { lang: Lang }) {
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [lang]);

  return (
    <Suspense fallback={null}>
      <BookingWizard lang={lang} />
    </Suspense>
  );
}
