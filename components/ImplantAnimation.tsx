import styles from "./implant-animation.module.css";

/** Stylised cross-section, illustrating assembly rather than clinical timing. */
export default function ImplantAnimation() {
 return <div className={styles.stage} aria-hidden="true"><svg viewBox="0 0 640 700" fill="none" focusable="false">
 <defs>
  <linearGradient id="ia-metal" x1="270" y1="0" x2="370" y2="0" gradientUnits="userSpaceOnUse"><stop stopColor="#536671"/><stop offset=".22" stopColor="#cbd7dd"/><stop offset=".4" stopColor="#f7fcff"/><stop offset=".6" stopColor="#a7bac5"/><stop offset=".82" stopColor="#637e8d"/><stop offset="1" stopColor="#d5e2e8"/></linearGradient>
  <linearGradient id="ia-thread" x1="264" y1="0" x2="377" y2="0" gradientUnits="userSpaceOnUse"><stop stopColor="#647a87"/><stop offset=".28" stopColor="#e3edf1"/><stop offset=".45" stopColor="#fcffff"/><stop offset=".8" stopColor="#819ba9"/><stop offset="1" stopColor="#485e6b"/></linearGradient>
  <radialGradient id="ia-enamel" cx=".3" cy=".18" r=".9"><stop stopColor="#fff"/><stop offset=".42" stopColor="#fafcfd"/><stop offset=".75" stopColor="#dbe6ec"/><stop offset="1" stopColor="#9db3c0"/></radialGradient>
  <linearGradient id="ia-bone" x1="145" y1="480" x2="510" y2="640" gradientUnits="userSpaceOnUse"><stop stopColor="#f7f3e8"/><stop offset=".5" stopColor="#e9e2d1"/><stop offset="1" stopColor="#d0c7b2"/></linearGradient>
  <linearGradient id="ia-gum" x1="190" y1="405" x2="450" y2="470" gradientUnits="userSpaceOnUse"><stop stopColor="#f4d9d4"/><stop offset=".5" stopColor="#dfb6b1"/><stop offset="1" stopColor="#bc918e"/></linearGradient>
  <linearGradient id="ia-front" x1="150" y1="440" x2="470" y2="640" gradientUnits="userSpaceOnUse"><stop stopColor="#fffef8" stopOpacity=".78"/><stop offset="1" stopColor="#e5dcc6" stopOpacity=".48"/></linearGradient>
  <pattern id="ia-cells" width="39" height="43" patternUnits="userSpaceOnUse"><path d="m3 16 13-10 16 8-3 19-17 4Z" stroke="#b8aa8b" strokeOpacity=".35" strokeWidth="2.5" strokeLinejoin="round"/><path d="m16 6 2-6M32 14l7-3M29 33l7 10M12 37l-4 6M3 16l-3 1" stroke="#b8aa8b" strokeOpacity=".25" strokeWidth="2"/></pattern>
  <filter id="ia-blur"><feGaussianBlur stdDeviation="13"/></filter>
  <clipPath id="ia-bone-clip"><path d="M139 447Q315 487 499 439V598Q327 670 139 603Z"/></clipPath>
  <clipPath id="ia-crown-clip"><path d="M246 209C250 175 274 162 301 177Q320 186 339 177C370 164 394 180 395 210C398 250 378 268 369 305Q366 323 346 327H294Q273 323 269 305C261 267 241 250 246 209Z"/></clipPath>
  <pattern id="ia-digital-grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18M0 0L18 18" stroke="#1888aa" strokeOpacity=".55" strokeWidth=".7"/></pattern>
  <linearGradient id="ia-scan-light" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#19a7ca" stopOpacity="0"/><stop offset="1" stopColor="#19a7ca" stopOpacity=".25"/></linearGradient>
 </defs>
 <ellipse cx="328" cy="641" rx="165" ry="16" fill="#78909d" opacity=".13" filter="url(#ia-blur)"/>
 <circle cx="320" cy="324" r="264" stroke="#b7cbd6" strokeOpacity=".35"/>
 <path d="M320 48V616" stroke="#93b1c1" strokeOpacity=".45" strokeDasharray="3 9"/>
 <path d="M139 447Q315 487 499 439V598Q327 670 139 603Z" fill="url(#ia-bone)"/>
 <path d="M499 439 537 418V568L499 598Z" fill="#c5bba6"/>
 <path d="M139 447 178 420Q349 459 537 418L499 439Q315 487 139 447Z" fill="#f4ede0"/>
 <g clipPath="url(#ia-bone-clip)"><path d="M139 447Q315 487 499 439V598Q327 670 139 603Z" fill="url(#ia-cells)"/><path d="M294 446V563Q320 600 346 563V446" fill="#a99d8438" stroke="#baa98b" strokeOpacity=".5"/></g>
 <path d="M135 426Q205 412 264 433Q282 443 286 427Q320 401 354 425Q359 440 378 433Q444 410 502 420L499 447Q423 467 358 457Q320 440 282 460Q206 462 139 449Z" fill="url(#ia-gum)"/>
 <path d="M136 426Q205 412 264 433Q282 443 286 427Q320 401 354 425Q359 440 378 433Q444 410 502 420" stroke="#fff4ed" strokeOpacity=".8" strokeWidth="2"/>
 <g className={styles.implant}>
  <path d="M279 398H361L350 545Q320 584 290 545Z" fill="url(#ia-metal)"/>
  {Array.from({length:10},(_,i)=>{const y=411+i*13; const taper=i*1.4;return <g key={i}><path d={`M${273+taper} ${y}Q320 ${y+12} ${367-taper} ${y-1}L${365-taper} ${y+7}Q320 ${y+21} ${275+taper} ${y+8}Z`} fill="url(#ia-thread)"/><path d={`M${277+taper} ${y+8}Q320 ${y+18} ${363-taper} ${y+6}`} stroke="#455e6d" strokeOpacity=".3"/></g>})}
  <rect x="276" y="386" width="88" height="22" rx="7" fill="url(#ia-metal)"/><ellipse cx="320" cy="387" rx="42" ry="9" fill="#d5e1e7"/><ellipse cx="320" cy="387" rx="23" ry="5" fill="#596f7c"/>
 </g>
 <path d="M139 475Q214 489 279 480V568Q320 605 361 568V478Q430 470 499 454V598Q327 670 139 603Z" fill="url(#ia-front)"/>
 <g className={styles.abutment}><path d="M295 349 302 315H338L345 349 340 391Q320 402 300 391Z" fill="url(#ia-metal)"/><ellipse cx="320" cy="315" rx="18" ry="5" fill="#ecf4f8"/><path d="M296 357Q320 366 344 357" stroke="#fff" strokeOpacity=".7"/></g>
 <g className={styles.crown}>
 <g className={styles.ceramic}>
  <path d="M246 209C250 175 274 162 301 177Q320 186 339 177C370 164 394 180 395 210C398 250 378 268 369 305Q366 323 346 327H294Q273 323 269 305C261 267 241 250 246 209Z" fill="url(#ia-enamel)" stroke="#c4d2db" strokeWidth="1.3"/>
  <path d="M256 205Q270 180 297 192Q320 204 341 190Q369 181 385 205" stroke="white" strokeWidth="4" strokeLinecap="round"/>
  <path d="M303 195Q320 218 338 195M320 214V247" stroke="#c5d3dc" strokeOpacity=".55" strokeWidth="2" strokeLinecap="round"/>
  <path d="M261 222Q262 254 278 276" stroke="white" strokeWidth="7" strokeOpacity=".8" strokeLinecap="round"/>
  <ellipse cx="320" cy="327" rx="25" ry="4" fill="#93aab8" opacity=".3"/>
 </g>
 <g className={styles.wireframe} clipPath="url(#ia-crown-clip)"><rect x="240" y="165" width="160" height="170" fill="#e8f8fc" fillOpacity=".4"/><rect x="240" y="165" width="160" height="170" fill="url(#ia-digital-grid)"/><path d="M270 160Q300 247 288 335M370 160Q340 247 352 335M320 165V335" stroke="#087c9e" strokeOpacity=".6"/></g>
 <g className={styles.scanner}><rect x="229" y="164" width="182" height="28" fill="url(#ia-scan-light)"/><path d="M226 193H414" stroke="#0a86a8" strokeWidth="1.5"/><circle cx="226" cy="193" r="3" fill="#21b5ba"/><circle cx="414" cy="193" r="3" fill="#21b5ba"/></g>
 </g>
 <g className={styles.hud} stroke="#0a6b86" strokeOpacity=".5"><path d="M218 154v-15h24M398 139h24v15M218 320v19h24M398 339h24v-19" strokeWidth="1.3"/><path d="M203 240h-20M437 240h20"/><circle cx="320" cy="240" r="130" strokeDasharray="2 12" strokeOpacity=".2"/></g>
 <g className={styles.lockRing}><ellipse cx="320" cy="330" rx="55" ry="12" stroke="#1499b9" strokeWidth="2"/><ellipse cx="320" cy="330" rx="72" ry="18" stroke="#1499b9" strokeOpacity=".3"/></g>
 <g className={styles.glow}><ellipse cx="320" cy="397" rx="75" ry="15" stroke="#0a6b86" strokeOpacity=".35"/><ellipse cx="320" cy="397" rx="86" ry="21" stroke="#0a6b86" strokeOpacity=".12"/></g>
 <g className={styles.labels} stroke="#89a5b5" strokeOpacity=".6"><path d="M405 243h57l22-22M368 355h83l24-24M370 507h90l24 24"/><circle cx="405" cy="243" r="3" fill="#0a6b86"/><circle cx="368" cy="355" r="3" fill="#0a6b86"/><circle cx="370" cy="507" r="3" fill="#0a6b86"/></g>
 </svg></div>;
}
