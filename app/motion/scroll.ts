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
// Kaydırmayı süren (Lenis) her karede efektlerden ÖNCE çalışır: efektler bu karenin
// scroll konumunu okur, bir önceki karenin değil. Aksi hâlde efektler bir kare geride
// kalır ve telefonda titreme olarak görünür.
let driver: ((time: number) => void) | null = null;

function loop(time: number) {
  driver?.(time);
  ticks.forEach((tick) => tick());
  frame = ticks.size || driver ? requestAnimationFrame(loop) : 0;
}

export function onScrollFrame(tick: Tick): () => void {
  ticks.add(tick);
  if (!frame) frame = requestAnimationFrame(loop);
  return () => {
    ticks.delete(tick);
  };
}

function setScrollDriver(fn: (time: number) => void): () => void {
  driver = fn;
  if (!frame) frame = requestAnimationFrame(loop);
  return () => {
    if (driver === fn) driver = null;
  };
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Fare yok, parmakla kullanılan ekran (telefon, tablet). */
export function isTouchDevice(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(hover: none) and (pointer: coarse)").matches;
}

/**
 * Kaydırma efektleri için ekran yüksekliği. Telefonda adres çubuğu kaydırırken açılıp
 * kapandıkça window.innerHeight sürekli değişir; buna göre hesaplanan efektler zıplar.
 * Dokunmatikte yükseklik yalnızca genişlik değişince (ekran döndürülünce) yenilenir.
 */
let stableHeight = 0;
let stableWidth = 0;
export function viewportHeight(): number {
  if (typeof window === "undefined") return 0;
  const width = window.innerWidth;
  if (!stableHeight || width !== stableWidth || !isTouchDevice()) {
    stableHeight = window.innerHeight;
    stableWidth = width;
  }
  return stableHeight;
}

/**
 * Öğenin üst kenarı viewport'un `from` oranındayken 0, `to` oranındayken 1.
 * (1 = viewport altı, 0 = viewport üstü.)
 */
export function viewportProgress(el: Element, from: number, to: number): number {
  const vh = viewportHeight();
  const top = el.getBoundingClientRect().top;
  return clamp01((vh * from - top) / (vh * (from - to)));
}

/**
 * Lenis ile yumuşak kaydırma. Hareketi azaltma tercihi açıksa hiç başlamaz.
 * Dokunmatikte de Lenis kaydırır (syncTouch): telefonun kendi kaydırması ayrı bir
 * iş parçacığında aktığı için slayt efekti ona bir kare geriden yetişiyor ve
 * bölümler titriyordu. Kaydırma ve efektler artık aynı karede hesaplanıyor.
 */
export function startSmoothScroll(): () => void {
  if (prefersReducedMotion()) return () => {};
  // Çapa bağlantılarını slayt modülü yönetir: yapışan bölümlerin doğal başlangıcına gider.
  const lenis = new Lenis({ autoRaf: false, lerp: 0.12, syncTouch: isTouchDevice() });
  const stopDriver = setScrollDriver((time) => lenis.raf(time));
  const stopSlides = startSlides(lenis);
  return () => {
    stopSlides();
    stopDriver();
    lenis.destroy();
  };
}
