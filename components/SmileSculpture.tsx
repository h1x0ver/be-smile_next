"use client";

import { useRef, type PointerEvent } from "react";
import styles from "./hero.module.css";

/** Pointer motion stays local to the sculpture and never triggers React renders. */
export default function SmileSculpture() {
  const scene = useRef<HTMLDivElement>(null);
  function move(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - .5;
    const y = (event.clientY - bounds.top) / bounds.height - .5;
    scene.current?.style.setProperty("--tilt-x", `${-y * 9}deg`);
    scene.current?.style.setProperty("--tilt-y", `${x * 12}deg`);
  }
  function reset() {
    scene.current?.style.setProperty("--tilt-x", "0deg");
    scene.current?.style.setProperty("--tilt-y", "0deg");
  }
  return (
    <div className={styles.scene} onPointerMove={move} onPointerLeave={reset}>
    <div className={styles.sceneInner} ref={scene}>
    <div className={styles.clinicVisual}>
      <div className={styles.visualHalo} aria-hidden="true" />
      <div className={styles.visualFrame}>
        <img src="/images/hero/clinic-750.avif" alt="BeSmile Dental Clinic interior" />
        <div className={styles.visualShade} aria-hidden="true" />
        <div className={styles.visualLabel}><span>BE SMILE</span><span>BAKU · 2026</span></div>
      </div>
      <div className={styles.visualCard}>
        <span className={styles.visualCardDot} />
        <span>CALM · PRECISE · PERSONAL</span>
      </div>
      <div className={styles.visualIndex}>01 <span>/</span> 03</div>
    </div>
    {/* The image replaces the former abstract tooth illustration with a real clinic detail. */}
    {/* Decorative SVG definitions remain intentionally removed to keep the hero lightweight. */}
    </div>
    </div>
  );
}
