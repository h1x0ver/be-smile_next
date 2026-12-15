"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, CalendarDays, Globe2, MessageCircle, Phone, X } from "lucide-react";
import styles from "./home-sections.module.css";

type Lang = "ru" | "en" | "az";

const COPY: Record<Lang, { label: string; contact: string; call: string; book: string }> = {
  ru: { label: "Быстрая запись", contact: "Связаться с клиникой", call: "Позвонить", book: "Записаться" },
  en: { label: "Quick booking", contact: "Contact the clinic", call: "Call", book: "Book" },
  az: { label: "Sürətli qeydiyyat", contact: "Klinika ilə əlaqə", call: "Zəng et", book: "Yazılın" },
};

function ContactMenu({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function dismiss(event: PointerEvent | FocusEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    window.addEventListener("pointerdown", dismiss);
    window.addEventListener("focusin", dismiss);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("pointerdown", dismiss);
      window.removeEventListener("focusin", dismiss);
      window.removeEventListener("keydown", escape);
    };
  }, [open]);

  const contacts = [
    { title: "WhatsApp", number: "+994 70 421 02 04", href: "https://wa.me/994704210204", icon: MessageCircle },
    { title: "WhatsApp International", number: "+994 99 841 65 85", href: "https://wa.me/994998416585", icon: Globe2 },
    { title: t.call, number: "+994 70 421 02 04", href: "tel:+994704210204", icon: Phone },
  ];
  return (
    <div ref={root}>
      <button ref={trigger} type="button" className={styles.mobileCall} aria-label={t.contact}
        aria-expanded={open} aria-controls="home-contact-options" onClick={() => setOpen(!open)}>
        {open ? <X size={20} aria-hidden="true" /> : <Phone size={19} aria-hidden="true" />}
      </button>
      <div className={styles.contactOptions} id="home-contact-options" hidden={!open}>
        <p>{t.contact}</p>
        {contacts.map(({ title, number, href, icon: Icon }) => (
          <a key={href} href={href} target={href.startsWith("https:") ? "_blank" : undefined}
            rel={href.startsWith("https:") ? "noopener noreferrer" : undefined} onClick={() => setOpen(false)}>
            <span className={styles.contactIcon}><Icon size={19} aria-hidden="true" /></span>
            <span><strong>{title}</strong><small dir="ltr">{number}</small></span>
            <ArrowUpRight size={15} aria-hidden="true" />
          </a>
        ))}
      </div>
    </div>
  );
}

export default function HomeMobileBar({ lang }: { lang: Lang }) {
  const t = COPY[lang];
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const bookingLink = document.getElementById("home-hero-booking");
    if (!bookingLink) return;

    // Extend the bottom edge so a CTA below the fold counts as upcoming, even on a scroll jump.
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(!entry.isIntersecting && entry.boundingClientRect.bottom <= 0);
    }, { rootMargin: "0px 0px 2000px 0px" });
    observer.observe(bookingLink);
    return () => observer.disconnect();
  }, []);

  return (
    <nav className={styles.mobileBar} aria-label={t.label} data-contact="booking" data-visible={visible} inert={!visible}>
      <Link href={`/${lang}/book-online`} prefetch={false} className={styles.mobileBook}>
        <CalendarDays size={19} aria-hidden="true" />
        {t.book}
        <span className={styles.bookArrow}><ArrowUpRight size={16} aria-hidden="true" /></span>
      </Link>
      {visible && <ContactMenu lang={lang} />}
    </nav>
  );
}
