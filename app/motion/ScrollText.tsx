import { createElement, useEffect, useRef } from "react";
import { clamp01, onScrollFrame, prefersReducedMotion, viewportProgress } from "./scroll";

/*
 * Scroll'a bağlı tipografi. Fikir ve zamanlamalar codrops/OnScrollTypographyAnimations
 * (MIT, © Codrops) demosundaki efekt 16 ve 19'dan uyarlandı; kod GSAP'sız yeniden yazıldı.
 *
 * - "flip":  harfler üstten -90° döner, derinlikten (z) gelir ve belirir (efekt 19).
 * - "fade":  kelimeler sırayla %10'dan tam opaklığa çıkar, blok hafif eğiklikten düzelir (efekt 16).
 */
type Effect = "flip" | "fade";

type Props = {
  as?: "h2" | "h3" | "p";
  text: string;
  effect: Effect;
  className?: string;
};

const easeOutQuad = (t: number) => 1 - (1 - t) * (1 - t);

/** Stagger'lı scrub: toplam süre = 1 + stagger·(n-1); i. parçanın yerel ilerlemesi. */
function staggered(p: number, i: number, n: number, stagger: number) {
  const total = 1 + stagger * (n - 1);
  return clamp01(p * total - i * stagger);
}

export function ScrollText({ as = "h2", text, effect, className }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root || prefersReducedMotion()) return;

    const parts = Array.from(root.querySelectorAll<HTMLElement>(effect === "flip" ? ".st-char" : ".st-word"));
    let last = -1;

    const apply = () => {
      if (effect === "flip") {
        // start: 'center bottom' → end: viewport'un %35'i
        const p = viewportProgress(root, 1.05, 0.35);
        if (p === last) return;
        last = p;
        parts.forEach((el, i) => {
          const t = easeOutQuad(staggered(p, i, parts.length, 0.05));
          el.style.opacity = String(t);
          el.style.transform = `translateZ(${(-200 * (1 - t)).toFixed(1)}px) rotateX(${(-90 * (1 - t)).toFixed(1)}deg)`;
        });
      } else {
        // Bölüm slaytı ekranın üstüne oturduğunda paragraf tam aydınlanmış olsun.
        const p = viewportProgress(root, 0.95, 0.5);
        const tilt = viewportProgress(root, 1, 0.45);
        const key = p + tilt;
        if (key === last) return;
        last = key;
        root.style.transform = `rotate(${(3 * (1 - tilt)).toFixed(2)}deg)`;
        parts.forEach((el, i) => {
          el.style.opacity = String(0.1 + 0.9 * staggered(p, i, parts.length, 0.05));
        });
      }
    };

    apply();
    const stop = onScrollFrame(apply);
    return () => {
      stop();
      root.style.transform = "";
      parts.forEach((el) => {
        el.style.opacity = "";
        el.style.transform = "";
      });
    };
  }, [effect, text]);

  const words = text.split(" ");

  // Harf harf bölünen başlıkta ekran okuyucu tek parça metni okusun.
  const a11y = effect === "flip" ? { "aria-label": text } : {};
  const content = words.map((word, w) => (
    <span key={w}>
      <span className="st-word" aria-hidden={effect === "flip" || undefined}>
        {effect === "flip"
          ? Array.from(word).map((char, c) => (
              <span key={c} className="st-char">
                {char}
              </span>
            ))
          : word}
      </span>
      {w < words.length - 1 ? " " : null}
    </span>
  ));

  return createElement(as, { ref, className: `${className ?? ""} st st-${effect}`, ...a11y }, content);
}
