"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { createChromeScene } from "./chrome-scene";
import styles from "./hero.module.css";

export default function ChromeSmile() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const host = canvas?.closest("section");
    if (!canvas || !host) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let scene: ReturnType<typeof createChromeScene>;
    let frame = 0;
    let visible = false;
    let last = 0;
    let x = 0, y = 0, targetX = 0, targetY = 0;
    let time = .8, energy = 1, origin = 0, impact = -10000;

    function request() {
      if (!visible || document.hidden || reduced.matches || frame || !scene) return;
      frame = requestAnimationFrame(paint);
    }
    function paint(now: number) {
      frame = 0;
      if (!scene || !canvas) return;
      const dt = Math.min(50, now - last) / 1000;
      last = now;
      const ease = 1 - Math.exp(-dt * 5.4);
      x += (targetX - x) * ease;
      y += (targetY - y) * ease;
      const age = (now - impact) / 1000;
      time += dt * energy * .94;
      energy = Math.max(0, energy - dt * .235);
      scene.draw(x, y, time, origin, age);
      if (!canvas.dataset.ready) canvas.dataset.ready = "true";
      if (energy > 0 || age < 2 || Math.abs(x - targetX) + Math.abs(y - targetY) > .001) request();
    }
    function resize() {
      if (!canvas) return;
      const width = Math.min(1440, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)));
      if (!width) return;
      if (canvas.width !== width) {
        canvas.width = width;
        canvas.height = Math.round(width * .75);
      }
      request();
    }
    function update() {
      cancelAnimationFrame(frame);
      frame = 0;
      if (!canvas) return;
      if (reduced.matches) {
        delete canvas.dataset.ready;
        return;
      }
      if (!visible || document.hidden) return;
      scene ??= createChromeScene(canvas);
      resize();
    }
    function point(e: PointerEvent) {
      if (!canvas || !scene || reduced.matches) return;
      const bounds = canvas.getBoundingClientRect();
      targetX = Math.max(-1, Math.min(1, (e.clientX - bounds.left) * 2 / bounds.width - 1));
      targetY = Math.max(-1, Math.min(1, 1 - (e.clientY - bounds.top) * 2 / bounds.height));
      energy = Math.max(energy, .38);
      if (e.type === "pointerdown" && canvas === e.target) {
        impact = performance.now();
        origin = targetX;
        energy = .8;
      }
      request();
    }
    function leave() {
      targetX = targetY = 0;
      request();
    }
    function lost(e: Event) {
      e.preventDefault();
      cancelAnimationFrame(frame);
      frame = 0;
      scene = undefined;
      if (canvas) delete canvas.dataset.ready;
    }

    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    const observer = new ResizeObserver(resize);
    visibility.observe(canvas);
    observer.observe(canvas);
    host.addEventListener("pointermove", point, { passive: true });
    host.addEventListener("pointerdown", point, { passive: true });
    host.addEventListener("pointerleave", leave);
    host.addEventListener("pointercancel", leave);
    canvas.addEventListener("webglcontextlost", lost);
    canvas.addEventListener("webglcontextrestored", update);
    reduced.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    return () => {
      visibility.disconnect();
      observer.disconnect();
      host.removeEventListener("pointermove", point);
      host.removeEventListener("pointerdown", point);
      host.removeEventListener("pointerleave", leave);
      host.removeEventListener("pointercancel", leave);
      canvas.removeEventListener("webglcontextlost", lost);
      canvas.removeEventListener("webglcontextrestored", update);
      reduced.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
      cancelAnimationFrame(frame);
      scene?.dispose();
    };
  }, []);

  return (
    <div className={styles.chromeArt} aria-hidden="true">
      <Image alt="" src="/images/hero/chrome-smile.webp" width={1600} height={1200} unoptimized
        loading="eager" fetchPriority="high" draggable={false} />
      <canvas ref={ref} width={800} height={600} />
    </div>
  );
}
