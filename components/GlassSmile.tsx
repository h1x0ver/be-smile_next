import styles from "./glass-smile.module.css";

// Each filament runs between the same two polished edges. The reversal
// of their vertical order on the right gives the ribbon its half twist.
function filament(t: number) {
  const mix = (a: number, b: number) => +(a + (b - a) * t).toFixed(1);
  return `M ${mix(75, 129)} ${mix(192, 151)}
    C ${mix(96, 166)} ${mix(309, 278)}, ${mix(200, 273)} ${mix(451, 355)}, ${mix(329, 366)} ${mix(421, 324)}
    S ${mix(524, 522)} ${mix(262, 233)}, ${mix(553, 518)} ${mix(114, 75)}`;
}

const surface = `${filament(0)} Q 558 83 518 75
  C 522 233 459 293 366 324 S 166 278 129 151 Q 92 148 75 192 Z`;

export default function GlassSmile() {
  return (
    <div aria-hidden="true">
      <svg viewBox="0 0 640 540" focusable="false">
        <defs>
          <linearGradient id="bs-glass-body" x1="0" y1=".2" x2="1" y2=".65" gradientUnits="objectBoundingBox">
            <stop stopColor="#eefbff" />
            <stop offset=".15" stopColor="#559fb3" />
            <stop offset=".32" stopColor="#e2f4f7" />
            <stop offset=".47" stopColor="#fcffff" />
            <stop offset=".64" stopColor="#8cbac9" />
            <stop offset=".77" stopColor="#116782" />
            <stop offset=".86" stopColor="#92d6e4" />
            <stop offset="1" stopColor="#f8feff" />
          </linearGradient>
          <linearGradient id="bs-glass-edge" x2="100%" y2="22%">
            <stop stopColor="#346b83" /><stop offset=".26" stopColor="white" />
            <stop offset=".58" stopColor="#528ca1" /><stop offset=".83" stopColor="white" />
            <stop offset="1" stopColor="#225d76" />
          </linearGradient>
          <radialGradient id="bs-glass-shadow">
            <stop stopColor="#376b7b" stopOpacity=".23" />
            <stop offset="1" stopColor="#376b7b" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="bs-glass-light">
            <stop stopColor="white" stopOpacity="0" />
            <stop offset=".52" stopColor="white" stopOpacity=".72" />
            <stop offset="1" stopColor="white" stopOpacity="0" />
          </linearGradient>
          <clipPath id="bs-glass-clip"><path d={surface} /></clipPath>
        </defs>
        <ellipse cx="314" cy="466" rx="160" ry="15" fill="url(#bs-glass-shadow)" />
        <g className={styles.ribbon}>
          <path d={surface} transform="translate(0 4)" fill="#578493" opacity=".6" />
          <path d={surface} fill="url(#bs-glass-body)" stroke="url(#bs-glass-edge)" strokeWidth="1.6" />
          {Array.from({ length: 29 }, (_, i) => (
            <path key={i} d={filament(i / 28)} fill="none"
              stroke={i % 3 === 0 ? "#21576d" : "white"}
              strokeOpacity={i % 3 === 0 ? ".22" : ".67"} strokeWidth=".9" />
          ))}
          <g clipPath="url(#bs-glass-clip)">
            <path className={styles.reflection} d="M -220 64 H -132 L 80 440 H -8 Z" fill="url(#bs-glass-light)" />
          </g>
        </g>
      </svg>
    </div>
  );
}
