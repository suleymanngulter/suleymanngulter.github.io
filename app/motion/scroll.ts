import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { startSlides } from "./slides";

/**
 * Tek bir requestAnimationFrame döngüsü: kayıtlı her öğe her karede kendi
 * scroll ilerlemesini hesaplar. GSAP ScrollTrigger'ın "scrub" davranışının
 * küçük, bağımlılıksız karşılığı (GSAP açık kaynak lisanslı olmadığı için).
 */
type Tick = () => void;

const ticks = new Set<Tick>();
let frame = 0;

function loop() {
  ticks.forEach((tick) => tick());
  frame = ticks.size ? requestAnimationFrame(loop) : 0;
}

export function onScrollFrame(tick: Tick): () => void {
  ticks.add(tick);
  if (!frame) frame = requestAnimationFrame(loop);
  return () => {
    ticks.delete(tick);
  };
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * Öğenin üst kenarı viewport'un `from` oranındayken 0, `to` oranındayken 1.
 * (1 = viewport altı, 0 = viewport üstü.)
 */
export function viewportProgress(el: Element, from: number, to: number): number {
  const vh = window.innerHeight;
  const top = el.getBoundingClientRect().top;
  return clamp01((vh * from - top) / (vh * (from - to)));
}

/** Lenis ile yumuşak kaydırma. Hareketi azaltma tercihi açıksa hiç başlamaz. */
export function startSmoothScroll(): () => void {
  if (prefersReducedMotion()) return () => {};
  // Çapa bağlantılarını slayt modülü yönetir: yapışan bölümlerin doğal başlangıcına gider.
  const lenis = new Lenis({ autoRaf: true, lerp: 0.12 });
  const stopSlides = startSlides(lenis);
  return () => {
    stopSlides();
    lenis.destroy();
  };
}
