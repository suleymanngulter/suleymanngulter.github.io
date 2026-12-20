import type { CSSProperties } from "react";

/*
 * Kartın kenarı boyunca dolaşan ışık hüzmesi. Magic UI "Border Beam"
 * bileşeninden (MIT, © Magic UI — magicuidesign/magicui) uyarlandı.
 * Orijinal, hüzmeyi `motion` ile offset-distance üzerinde kaydırır; burada aynı
 * doğrusal, sonsuz animasyon saf CSS ile yapılır (ek paket yok). Stiller app.css'te.
 */

/** Aynı metin hep aynı başlangıç noktasını verir: kartlar senkron dönmez, render'lar arası sabit kalır. */
function phase(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
}

export function BorderBeam({
  seed,
  size = 90,
  duration = 9,
}: {
  /** Kartı tanımlayan metin (ör. başlık); başlangıç noktasını belirler. */
  seed: string;
  /** Hüzmenin boyu (px). */
  size?: number;
  /** Bir tam tur (saniye). */
  duration?: number;
}) {
  return (
    <span className="sp-beam" aria-hidden>
      <span
        className="sp-beam-light"
        style={
          {
            "--beam-size": `${size}px`,
            animationDuration: `${duration}s`,
            animationDelay: `${(-phase(seed) * duration).toFixed(2)}s`,
          } as CSSProperties
        }
      />
    </span>
  );
}
