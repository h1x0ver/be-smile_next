"use client";

import { useEffect, useId, useRef, type CSSProperties } from "react";
import styles from "./home-services.module.css";

// Positions on one half of the upper bridge, from incisor to molar.
const crowns = [
  { x: 20, y: 159, width: 40, height: 61, tilt: -2, contour: "incisor" },
  { x: 57, y: 154, width: 35, height: 58, tilt: -4, contour: "incisor" },
  { x: 89, y: 148, width: 32, height: 58, tilt: -8, contour: "canine" },
  { x: 117, y: 142, width: 28, height: 49, tilt: -11, contour: "molar" },
  { x: 142, y: 135, width: 27, height: 45, tilt: -13, contour: "molar" },
  { x: 163, y: 127, width: 24, height: 40, tilt: -15, contour: "molar" },
] as const;

const contours = {
  incisor: "M-13 4Q-2-4 12 3C17 6 18 13 19 22L20 43Q20 49 14 50Q0 52-15 50Q-20 49-20 44L-18 16Q-17 8-13 4Z",
  canine: "M-12 4Q1-5 13 4Q19 10 19 21L20 35Q19 41 12 45L3 51Q0 53-4 50L-15 41Q-20 37-20 28L-17 13Q-16 7-12 4Z",
  molar: "M-13 4Q-2-4 13 4Q18 8 19 20L20 35Q20 45 12 46Q7 45 3 48Q-2 51-7 48Q-18 49-19 38L-20 19Q-20 8-13 4Z",
};

const supports = [
  { x: 99, y: 127, tilt: -20, delay: 320 },
  { x: 141, y: 139, tilt: -11, delay: 160 },
  { x: 201, y: 150, tilt: -4, delay: 0 },
  { x: 279, y: 150, tilt: 4, delay: 80 },
  { x: 339, y: 139, tilt: 11, delay: 240 },
  { x: 381, y: 127, tilt: 20, delay: 400 },
];

const shaft = "M-10-16-8-47Q-7-60-4-65Q0-69 4-65Q7-60 8-47L10-16Z";
const jaw = "M57 83C64 59 85 44 115 40C156 33 197 48 240 52C283 48 324 33 365 40C395 44 416 59 423 83C427 101 414 111 394 109C350 107 298 129 240 134C182 129 130 107 86 109C66 111 53 101 57 83Z";

const stages = {
  ru: ["Установка имплантов", "Фиксация моста"],
  az: ["İmplantların yerləşdirilməsi", "Körpünün bərkidilməsi"],
  en: ["Implant placement", "Bridge attachment"],
};

export default function ImplantArch({ lang, playImmediately = false }: {
  lang: keyof typeof stages;
  playImmediately?: boolean;
}) {
  const id = useId();
  const figure = useRef<SVGSVGElement>(null);
  const sequence = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const svg = figure.current;
    const scene = sequence.current;
    if (playImmediately || !svg || !scene || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        scene.classList.add(styles.play);
        observer.disconnect();
      }
    }, { threshold: 0.45 });

    observer.observe(svg);
    return () => observer.disconnect();
  }, [playImmediately]);

  return (
    <div ref={sequence} className={playImmediately ? `${styles.sequence} ${styles.play}` : styles.sequence}>
      <svg ref={figure} viewBox="0 0 480 272" aria-hidden="true" className={styles.drawing}>
        <defs>
          <linearGradient id={`${id}-bone`} x2="0" y2="1">
            <stop stopColor="#f7e3ca" stopOpacity=".45" />
            <stop offset=".58" stopColor="#e7be99" stopOpacity=".78" />
            <stop offset="1" stopColor="#b88668" stopOpacity=".86" />
          </linearGradient>
          <pattern id={`${id}-bone-grain`} width="17" height="13" patternUnits="userSpaceOnUse">
            <path d="M3 3h.5M12 8h.5M6 11h.5" stroke="#8d5c43" strokeWidth="1.1" strokeLinecap="round" />
          </pattern>
          <linearGradient id={`${id}-metal`}>
            <stop stopColor="#797778" />
            <stop offset=".31" stopColor="#d1cdd0" />
            <stop offset=".51" stopColor="#f0edeb" />
            <stop offset=".75" stopColor="#aba5a7" />
            <stop offset="1" stopColor="#676165" />
          </linearGradient>
          <linearGradient id={`${id}-glint`}>
            <stop stopColor="#fff6e9" stopOpacity="0" />
            <stop offset=".5" stopColor="#fffaf1" stopOpacity=".85" />
            <stop offset="1" stopColor="#fff6e9" stopOpacity="0" />
          </linearGradient>
          <clipPath id={`${id}-shaft`}>
            <path d={shaft} />
          </clipPath>
          <pattern id={`${id}-thread`} x="-12" y="-64" width="24" height="7" patternUnits="userSpaceOnUse">
            <path d="M0 6.3Q12 5.5 24 1.8" fill="none" stroke="#61565a" strokeWidth="1.9" />
            <path d="M0 5.2Q12 4.4 24 .7" fill="none" stroke="#efe6e2" strokeWidth=".9" />
          </pattern>
          <linearGradient id={`${id}-gum`} x2=".08" y2="1">
            <stop stopColor="#e5b9ac" />
            <stop offset=".48" stopColor="#bb8077" />
            <stop offset="1" stopColor="#86534e" />
          </linearGradient>
          <linearGradient id={`${id}-enamel`} x2=".65" y2="1">
            <stop stopColor="#d3b8a2" />
            <stop offset=".24" stopColor="#f2e4d3" />
            <stop offset=".63" stopColor="#fffaf0" />
            <stop offset=".85" stopColor="#f6f0e5" />
            <stop offset="1" stopColor="#d7cbbd" />
          </linearGradient>
        </defs>

        <g data-part="jaw">
          <path d={jaw} fill={`url(#${id}-bone)`} stroke="#f2d9bb" strokeOpacity=".7" />
          <path d={jaw} fill={`url(#${id}-bone-grain)`} opacity=".25" />
          <path
            d="M65 89C77 68 104 63 133 67C175 72 208 86 240 86C272 86 305 72 347 67C376 63 403 68 415 89"
            fill="none"
            stroke="#fff1d7"
            strokeOpacity=".56"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>

        {supports.map(({ x, y, tilt, delay }) => (
          <g key={x} data-part="implant" transform={`translate(${x} ${y}) rotate(${tilt})`}>
            <g className={styles.support} style={{ "--implant-delay": `${delay}ms` } as CSSProperties}>
              <path d={shaft} fill={`url(#${id}-metal)`} />
              <g clipPath={`url(#${id}-shaft)`}>
                <rect className={styles.thread} x="-12" y="-104" width="24" height="90" fill={`url(#${id}-thread)`} />
                <rect className={styles.glint} x="-5" y="-69" width="10" height="53" fill={`url(#${id}-glint)`} />
              </g>
              <path d={shaft} fill="none" stroke="#6b6060" />
              <path d="M-12-17Q0-21 12-17L11-6Q0-2-11-6Z" fill={`url(#${id}-metal)`} stroke="#706568" />
              <path d="M-8-6H8L7 6Q0 9-7 6Z" fill={`url(#${id}-metal)`} stroke="#706568" />
            </g>
          </g>
        ))}

        <g data-part="bridge">
          <g className={styles.bridge}>
            <path
              d="M68 121C92 106 125 114 156 123C211 139 269 139 324 123C355 114 388 106 412 121Q427 130 407 149C359 163 306 177 240 179C174 177 121 163 73 149Q53 130 68 121Z"
              fill={`url(#${id}-gum)`}
              stroke="#986761"
            />
            <path
              d="M71 123C98 112 126 120 156 128C209 143 271 143 324 128C354 120 382 112 409 123"
              fill="none"
              stroke="#f7d5c7"
              strokeOpacity=".65"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            {[-1, 1].map(side => (
              <g key={side} transform={`translate(240 0) scale(${side} 1)`}>
                {crowns.slice().reverse().map(({ x, y, width, height, tilt, contour }) => (
                  <g key={x} transform={`translate(${x} ${y}) rotate(${tilt}) scale(${width / 40} ${height / 50})`}>
                    <path d={contours[contour]} fill={`url(#${id}-enamel)`} stroke="#ae9584" strokeWidth=".9" />
                    <path d="M-10 15Q-14 23-13 34" fill="none" stroke="#fffdf7" strokeOpacity=".74" strokeWidth="2.2" strokeLinecap="round" />
                  </g>
                ))}
              </g>
            ))}
          </g>
        </g>
      </svg>
      <ol className={styles.stages} role="list">
        {stages[lang].map((stage, index) => (
          <li key={stage}>
            <span aria-hidden="true">{index + 1}</span>
            {stage}
          </li>
        ))}
      </ol>
    </div>
  );
}
