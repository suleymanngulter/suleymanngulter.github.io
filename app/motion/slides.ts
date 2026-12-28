import type Lenis from "lenis";
import { clamp01, onScrollFrame, viewportHeight } from "./scroll";

/**
 * Animasyonun altındaki bölümler slayt destesi gibi çalışır:
 * - Bölümler üst üste dizilir (sticky); önceki bölüm sonrakinin üstündedir.
 * - Kaydırınca üstteki sayfa dümdüz yukarı çekilir; alttaki bölüm yerinde
 *   durur ve üstteki kalktıkça açığa çıkar (bir desteden kâğıt çekmek gibi).
 * - Tekerlek/klavye bir sınırı geçince sayfa kendiliğinden bir sonraki slayta
 *   oturur; ekrandan uzun bölümlerin içi serbestçe okunur.
 * Dokunmatikte de Lenis kaydırır (syncTouch); kâğıt efekti orada da çalışır.
 */
type Page = { el: HTMLElement; top: number; height: number; start: number; end: number };

const SETTLE_MS = 140;

const easeOutQuart = (t: number) => 1 - (1 - t) ** 4;

export function startSlides(lenis: Lenis): () => void {
  const root = document.documentElement;
  const journey = document.querySelector<HTMLElement>(".sp-journey");
  const sections = [...document.querySelectorAll<HTMLElement>(".sp-section")];
  if (sections.length === 0) return () => {};
  root.classList.add("sp-slides");

  let nav = 0;
  let view = 0;
  let pages: Page[] = [];
  let stops: { start: number; end: number }[] = [];

  // Sticky bölümlerin ekrandaki yeri yapışmayla değişir; bu yüzden doğal konumları
  // akıştaki yüksekliklerden toplanır (bölümler main içinde art arda gelir).
  const measure = () => {
    nav = parseFloat(getComputedStyle(root).getPropertyValue("--nav-h")) || 0;
    view = viewportHeight() - nav;
    let top = journey
      ? journey.getBoundingClientRect().top + window.scrollY + journey.offsetHeight
      : sections[0].getBoundingClientRect().top + window.scrollY;
    pages = sections.map((el, i) => {
      const height = el.offsetHeight;
      const overflow = Math.max(0, height - view);
      el.style.setProperty("--stick", `${nav - overflow}px`);
      el.style.zIndex = String(10 + sections.length - i);
      const start = Math.round(top - nav);
      const page = { el, top, height, start, end: start + Math.round(overflow) };
      top += height;
      return page;
    });
    const first = journey ? [{ start: 0, end: Math.max(0, pages[0].start - viewportHeight()) }] : [];
    const bottom = Math.round(lenis.limit);
    stops = [...first, ...pages.map(({ start, end }) => ({ start, end })), { start: bottom, end: bottom }];
  };

  let frame = 0;
  const remeasure = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(measure);
  };
  const resize = new ResizeObserver(remeasure);
  sections.forEach((el) => resize.observe(el));
  resize.observe(document.body);
  window.addEventListener("resize", remeasure);
  measure();

  // Kâğıt efekti. Geçiş, sonraki bölümün doğal üst kenarı ekranın altından menünün altına
  // gelene kadar sürer (f: 0 → 1). Bu sürede üstteki sayfa f kadar yukarı çekilir; sonraki
  // sayfa ise menünün altına sabitlenir, yani alttan yükselmez, üsttekinin altından görünür.
  let current: string | null = null;
  const stopFrame = onScrollFrame(() => {
    const y = window.scrollY;
    let active: string | null = null;
    pages.forEach((page, i) => {
      if (page.top - y <= viewportHeight() * 0.4) active = page.el.id;
      const next = pages[i + 1];
      const f = next ? clamp01((viewportHeight() - (next.top - y)) / view) : 0;
      let shift = -f * view;
      // Gelen sayfa (ilk bölüm hariç: o animasyonun üstüne normal kayarak gelir).
      const own = page.top - y;
      if (i > 0 && own > nav && own < viewportHeight()) shift += nav - own;
      const style = page.el.style;
      style.transform = shift ? `translate3d(0, ${shift.toFixed(1)}px, 0)` : "";
      style.visibility = f >= 1 ? "hidden" : "";
      style.setProperty("--shade", f > 0 && f < 1 ? "1" : "0");
    });
    if (active !== current) {
      current = active;
      window.dispatchEvent(new CustomEvent("sp:section", { detail: active }));
    }
  });

  // Slayta oturma.
  let direction = 0;
  let timer = 0;
  let sliding = false;
  const goTo = (value: number) => {
    sliding = true;
    lenis.scrollTo(value, {
      duration: 0.9,
      easing: easeOutQuart,
      lock: true,
      onComplete: () => {
        sliding = false;
      },
    });
  };
  const settle = () => {
    if (sliding || !direction) return;
    const s = lenis.targetScroll;
    for (let i = 0; i < stops.length - 1; i++) {
      const from = stops[i].end;
      const to = stops[i + 1].start;
      if (s > from + 1 && s < to - 1) {
        goTo(direction > 0 ? to : from);
        break;
      }
    }
    direction = 0;
  };
  const off = lenis.on("virtual-scroll", ({ deltaY, event }) => {
    if (event.type.startsWith("touch")) return;
    if (sliding || !deltaY) return;
    direction = Math.sign(deltaY);
    window.clearTimeout(timer);
    timer = window.setTimeout(settle, SETTLE_MS);
  });

  // Menü bağlantıları: yapışmış bölümün ekrandaki yeri değil, doğal başlangıcı hedeflenir.
  const onClick = (event: MouseEvent) => {
    const link = (event.target as Element | null)?.closest?.('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute("href")!.slice(1);
    const page = pages.find((p) => p.el.id === id);
    if (!page) return;
    event.preventDefault();
    goTo(page.start);
    history.replaceState(null, "", `#${id}`);
  };
  document.addEventListener("click", onClick);

  return () => {
    off();
    stopFrame();
    resize.disconnect();
    window.removeEventListener("resize", remeasure);
    document.removeEventListener("click", onClick);
    cancelAnimationFrame(frame);
    window.clearTimeout(timer);
    sections.forEach((el) => {
      el.style.cssText = "";
    });
    root.classList.remove("sp-slides");
  };
}
